import { VoucherDetail } from './generateVoucherPDF'
import { generateVoucherPDF } from './generateVoucherPDF'
import {
  sendVoucherEmail,
  sendTestEmail,
} from './sendVoucherEmail'
import { sendSMSWithRetry, generateVoucherSMS } from './sms'
import { logSMSEvent, logOrderEvent, logError } from './logger'

export interface SmartDeliveryOptions {
  apiKey: string
  senderId: string
}

/**
 * Smart delivery logic: Email is PRIMARY delivery method, SMS is bonus notification
 * 
 * Strategy:
 * 1. Generate PDF with all voucher details
 * 2. Send email with PDF - GUARANTEED (primary channel)
 * 3. Send SMS notification - OPTIONAL (bonus, in case email is missed)
 * 
 * This ensures users always get their vouchers via email, even if SMS balance runs low.
 */
export async function smartDeliverVouchers(
  email: string,
  phone: string,
  name: string,
  voucherType: string,
  vouchers: VoucherDetail[],
  options: SmartDeliveryOptions
): Promise<void> {
  const quantity = vouchers.length
  let deliveryStatus = {
    emailSent: false,
    smsSent: false,
  }

  try {
    // Step 1: Generate PDF with all voucher details
    const pdfBuffer = Buffer.from(await generateVoucherPDF({
      voucherType,
      quantity,
      vouchers,
      recipientName: name,
      timestamp: new Date().toISOString(),
    }))

    // Step 2: Send email with PDF - PRIMARY DELIVERY METHOD (GUARANTEED)
    try {
      await sendVoucherEmail({
        to: email,
        recipientName: name,
        voucherType,
        quantity,
        pdfBuffer,
      })
      
      deliveryStatus.emailSent = true
      logOrderEvent('email_sent', 'smart_delivery', {
        method: 'pdf_email',
        quantity,
        email,
        status: 'primary_delivered',
      })
      
      console.log(`[SmartDelivery] PRIMARY: Email with PDF sent to ${email}`)
    } catch (emailError) {
      console.error('[SmartDelivery] CRITICAL: Email delivery failed:', emailError)
      logError('SMART_DELIVERY', `PRIMARY DELIVERY FAILED: ${emailError instanceof Error ? emailError.message : String(emailError)}`, {
        email,
        voucherType,
        quantity,
        deliveryChannel: 'email',
      })
      // Throw error - email is the guaranteed channel
      throw emailError
    }

    // Step 3: Send SMS notification - BONUS (attempts if email succeeds)
    // SMS is optional and won't block the delivery if Arkesel balance is low
    try {
      if (quantity === 1) {
        // Single voucher: Send code details via SMS as bonus notification
        const smsMessage = await generateVoucherSMS({
          reference: `${voucherType}-${Date.now()}`,
          voucherType,
          quantity: 1,
          codes: [vouchers[0].code],
        })

        await sendSMSWithRetry(
          {
            phone,
            message: smsMessage,
            apiKey: options.apiKey,
            senderId: options.senderId,
          },
          { maxRetries: 2, backoffMs: 1500 }
        )

        deliveryStatus.smsSent = true
        logSMSEvent('sent', phone, {
          voucherType,
          quantity: 1,
          mode: 'single_bonus',
          deliveryChannel: 'secondary',
        })
        
        console.log(`[SmartDelivery] BONUS: SMS notification sent to ${phone}`)
      } else {
        // Bulk: Send short notification SMS
        const smsMessage = `WAEC Results: Your ${quantity} exam vouchers are ready! Check your email (${email}) for the PDF with all codes and PINs. WhatsApp: +233593388472`

        await sendSMSWithRetry(
          {
            phone,
            message: smsMessage,
            apiKey: options.apiKey,
            senderId: options.senderId,
          },
          { maxRetries: 2, backoffMs: 1000 }
        )

        deliveryStatus.smsSent = true
        logSMSEvent('sent', phone, {
          voucherType,
          quantity,
          mode: 'bulk_notification',
          deliveryChannel: 'secondary',
        })
        
        console.log(`[SmartDelivery] BONUS: SMS notification sent to ${phone}`)
      }
    } catch (smsError) {
      console.warn('[SmartDelivery] SMS bonus notification failed (not critical):', smsError)
      logSMSEvent('failed_non_critical', phone, {
        voucherType,
        quantity,
        error: smsError instanceof Error ? smsError.message : String(smsError),
        reason: 'Low Arkesel balance or connection issue',
        note: 'Email was already delivered successfully',
      })
      
      // Log warning but don't throw - email was already delivered
      console.log(`[SmartDelivery] Email delivery succeeded, SMS notification skipped. User will receive vouchers via email.`)
    }

    logOrderEvent('delivery_complete', 'smart_delivery', {
      email,
      phone,
      voucherType,
      quantity,
      deliveryStatus,
      message: 'User will receive vouchers via email as guaranteed primary channel',
    })

    console.log(`[SmartDelivery] Delivery complete for ${quantity} voucher(s) - Email: ${email}, SMS Bonus: ${phone}`)
  } catch (error) {
    console.error('[SmartDelivery] Delivery failed:', error)
    logError('SMART_DELIVERY', error instanceof Error ? error.message : String(error), {
      email,
      phone,
      voucherType,
      quantity,
      deliveryStatus,
    })
    throw error
  }
}
