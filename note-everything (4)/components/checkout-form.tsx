'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PAYSTACK_FEE_PERCENTAGE, CURRENCY_SYMBOL } from '@/lib/config'

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().regex(/^(\+233|0)[0-9]{9}$/, 'Valid Ghanaian phone number required (e.g., +233593388472 or 0593388472)'),
})

type CheckoutFormData = z.infer<typeof checkoutSchema>

interface CheckoutFormProps {
  voucherId: string
  quantity: number
  price: number
  onSubmit: (data: CheckoutFormData) => Promise<void>
  isLoading: boolean
}

export function CheckoutForm({
  voucherId,
  quantity,
  price,
  onSubmit,
  isLoading,
}: CheckoutFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onChange',
  })

  // Convert price from pesewas to GHS and calculate fee
  const baseAmount = price / 100
  const paystackFee = baseAmount * PAYSTACK_FEE_PERCENTAGE
  const totalAmount = baseAmount + paystackFee

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Full Name</label>
        <Input
          {...register('fullName')}
          placeholder="Your full name"
          className="bg-[var(--card)] border-[var(--border)]"
          disabled={isLoading}
        />
        {errors.fullName && (
          <p className="text-[var(--error)] text-sm mt-1">{errors.fullName.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Email Address</label>
        <Input
          {...register('email')}
          type="email"
          placeholder="your@email.com"
          className="bg-[var(--card)] border-[var(--border)]"
          disabled={isLoading}
        />
        {errors.email && (
          <p className="text-[var(--error)] text-sm mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Phone Number</label>
        <Input
          {...register('phone')}
          placeholder="+233XXXXXXXXX or 0XXXXXXXXX"
          className="bg-[var(--card)] border-[var(--border)]"
          disabled={isLoading}
        />
        {errors.phone && (
          <p className="text-[var(--error)] text-sm mt-1">{errors.phone.message}</p>
        )}
      </div>

      <div className="bg-[var(--card)] p-4 rounded-lg border border-[var(--border)] space-y-3">
        <div className="flex justify-between">
          <span className="text-[var(--foreground)]/70">Quantity:</span>
          <span className="font-semibold">{quantity}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--foreground)]/70">Subtotal:</span>
          <span className="font-semibold">{CURRENCY_SYMBOL}{baseAmount.toFixed(2)}</span>
        </div>
        <div className="border-t border-[var(--border)] pt-3">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-[var(--foreground)]/70">Paystack Fee (2%):</span>
            <span className="text-sm">{CURRENCY_SYMBOL}{paystackFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--foreground)] font-semibold">Total Amount:</span>
            <span className="text-xl font-bold text-[var(--primary)]">
              {CURRENCY_SYMBOL}{totalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white py-3 text-lg font-semibold disabled:opacity-50"
        disabled={isLoading || !isValid}
      >
        {isLoading ? 'Processing...' : 'Proceed to Payment'}
      </Button>
    </form>
  )
}
