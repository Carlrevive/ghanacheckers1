import { NextRequest, NextResponse } from 'next/server'
import { initializePaystackPayment } from '@/lib/paystack'
import { VOUCHERS } from '@/lib/config'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      email,
      phone,
      fullName,
      voucherType,
      quantity,
      voucherId,
      totalAmount,
    } = body

    if (!email || !phone || !fullName || !voucherId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const voucher = VOUCHERS[voucherId]
    if (!voucher) {
      return NextResponse.json(
        { error: 'Invalid voucher' },
        { status: 400 }
      )
    }

    // Check if PAYSTACK_SECRET_KEY is configured
    const secretKey = process.env.PAYSTACK_SECRET_KEY || process.env.NEXT_PUBLIC_PAYSTACK_SECRET_KEY
    
    if (!secretKey) {
      console.error('[Purchase API] PAYSTACK_SECRET_KEY not configured')
      return NextResponse.json(
        { error: 'Payment system not configured. Please contact support.' },
        { status: 500 }
      )
    }

    // Generate a unique reference
    const reference = `WAEC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // Initialize Paystack payment with total amount (already in pesewas from frontend)
    const amountInPesewas = Math.round(totalAmount)
    
    console.log('[Purchase API] Initializing payment:', {
      reference,
      email,
      amount: amountInPesewas,
      amountInGHC: amountInPesewas / 100,
      voucherType,
      quantity,
    })

    const paystackResponse = await initializePaystackPayment(
      email,
      amountInPesewas,
      reference,
      {
        phone,
        fullName,
        voucherType: voucher.type,
        quantity: quantity,
      }
    )

    if (!paystackResponse.status) {
      console.error('[Purchase API] Paystack response failed:', paystackResponse)
      return NextResponse.json(
        { error: 'Failed to initialize payment', details: paystackResponse.message },
        { status: 500 }
      )
    }

    if (!paystackResponse.data?.authorization_url) {
      console.error('[Purchase API] No authorization URL in response:', paystackResponse)
      return NextResponse.json(
        { error: 'Invalid payment response' },
        { status: 500 }
      )
    }

    console.log('[Purchase API] Payment initialized successfully:', reference)

    return NextResponse.json({
      reference,
      paymentUrl: paystackResponse.data.authorization_url,
      accessCode: paystackResponse.data.access_code,
    })
  } catch (error) {
    console.error('[Purchase API] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
