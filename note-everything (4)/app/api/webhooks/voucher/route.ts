import { NextRequest, NextResponse } from 'next/server'
import { verifyPaystackWebhookSignature, fetchVoucherCodes } from '@/lib/paystack'
import {
  logPaymentEvent,
  logOrderEvent,
  logError,
} from '@/lib/logger'
import { smartDeliverVouchers } from '@/lib/smartDelivery'

// In-memory order storage
const orders: Map<string, any> = new Map()

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-paystack-signature') || ''

    // Verify webhook signature
    if (!verifyPaystackWebhookSignature(body, signature)) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    const event = JSON.parse(body)

    if (event.event === 'charge.success') {
      const { reference, status, customer, metadata } = event.data

      if (status === 'success') {
        logPaymentEvent('success', reference, {
          customerEmail: customer.email,
          amount: event.data.amount,
        })

        try {
          // Fetch voucher codes from the API
          const codes = await fetchVoucherCodes(reference)

          if (!codes || codes.length === 0) {
            throw new Error('No voucher codes returned from API')
          }

          // Transform codes to VoucherDetail format
          const vouchers = codes.map((code: string) => {
            // Parse code format: CODE:PIN:SERIAL or similar
            const parts = code.split(':')
            return {
              code: parts[0] || code,
              pin: parts[1] || '',
              serial: parts[2] || '',
            }
          })

          // Store order data
          const orderData = {
            reference,
            email: customer.email,
            phone: metadata.phone,
            fullName: metadata.fullName,
            voucherType: metadata.voucherType,
            quantity: metadata.quantity,
            vouchers,
            createdAt: new Date().toISOString(),
            deliveryMethod: metadata.quantity === 1 ? 'sms_email' : 'pdf_email',
          }

          orders.set(reference, orderData)
          logOrderEvent('confirmed', reference, {
            quantity: metadata.quantity,
            voucherType: metadata.voucherType,
            voucherCount: vouchers.length,
          })

          // Use smart delivery based on quantity
          const apiKey = process.env.ARKESEL_API_KEY
          const senderId = process.env.ARKESEL_SENDER_ID

          if (!apiKey || !senderId) {
            logError('WEBHOOK', 'SMS credentials not configured')
            // Continue without SMS
          } else {
            try {
              await smartDeliverVouchers(
                customer.email,
                metadata.phone,
                metadata.fullName,
                metadata.voucherType,
                vouchers,
                { apiKey, senderId }
              )
            } catch (deliveryError) {
              console.error('[Webhook] Smart delivery failed:', deliveryError)
              logError('WEBHOOK', 'Smart delivery failed', {
                reference,
                error: deliveryError instanceof Error ? deliveryError.message : String(deliveryError),
              })
              // Don't throw - order is already confirmed
            }
          }

          console.log(`[Webhook] Order ${reference} processed successfully with smart delivery`)
          return NextResponse.json({ success: true })
        } catch (error) {
          logError('WEBHOOK', 'Error processing order', {
            reference,
            error: error instanceof Error ? error.message : String(error),
          })

          // Store order without vouchers for manual review
          const orderData = {
            reference,
            email: customer.email,
            phone: metadata.phone,
            fullName: metadata.fullName,
            voucherType: metadata.voucherType,
            quantity: metadata.quantity,
            vouchers: [],
            createdAt: new Date().toISOString(),
            status: 'error',
            error: error instanceof Error ? error.message : String(error),
          }
          orders.set(reference, orderData)
          logOrderEvent('failed', reference, {
            status: 'error_processing',
          })

          return NextResponse.json({ success: true })
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

// Export for testing/retrieval
export { orders }
