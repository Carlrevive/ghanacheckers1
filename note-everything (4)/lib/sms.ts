import { PAYSTACK_FEE_PERCENTAGE } from '@/lib/config'

interface ArkeselResponse {
  status: string
  message: string
  balance?: number
  sms_type?: string
  country?: string
}

interface SMSPayload {
  phone: string
  message: string
  senderId: string
  apiKey: string
}

/**
 * Send SMS via Arkesel API
 * Handles formatting and error cases with proper logging
 */
export async function sendArkeselSMS(payload: SMSPayload): Promise<ArkeselResponse> {
  const { phone, message, senderId, apiKey } = payload

  // Validate inputs
  if (!phone || !message) {
    throw new Error('[SMS] Missing required fields: phone or message')
  }

  if (!apiKey || !senderId) {
    throw new Error('[SMS] Missing API credentials')
  }

  // Format phone number - handle various formats
  const formattedPhone = formatPhoneNumber(phone)

  try {
    console.log('[v0] Sending SMS to:', formattedPhone)

    const response = await fetch('https://api.arkesel.com/sms/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: apiKey,
        sender_id: senderId,
        message: message,
        recipients: formattedPhone,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[v0] Arkesel API error:', response.status, errorText)
      throw new Error(`Arkesel API returned ${response.status}`)
    }

    const data = (await response.json()) as ArkeselResponse

    if (data.status === 'success') {
      console.log('[v0] SMS sent successfully:', data.message)
      return data
    } else {
      console.error('[v0] SMS send failed:', data.message)
      throw new Error(`SMS failed: ${data.message}`)
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[v0] SMS service error:', errorMessage)
    throw new Error(`Failed to send SMS: ${errorMessage}`)
  }
}

/**
 * Format phone number to international format
 * Handles: +233XXXXXXXXX, 0XXXXXXXXX, 233XXXXXXXXX
 */
function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')

  if (cleaned.startsWith('233')) {
    return cleaned // Already in correct format
  }

  if (cleaned.startsWith('0')) {
    return '233' + cleaned.slice(1)
  }

  // Assume 10-digit number without country code
  if (cleaned.length === 10) {
    return '233' + cleaned
  }

  throw new Error(`Invalid phone format: ${phone}`)
}

/**
 * Generate SMS content for voucher purchase confirmation
 */
export async function generateVoucherSMS(data: {
  reference: string
  voucherType: string
  quantity: number
  codes?: string[]
}): Promise<string> {
  const { reference, voucherType, quantity, codes } = data

  if (codes && codes.length > 0) {
    return `WAEC Voucher Purchase Confirmed!\nRef: ${reference}\nType: ${voucherType} (${quantity}x)\nCodes: ${codes.join(', ')}\nVisit: https://waec.com to check results.`
  }

  return `WAEC Voucher Purchase Confirmed!\nRef: ${reference}\nType: ${voucherType} (${quantity}x)\nCodes will be sent shortly.\nThank you!`
}

/**
 * Generate SMS content for payment failure notification
 */
export async function generateFailureSMS(reference: string): Promise<string> {
  return `WAEC Purchase Failed\nRef: ${reference}\nYour payment could not be processed.\nPlease contact support: +233593388472`
}

/**
 * Generate SMS content for order status update
 */
export async function generateStatusUpdateSMS(data: {
  reference: string
  status: 'processing' | 'completed' | 'failed'
  message?: string
}): Promise<string> {
  const { reference, status, message } = data

  const statusMap = {
    processing: 'Your order is being processed',
    completed: 'Your voucher codes are ready!',
    failed: 'Your order could not be completed',
  }

  const baseMessage = statusMap[status]
  const customMessage = message ? `\n${message}` : ''

  return `WAEC Order Update\nRef: ${reference}\n${baseMessage}${customMessage}\nSupport: +233593388472`
}

/**
 * Batch send SMS to multiple recipients (rate limited)
 */
export async function sendBatchSMS(
  recipients: string[],
  message: string,
  options?: {
    delay?: number // ms between sends
    onProgress?: (index: number, total: number) => void
  }
): Promise<Array<{ phone: string; status: 'success' | 'failed'; error?: string }>> {
  const { delay = 1000, onProgress } = options || {}
  const apiKey = process.env.ARKESEL_API_KEY
  const senderId = process.env.ARKESEL_SENDER_ID

  if (!apiKey || !senderId) {
    throw new Error('SMS credentials not configured')
  }

  const results = []

  for (let i = 0; i < recipients.length; i++) {
    try {
      await sendArkeselSMS({
        phone: recipients[i],
        message,
        senderId,
        apiKey,
      })

      results.push({ phone: recipients[i], status: 'success' })
      onProgress?.(i + 1, recipients.length)

      // Rate limiting delay
      if (i < recipients.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      results.push({
        phone: recipients[i],
        status: 'failed',
        error: errorMessage,
      })
    }
  }

  return results
}

/**
 * Send SMS with retry logic for failed attempts
 */
export async function sendSMSWithRetry(
  payload: SMSPayload,
  options?: {
    maxRetries?: number
    backoffMs?: number
  }
): Promise<ArkeselResponse> {
  const { maxRetries = 3, backoffMs = 1000 } = options || {}

  let lastError: Error | null = null

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await sendArkeselSMS(payload)
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      console.warn(`[v0] SMS attempt ${attempt + 1} failed, retrying in ${backoffMs}ms`)

      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, backoffMs))
      }
    }
  }

  throw lastError || new Error('SMS delivery failed after retries')
}
