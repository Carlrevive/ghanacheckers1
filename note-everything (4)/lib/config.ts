import { Voucher } from './types'

export const VOUCHERS: Record<string, Voucher> = {
  BECE: {
    id: 'BECE',
    type: 'BECE',
    price: 1850, // GHC 18.50 in pesewas
    quantity: 1,
    description: 'BECE Exam Results Checker',
  },
  WASSCE: {
    id: 'WASSCE',
    type: 'WASSCE',
    price: 1850, // GHC 18.50 in pesewas
    quantity: 1,
    description: 'WASSCE Exam Results Checker',
  },
}

export const PAYSTACK_FEE_PERCENTAGE = 0.02 // 2% fee

export const CURRENCY = 'GHS'
export const CURRENCY_SYMBOL = '₵'

export const SMS_TEMPLATES = {
  PURCHASE_SUCCESS: (ref: string, codes: string[]) =>
    `Your WAEC voucher purchase (Ref: ${ref}) was successful! Codes: ${codes.join(', ')}`,
  PURCHASE_FAILED: (ref: string) =>
    `Your WAEC voucher purchase (Ref: ${ref}) failed. Please contact support.`,
}

export const EMAIL_TEMPLATES = {
  PURCHASE_CONFIRMATION: (email: string, ref: string, voucherType: string, quantity: number) => ({
    subject: `WAEC Voucher Purchase Confirmation - ${ref}`,
    text: `Thank you for your purchase! Your ${voucherType} voucher codes for ${quantity} access(es) will be sent via SMS shortly. Reference: ${ref}`,
  }),
}
