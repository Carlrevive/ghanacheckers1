import crypto from 'crypto'
import { PaystackResponse, WebhookPayload } from './types'

export async function initializePaystackPayment(
  email: string,
  amount: number,
  reference: string,
  metadata: Record<string, any>
): Promise<PaystackResponse> {
  const baseUrl = 'https://api.paystack.co'
  const secretKey = process.env.PAYSTACK_SECRET_KEY || process.env.NEXT_PUBLIC_PAYSTACK_SECRET_KEY

  if (!secretKey) {
    throw new Error('PAYSTACK_SECRET_KEY not configured')
  }

  // Get the app URL - required for callback
  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  if (!appUrl) {
    throw new Error('NEXT_PUBLIC_APP_URL not configured')
  }

  const response = await fetch(`${baseUrl}/transaction/initialize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secretKey}`,
    },
    body: JSON.stringify({
      email,
      amount, // Amount should already be in pesewas
      reference,
      currency: 'GHS', // Ghana Cedis
      callback_url: `${appUrl}/api/payment/verify`,
      metadata,
    }),
  })

  if (!response.ok) {
    throw new Error(`Paystack error: ${response.statusText}`)
  }

  return response.json()
}

export async function verifyPaystackPayment(reference: string) {
  const baseUrl = 'https://api.paystack.co'
  const secretKey = process.env.PAYSTACK_SECRET_KEY!

  const response = await fetch(`${baseUrl}/transaction/verify/${reference}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  })

  if (!response.ok) {
    throw new Error(`Paystack verification error: ${response.statusText}`)
  }

  return response.json()
}

export function verifyPaystackWebhookSignature(
  body: string,
  signature: string
): boolean {
  const secretKey = process.env.PAYSTACK_SECRET_KEY!
  const hash = crypto
    .createHmac('sha512', secretKey)
    .update(body)
    .digest('hex')

  return hash === signature
}

export async function fetchVoucherCodes(reference: string): Promise<string[]> {
  const baseUrl = process.env.NEXT_PUBLIC_VOUCHER_API_BASE_URL!
  const apiKey = process.env.VOUCHER_API_KEY!

  const response = await fetch(`${baseUrl}/retrieve`, {
    method: 'GET',
    headers: {
      'X-API-Key': apiKey,
      'Reference': reference,
    },
  })

  if (!response.ok) {
    throw new Error(`Voucher API error: ${response.statusText}`)
  }

  const data = await response.json()
  return data.codes || []
}
