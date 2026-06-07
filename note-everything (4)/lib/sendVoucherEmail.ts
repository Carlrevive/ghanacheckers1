import nodemailer from 'nodemailer'

export interface SendEmailOptions {
  to: string
  recipientName: string
  voucherType: string
  quantity: number
  pdfBuffer: Buffer
  customMessage?: string
}

/**
 * Send voucher PDF via email using configured SMTP
 */
export async function sendVoucherEmail(options: SendEmailOptions): Promise<{ success: boolean; messageId: string }> {
  const emailFrom = process.env.EMAIL_FROM
  const smtpHost = process.env.SMTP_HOST
  const smtpPort = process.env.SMTP_PORT
  const smtpUser = process.env.SMTP_USER
  const smtpPassword = process.env.SMTP_PASSWORD

  if (!emailFrom || !smtpHost || !smtpPort || !smtpUser || !smtpPassword) {
    throw new Error('Missing SMTP configuration. Please set EMAIL_FROM, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD')
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: parseInt(smtpPort),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: smtpUser,
      pass: smtpPassword,
    },
  })

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .header { background-color: #0F1419; color: #E63946; padding: 20px; border-radius: 4px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .header p { margin: 5px 0 0 0; color: #FF6B35; font-size: 14px; }
          .content { padding: 20px 0; }
          .section { margin-bottom: 20px; }
          .section-title { color: #E63946; font-weight: bold; font-size: 16px; margin-bottom: 10px; }
          .voucher-info { background-color: #f9f9f9; padding: 15px; border-left: 4px solid #FF6B35; border-radius: 4px; }
          .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
          .info-row:last-child { border-bottom: none; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .instructions { background-color: #fff9e6; padding: 15px; border-radius: 4px; margin-top: 15px; }
          .instructions ol { padding-left: 20px; color: #333; }
          .instructions li { margin-bottom: 8px; }
          .custom-message { background-color: #e6f3ff; padding: 15px; border-radius: 4px; margin-top: 15px; color: #333; }
          .footer { text-align: center; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999; margin-top: 20px; }
          .pdf-note { background-color: #fff3cd; border: 1px solid #ffc107; padding: 12px; border-radius: 4px; margin-top: 15px; color: #856404; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>WAEC Results Checker</h1>
            <p>${options.voucherType} Exam Vouchers</p>
          </div>

          <div class="content">
            <p>Hello <strong>${options.recipientName}</strong>,</p>

            <p>Thank you for purchasing WAEC exam vouchers! Your vouchers are ready to use. Please find your voucher details and PDF attachment below.</p>

            <div class="section">
              <div class="section-title">Voucher Summary</div>
              <div class="voucher-info">
                <div class="info-row">
                  <span class="label">Exam Type:</span>
                  <span class="value">${options.voucherType}</span>
                </div>
                <div class="info-row">
                  <span class="label">Number of Vouchers:</span>
                  <span class="value">${options.quantity}</span>
                </div>
                <div class="info-row">
                  <span class="label">Issued Date:</span>
                  <span class="value">${new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            ${options.customMessage ? `<div class="custom-message">${options.customMessage}</div>` : ''}

            <div class="section">
              <div class="section-title">How to Use Your Vouchers</div>
              <div class="instructions">
                <ol>
                  <li>Visit <strong>waec.gov.gh</strong></li>
                  <li>Click <strong>"Check Results"</strong></li>
                  <li>Select your exam type (BECE or WASSCE)</li>
                  <li>Enter your <strong>Serial Number</strong> from the PDF</li>
                  <li>Enter your <strong>PIN</strong> from the PDF</li>
                  <li>Click <strong>"Verify & View Results"</strong></li>
                </ol>
              </div>
            </div>

            <div class="pdf-note">
              <strong>Important:</strong> Attached is a PDF with all your voucher codes and PINs. Each voucher can only be used once. Keep this PDF in a safe place for your records.
            </div>

            <div class="section">
              <p style="color: #666; font-size: 14px; line-height: 1.6;">
                If you have any questions or issues, please don't hesitate to contact our support team.<br>
                <strong>Email:</strong> support@waec.edu.gh<br>
                <strong>WhatsApp:</strong> +233 593 388 472
              </p>
            </div>
          </div>

          <div class="footer">
            <p>WAEC Results Checker - Professional Exam Support</p>
            <p>© 2026 All Rights Reserved</p>
          </div>
        </div>
      </body>
    </html>
  `

  try {
    const result = await transporter.sendMail({
      from: emailFrom,
      to: options.to,
      subject: `Your WAEC ${options.voucherType} Exam Vouchers - Ready to Use`,
      html: htmlContent,
      attachments: [
        {
          filename: `WAEC-${options.voucherType}-Vouchers-${Date.now()}.pdf`,
          content: options.pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    })

    console.log('[Email] Voucher email sent successfully:', result.messageId)

    return {
      success: true,
      messageId: result.messageId || 'unknown',
    }
  } catch (error) {
    console.error('[Email] Failed to send email:', error)
    throw new Error(`Failed to send email: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * Send test email to verify SMTP configuration
 */
export async function sendTestEmail(testEmail: string): Promise<{ success: boolean; message: string }> {
  const emailFrom = process.env.EMAIL_FROM
  const smtpHost = process.env.SMTP_HOST
  const smtpPort = process.env.SMTP_PORT
  const smtpUser = process.env.SMTP_USER
  const smtpPassword = process.env.SMTP_PASSWORD

  if (!emailFrom || !smtpHost || !smtpPort || !smtpUser || !smtpPassword) {
    throw new Error('Missing SMTP configuration')
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: parseInt(smtpPort),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: smtpUser,
      pass: smtpPassword,
    },
  })

  try {
    await transporter.verify()
    
    const result = await transporter.sendMail({
      from: emailFrom,
      to: testEmail,
      subject: 'WAEC Results Checker - Email Configuration Test',
      text: 'This is a test email to verify your SMTP configuration is working correctly.',
      html: '<h1>Test Email</h1><p>Your email configuration is working correctly!</p>',
    })

    return {
      success: true,
      message: `Test email sent successfully to ${testEmail}. Message ID: ${result.messageId}`,
    }
  } catch (error) {
    throw new Error(`Email test failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}
