export type VoucherType = 'BECE' | 'WASSCE'
export type VoucherPlan = 'single' | 'bulk'

export interface Voucher {
  id: string
  type: VoucherType
  price: number
  quantity: number
  description: string
}

export interface OrderData {
  email: string
  phone: string
  voucherType: VoucherType
  quantity: number
  fullName: string
}

export interface PaystackResponse {
  status: boolean
  message: string
  data: {
    authorization_url: string
    access_code: string
    reference: string
  }
}

export interface WebhookPayload {
  event: string
  data: {
    reference: string
    status: string
    amount: number
    customer: {
      email: string
    }
    metadata: {
      phone: string
      voucherType: VoucherType
      quantity: number
      fullName: string
    }
  }
}
