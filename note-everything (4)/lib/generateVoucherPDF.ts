import { PDFDocument, rgb, StandardFonts, PageSizes } from 'pdf-lib'

export interface VoucherDetail {
  code: string
  pin: string
  serial: string
}

interface PDFOptions {
  voucherType: string
  quantity: number
  vouchers: VoucherDetail[]
  recipientName: string
  timestamp: string
}

/**
 * Generate a professional PDF for bulk WAEC vouchers
 * Includes customer details, voucher table, and usage instructions
 */
export async function generateVoucherPDF(options: PDFOptions): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create()
  
  // Embed fonts once at the start
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  
  let page = pdfDoc.addPage(PageSizes.A4)
  
  const { width, height } = page.getSize()
  const margin = 40
  const contentWidth = width - 2 * margin
  let yPosition = height - margin

  // Color scheme
  const darkBg = rgb(0.06, 0.09, 0.15) // Blue-black from theme
  const primaryRed = rgb(0.902, 0.224, 0.278) // #E63946
  const accentOrange = rgb(1, 0.42, 0.21) // #FF6B35
  const textColor = rgb(1, 1, 1)
  const darkText = rgb(0.1, 0.1, 0.1)
  const borderGray = rgb(0.85, 0.85, 0.85)

  // Header bar
  page.drawRectangle({
    x: 0,
    y: height - 120,
    width: width,
    height: 120,
    color: darkBg,
  })

  // Title
  page.drawText('WAEC RESULTS CHECKER', {
    x: margin,
    y: height - 55,
    size: 28,
    color: primaryRed,
    font: helveticaBold,
  })

  // Subtitle
  page.drawText(`${options.voucherType} Exam Vouchers`, {
    x: margin,
    y: height - 80,
    size: 14,
    color: accentOrange,
    font: helvetica,
  })

  // Date
  page.drawText(`Issued: ${new Date(options.timestamp).toLocaleDateString()}`, {
    x: width - margin - 150,
    y: height - 80,
    size: 10,
    color: textColor,
    font: helvetica,
  })

  yPosition = height - 150

  // Customer information section
  page.drawText('Customer Information', {
    x: margin,
    y: yPosition,
    size: 12,
    color: primaryRed,
    font: helveticaBold,
  })

  yPosition -= 25

  page.drawText(`Name: ${options.recipientName}`, {
    x: margin,
    y: yPosition,
    size: 11,
    color: darkText,
    font: helvetica,
  })

  yPosition -= 20

  page.drawText(`Total Vouchers: ${options.quantity}`, {
    x: margin,
    y: yPosition,
    size: 11,
    color: darkText,
    font: helvetica,
  })

  yPosition -= 35

  // Vouchers table header
  page.drawRectangle({
    x: margin,
    y: yPosition - 25,
    width: contentWidth,
    height: 25,
    color: darkBg,
  })

  page.drawText('Serial #', {
    x: margin + 10,
    y: yPosition - 18,
    size: 11,
    color: textColor,
    font: helveticaBold,
  })

  page.drawText('Voucher Code', {
    x: margin + 100,
    y: yPosition - 18,
    size: 11,
    color: textColor,
    font: helveticaBold,
  })

  page.drawText('PIN', {
    x: margin + 250,
    y: yPosition - 18,
    size: 11,
    color: textColor,
    font: helveticaBold,
  })

  yPosition -= 30

  // Vouchers data rows
  options.vouchers.forEach((voucher, index) => {
    const rowBg = index % 2 === 0 ? rgb(0.95, 0.95, 0.95) : rgb(1, 1, 1)
    
    page.drawRectangle({
      x: margin,
      y: yPosition - 20,
      width: contentWidth,
      height: 20,
      color: rowBg,
    })

    page.drawText(`${index + 1}`, {
      x: margin + 10,
      y: yPosition - 14,
      size: 10,
      color: darkText,
      font: helvetica,
    })

    page.drawText(voucher.code, {
      x: margin + 100,
      y: yPosition - 14,
      size: 10,
      color: darkText,
      font: helvetica,
    })

    page.drawText(voucher.pin || 'N/A', {
      x: margin + 250,
      y: yPosition - 14,
      size: 10,
      color: darkText,
      font: helvetica,
    })

    yPosition -= 22

    // Add new page if needed
    if (yPosition < margin + 100) {
      page = pdfDoc.addPage(PageSizes.A4)
      yPosition = height - margin
    }
  })

  yPosition -= 25

  // Instructions section
  page.drawText('How to Use Your Vouchers', {
    x: margin,
    y: yPosition,
    size: 12,
    color: primaryRed,
    font: helveticaBold,
  })

  yPosition -= 25

  const instructions = [
    '1. Visit waec.gov.gh',
    '2. Click "Check Results"',
    '3. Select your exam type (BECE or WASSCE)',
    '4. Enter your Serial Number from this document',
    '5. Enter your PIN from this document',
    '6. Click "Verify & View Results"',
    '',
    'Important: Each voucher code can only be used once.',
    'Keep this PDF in a safe place for your records.',
  ]

  instructions.forEach(instruction => {
    page.drawText(instruction, {
      x: margin + 10,
      y: yPosition,
      size: 10,
      color: darkText,
      font: helvetica,
    })
    yPosition -= 14
  })

  yPosition -= 20

  // Footer
  page.drawRectangle({
    x: margin,
    y: yPosition - 30,
    width: contentWidth,
    height: 1,
    color: borderGray,
  })

  yPosition -= 40

  page.drawText('WAEC Results Checker - Professional Exam Support', {
    x: margin,
    y: yPosition,
    size: 9,
    color: rgb(0.5, 0.5, 0.5),
    font: helvetica,
  })

  page.drawText('For support: support@waec.edu.gh | WhatsApp: +233593388472', {
    x: margin,
    y: yPosition - 12,
    size: 9,
    color: rgb(0.5, 0.5, 0.5),
    font: helvetica,
  })

  // Return PDF bytes
  return await pdfDoc.save()
}
