import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/payment/verify
 * Paystack callback endpoint - Verify payment and redirect to home
 * This is called by Paystack after successful payment
 * The frontend will detect the reference parameter and trigger fulfillment
 */
export async function GET(request: NextRequest) {
  try {
    const reference = request.nextUrl.searchParams.get('reference')

    if (!reference) {
      console.error('[Payment Verify] No reference provided')
      return NextResponse.redirect(new URL('/?error=no_reference', request.url))
    }

    // Verify with Paystack
    const secretKey = process.env.PAYSTACK_SECRET_KEY
    if (!secretKey) {
      console.error('[Payment Verify] PAYSTACK_SECRET_KEY not configured')
      return NextResponse.redirect(new URL('/?error=config_error', request.url))
    }

    const verifyUrl = `https://api.paystack.co/transaction/verify/${reference}`
    const response = await fetch(verifyUrl, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    })

    const data = await response.json()

    if (!data.status || data.data.status !== 'success') {
      console.error('[Payment Verify] Payment verification failed:', data)
      return NextResponse.redirect(
        new URL(`/?error=payment_failed&reference=${reference}`, request.url)
      )
    }

    console.log('[Payment Verify] Payment verified successfully for reference:', reference)
    
    // Payment successful - redirect to home with reference
    // Frontend will detect reference param and call /api/purchase/complete
    return NextResponse.redirect(new URL(`/?reference=${reference}`, request.url))
  } catch (error) {
    console.error('[Payment Verify] Error:', error)
    return NextResponse.redirect(new URL('/?error=verification_error', request.url))
  }
}
