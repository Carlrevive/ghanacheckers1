'use client'

import { Button } from '@/components/ui/button'
import { CheckCircle, Copy } from 'lucide-react'
import { toast } from 'sonner'

interface Voucher {
  code: string
  pin: string
  serial: string
}

interface OrderConfirmationProps {
  reference: string
  email: string
  phone: string
  fullName: string
  voucherType: string
  quantity: number
  onNewOrder: () => void
}

export function OrderConfirmation({
  reference,
  email,
  phone,
  fullName,
  voucherType,
  quantity,
  onNewOrder,
}: OrderConfirmationProps) {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Green Checkmark */}
      <div className="text-center">
        <CheckCircle className="w-20 h-20 text-[var(--success)] mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-[var(--success)] mb-2">Payment Successful!</h2>
        <p className="text-[var(--foreground)]/70">Your {voucherType} voucher order has been confirmed</p>
      </div>

      {/* Order Reference */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-6 space-y-4">
        <h3 className="font-bold text-[var(--foreground)]">Order Details</h3>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-[var(--foreground)]/70 mb-1">Reference Number</p>
            <div className="flex items-center gap-2">
              <p className="font-mono text-[var(--primary)] bg-[var(--background)] p-3 rounded flex-1 break-all">{reference}</p>
              <Button
                onClick={() => copyToClipboard(reference, 'Reference')}
                size="sm"
                variant="outline"
                className="flex-shrink-0"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[var(--foreground)]/70 mb-1">Exam Type</p>
              <p className="font-semibold text-[var(--foreground)]">{voucherType}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--foreground)]/70 mb-1">Quantity</p>
              <p className="font-semibold text-[var(--foreground)]">{quantity}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[var(--foreground)]/70 mb-1">Email</p>
              <p className="font-semibold text-[var(--foreground)]">{email}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--foreground)]/70 mb-1">Phone</p>
              <p className="font-semibold text-[var(--foreground)]">{phone}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Confirmation */}
      <div className="bg-[var(--success)]/10 border border-[var(--success)] rounded-lg p-6 space-y-3">
        <h3 className="font-bold text-[var(--success)]">Delivery Confirmation</h3>
        <div className="space-y-2 text-sm">
          <p className="text-[var(--foreground)]">✓ Email confirmation sent to <span className="font-semibold">{email}</span></p>
          <p className="text-[var(--foreground)]">✓ SMS notification sent to <span className="font-semibold">{phone}</span></p>
          <p className="text-[var(--foreground)]/70">Your voucher codes are in the email attachment and SMS message</p>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-6 space-y-3">
        <h3 className="font-bold text-[var(--foreground)]">How to Check Your Results</h3>
        <ol className="space-y-2 text-sm text-[var(--foreground)]/70 list-decimal list-inside">
          <li>Visit <span className="font-semibold text-[var(--foreground)]">waecgh.org</span></li>
          <li>Click <span className="font-semibold">Check Results</span></li>
          <li>Enter your <span className="font-semibold">Serial Number</span> from your voucher</li>
          <li>Enter your <span className="font-semibold">PIN</span></li>
          <li>Click Verify to see your results</li>
        </ol>
      </div>

      {/* Important Note */}
      <div className="bg-[var(--primary)]/10 border border-[var(--primary)] rounded-lg p-4">
        <p className="text-sm text-[var(--foreground)]">
          <span className="font-bold">Important:</span> Keep your voucher codes safe. Each code can only be used once. Your codes have been sent to your email and phone.
        </p>
      </div>

      <Button
        onClick={onNewOrder}
        className="w-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white py-3 font-semibold"
      >
        Purchase Another Voucher
      </Button>
    </div>
  )
}
