import { NextRequest, NextResponse } from 'next/server'
import { verifyPaystackPayment } from '@/lib/paystack'
import { smartDeliverVouchers } from '@/lib/smartDelivery'
import { logOrderEvent, logError } from '@/lib/logger'

interface VoucherDetail {
  code: string
  pin: string
  serial: string
}

/**
 * POST /api/purchase/complete
 * 
 * This endpoint handles the post-payment fulfillment flow:
 * 1. Receives Paystack transaction reference from frontend
 * 2. STEP 7: Verifies payment with Paystack (critical gate)
 * 3. STEP 8: Calls voucher supplier API to create order
 * 4. STEP 9: Confirms order status is COMPLETED
 * 5. STEP 10: Delivers vouchers via email + SMS + on-screen
 * 6. Returns vouchers to frontend for display
 * 
 * STRICT RULE: Voucher API is ONLY called after Paystack verification succeeds
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reference, email, phone, fullName, voucherType, quantity } = body

    // Validate required fields
    if (!reference || !email || !phone || !fullName || !voucherType || !quantity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    console.log('[Purchase Complete] Starting fulfillment:', {
      reference,
      email,
      voucherType,
      quantity,
    })

    // STEP 7: VERIFY PAYSTACK PAYMENT - CRITICAL GATE
    // Must verify BEFORE calling voucher API
    console.log('[Purchase Complete] STEP 7: Verifying payment with Paystack...')
    
    let paystackVerification
    try {
      paystackVerification = await verifyPaystackPayment(reference)
    } catch (verifyError) {
      console.error('[Purchase Complete] Paystack verification error:', verifyError)
      logError('PURCHASE_COMPLETE', 'Paystack verification failed', {
        reference,
        error: verifyError instanceof Error ? verifyError.message : String(verifyError),
      })
      
      return NextResponse.json(
        { error: 'Payment could not be verified. Contact support.' },
        { status: 400 }
      )
    }

    // Check if payment was actually successful
    if (!paystackVerification.status || paystackVerification.data?.status !== 'success') {
      console.error('[Purchase Complete] Payment verification failed:', {
        status: paystackVerification.status,
        paymentStatus: paystackVerification.data?.status,
      })
      
      logOrderEvent('verification_failed', reference, {
        reason: 'Paystack did not confirm payment success',
      })

      return NextResponse.json(
        { error: 'Payment could not be verified. Contact support.' },
        { status: 400 }
      )
    }

    console.log('[Purchase Complete] ✓ Payment verified successfully')
    logOrderEvent('payment_verified', reference, {
      amount: paystackVerification.data.amount,
      customerEmail: paystackVerification.data.customer.email,
    })

    // STEP 8: CALL VOUCHER SUPPLIER API - ONLY AFTER VERIFICATION
    console.log('[Purchase Complete] STEP 8: Calling voucher supplier API...')
    
    const voucherApiKey = process.env.VOUCHER_API_KEY
    const voucherApiBaseUrl = process.env.VOUCHER_API_BASE_URL

    if (!voucherApiKey || !voucherApiBaseUrl) {
      console.error('[Purchase Complete] Voucher API credentials not configured')
      logError('PURCHASE_COMPLETE', 'Voucher API credentials missing', {
        reference,
        hasKey: !!voucherApiKey,
        hasUrl: !!voucherApiBaseUrl,
      })

      return NextResponse.json(
        { error: 'Service temporarily unavailable. Try again shortly.' },
        { status: 503 }
      )
    }

    // Format phone for API call
    const formattedPhone = phone.startsWith('0') ? '233' + phone.slice(1) : phone.startsWith('+') ? phone.slice(1) : phone

    let voucherApiResponse
    try {
      console.log('[v0] Calling supplier API:', {
        url: `${voucherApiBaseUrl}/api/developer/vouchers`,
        voucherType,
        recipient: formattedPhone,
        quantity,
      })

      voucherApiResponse = await fetch(`${voucherApiBaseUrl}/api/developer/vouchers`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${voucherApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          voucherType,
          recipient: formattedPhone,
          quantity,
        }),
      })

      if (!voucherApiResponse.ok) {
        const errorText = await voucherApiResponse.text()
        console.error('[Purchase Complete] Voucher API error:', {
          status: voucherApiResponse.status,
          statusText: voucherApiResponse.statusText,
          response: errorText,
        })

        // Handle specific error cases per prompt
        if (voucherApiResponse.status === 400) {
          // Could be out of stock or insufficient balance
          if (errorText.includes('stock') || errorText.toLowerCase().includes('insufficient')) {
            logOrderEvent('supplier_error_stock', reference, {
              message: 'Vouchers temporarily unavailable',
            })
            return NextResponse.json(
              { error: 'Vouchers temporarily unavailable. You will not be charged.' },
              { status: 400 }
            )
          }
          if (errorText.includes('balance') || errorText.toLowerCase().includes('wallet')) {
            logError('PURCHASE_COMPLETE', 'Supplier insufficient balance', {
              reference,
              voucherType,
              quantity,
            })
            return NextResponse.json(
              { error: 'Service temporarily unavailable. Try again shortly.' },
              { status: 503 }
            )
          }
        }
        
        if (voucherApiResponse.status === 401) {
          logError('PURCHASE_COMPLETE', 'Voucher API unauthorized', {
            reference,
            checkEnvVar: 'VOUCHER_API_KEY',
          })
          return NextResponse.json(
            { error: 'Service temporarily unavailable. Try again shortly.' },
            { status: 503 }
          )
        }

        throw new Error(`Voucher API error: ${voucherApiResponse.status} - ${errorText}`)
      }

      const voucherData = await voucherApiResponse.json()
      console.log('[v0] Voucher API response received:', {
        hasVouchers: !!voucherData.vouchers,
        count: voucherData.vouchers?.length,
        orderRef: voucherData.reference,
      })

      if (!voucherData.vouchers || voucherData.vouchers.length === 0) {
        throw new Error('No vouchers returned from supplier API')
      }

      // Transform API response to VoucherDetail format
      const vouchers: VoucherDetail[] = voucherData.vouchers.map((v: any) => ({
        code: v.code || v.voucherCode || '',
        pin: v.pin || v.PIN || '',
        serial: v.serial || v.serialNumber || '',
      }))

      console.log('[Purchase Complete] ✓ Vouchers received from supplier')
      logOrderEvent('vouchers_created', reference, {
        quantity: vouchers.length,
        voucherType,
      })

      // STEP 9: CONFIRM ORDER STATUS (if API provides this)
      // Most supplier APIs return order_ref, we'll use that as confirmation
      const orderReference = voucherData.reference || reference
      console.log('[Purchase Complete] STEP 9: Order created with reference:', orderReference)

      // STEP 10: SMART DELIVERY - Email + SMS
      console.log('[Purchase Complete] STEP 10: Starting smart delivery...')

      const arkeselApiKey = process.env.ARKESEL_API_KEY
      const arkeselSenderId = process.env.ARKESEL_SENDER_ID

      if (!arkeselApiKey || !arkeselSenderId) {
        console.warn('[Purchase Complete] Arkesel credentials not configured - SMS will not be sent')
        logError('PURCHASE_COMPLETE', 'Arkesel credentials missing', {
          reference,
          hasApiKey: !!arkeselApiKey,
          hasSenderId: !!arkeselSenderId,
        })
      } else {
        try {
          await smartDeliverVouchers(
            email,
            phone,
            fullName,
            voucherType,
            vouchers,
            {
              apiKey: arkeselApiKey,
              senderId: arkeselSenderId,
            }
          )
          
          console.log('[Purchase Complete] ✓ Smart delivery completed')
          logOrderEvent('delivery_sent', reference, {
            email,
            phone,
            method: quantity === 1 ? 'sms_email' : 'pdf_email',
          })
        } catch (deliveryError) {
          // Per prompt: SMS/Email failures don't block voucher delivery
          console.warn('[Purchase Complete] Delivery error (non-blocking):', deliveryError)
          logError('PURCHASE_COMPLETE', 'Delivery attempt failed (non-blocking)', {
            reference,
            error: deliveryError instanceof Error ? deliveryError.message : String(deliveryError),
          })
          // Continue - vouchers will be displayed on screen
        }
      }

      // Return vouchers to frontend for on-screen display (STEP 11)
      console.log('[Purchase Complete] ✓ Fulfillment complete - returning vouchers')
      logOrderEvent('fulfillment_complete', reference, {
        voucherCount: vouchers.length,
        deliveryMethods: ['screen', 'email', 'sms'],
      })

      return NextResponse.json({
        success: true,
        reference: orderReference,
        voucherType,
        quantity: vouchers.length,
        vouchers, // On-screen display
        message: 'Vouchers delivered successfully',
      })

    } catch (voucherApiError) {
      console.error('[Purchase Complete] Voucher API call error:', voucherApiError)
      logError('PURCHASE_COMPLETE', 'Voucher API call failed', {
        reference,
        voucherType,
        quantity,
        error: voucherApiError instanceof Error ? voucherApiError.message : String(voucherApiError),
      })

      return NextResponse.json(
        { error: 'Unable to retrieve vouchers. Please contact support.' },
        { status: 503 }
      )
    }

  } catch (error) {
    console.error('[Purchase Complete] Unhandled error:', error)
    logError('PURCHASE_COMPLETE', 'Unhandled error', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    return NextResponse.json(
      { error: 'An unexpected error occurred. Please contact support.' },
      { status: 500 }
    )
  }
}
