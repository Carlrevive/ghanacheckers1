'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { VoucherSelector } from './voucher-selector'
import { CheckoutForm } from './checkout-form'
import { OrderConfirmation } from './order-confirmation'
import { VOUCHERS, PAYSTACK_FEE_PERCENTAGE } from '@/lib/config'

type StepType = 'select' | 'checkout' | 'confirmation' | 'loading'

interface ConfirmationData {
  reference: string
  email: string
  phone: string
  fullName: string
  voucherType: string
  quantity: number
  vouchers?: Array<{ code: string; pin: string; serial: string }>
}

export function CheckoutContainer() {
  const [step, setStep] = useState<StepType>('select')
  const [selectedVoucherId, setSelectedVoucherId] = useState<string | undefined>()
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1)
  const [confirmationData, setConfirmationData] = useState<ConfirmationData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [fulfillmentData, setFulfillmentData] = useState<any>(null)

  // Handle Paystack callback - only on client side
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const params = new URLSearchParams(window.location.search)
    const reference = params.get('reference')
    const error = params.get('error')

    if (error) {
      toast.error(`Payment failed: ${error}`)
      window.history.replaceState({}, '', '/')
      return
    }

    if (reference && step === 'select') {
      console.log('[Checkout] Payment callback detected, reference:', reference)
      
      // Get fulfillment data from sessionStorage
      const fulfillmentDataStr = sessionStorage.getItem('waec_fulfillment')
      
      if (!fulfillmentDataStr) {
        console.error('[Checkout] No fulfillment data found in session')
        toast.error('Session data lost. Please try again.')
        window.history.replaceState({}, '', '/')
        return
      }

      const fulfillmentData = JSON.parse(fulfillmentDataStr)
      setFulfillmentData(fulfillmentData)
      
      // Call purchase/complete to verify payment and get vouchers
      setStep('loading')
      
      fetch('/api/purchase/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference,
          email: fulfillmentData.email,
          phone: fulfillmentData.phone,
          fullName: fulfillmentData.fullName,
          voucherType: fulfillmentData.voucherType,
          quantity: fulfillmentData.quantity,
        }),
      })
        .then(async (res) => {
          const data = await res.json()
          
          if (!res.ok) {
            console.error('[Checkout] Fulfillment error:', data)
            toast.error(data.error || 'Failed to process your order')
            setStep('select')
            return
          }
          
          console.log('[Checkout] Fulfillment successful:', data)
          
          // Show confirmation with vouchers
          const confirmData: ConfirmationData = {
            reference: data.reference || reference,
            email: fulfillmentData.email,
            phone: fulfillmentData.phone,
            fullName: fulfillmentData.fullName,
            voucherType: fulfillmentData.voucherType,
            quantity: data.quantity || fulfillmentData.quantity,
            vouchers: data.vouchers || [],
          }
          
          setConfirmationData(confirmData)
          setStep('confirmation')
          
          // Clean up
          sessionStorage.removeItem('waec_fulfillment')
          window.history.replaceState({}, '', '/')
        })
        .catch((error) => {
          console.error('[Checkout] Fulfillment error:', error)
          toast.error('Failed to process your order')
          setStep('select')
        })
    }
  }, [step])

  const handleVoucherSelect = (voucherId: string, quantity: number) => {
    setSelectedVoucherId(voucherId)
    setSelectedQuantity(quantity)
    setStep('checkout')
  }

  const handleCheckoutSubmit = async (formData: any) => {
    if (!selectedVoucherId) return

    setIsLoading(true)
    try {
      const voucher = VOUCHERS[selectedVoucherId]
      const baseAmount = voucher.price * selectedQuantity
      const paystackFee = baseAmount * PAYSTACK_FEE_PERCENTAGE
      const totalAmount = baseAmount + paystackFee
      
      // Store fulfillment data for after payment
      const fulfillmentData = {
        reference: '', // Will be filled by Paystack
        email: formData.email,
        phone: formData.phone,
        fullName: formData.fullName,
        voucherType: voucher.type,
        quantity: selectedQuantity,
      }
      sessionStorage.setItem('waec_fulfillment', JSON.stringify(fulfillmentData))
      
      const response = await fetch('/api/vouchers/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          phone: formData.phone,
          fullName: formData.fullName,
          voucherType: voucher.type,
          quantity: selectedQuantity,
          baseAmount: baseAmount,
          paystackFee: paystackFee,
          totalAmount: totalAmount,
          voucherId: selectedVoucherId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        console.error('[Checkout] Payment API error:', data)
        throw new Error(data.message || data.error || 'Failed to initialize payment')
      }
      
      if (data.paymentUrl) {
        console.log('[Checkout] Redirecting to Paystack')
        window.location.href = data.paymentUrl
      } else {
        throw new Error('No payment URL received from server')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred'
      console.error('[Checkout] Error:', message)
      toast.error(message)
      setIsLoading(false)
    }
  }

  const handleNewOrder = () => {
    setStep('select')
    setSelectedVoucherId(undefined)
    setSelectedQuantity(1)
    setConfirmationData(null)
    setFulfillmentData(null)
  }

  return (
    <div className="max-w-2xl mx-auto">
      {step === 'select' && (
        <div>
          <h2 className="text-2xl font-bold mb-2">Select Your Voucher</h2>
          <p className="text-foreground/70 mb-8">
            Choose the exam type and quantity you need
          </p>
          <VoucherSelector
            onSelect={handleVoucherSelect}
            selectedId={selectedVoucherId}
          />
        </div>
      )}

      {step === 'checkout' && selectedVoucherId && (
        <div>
          <button
            onClick={() => setStep('select')}
            className="text-[var(--primary)] hover:text-[var(--primary-dark)] mb-6 flex items-center gap-2"
          >
            ← Back to Vouchers
          </button>
          <h2 className="text-2xl font-bold mb-2">Complete Your Purchase</h2>
          <p className="text-foreground/70 mb-8">
            Enter your details to proceed to payment
          </p>
          <CheckoutForm
            voucherId={selectedVoucherId}
            quantity={selectedQuantity}
            price={VOUCHERS[selectedVoucherId].price * selectedQuantity}
            onSubmit={handleCheckoutSubmit}
            isLoading={isLoading}
          />
        </div>
      )}

      {step === 'loading' && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto mb-4"></div>
          <p className="text-foreground/70">Processing your order...</p>
        </div>
      )}

      {step === 'confirmation' && confirmationData && (
        <div>
          <OrderConfirmation
            reference={confirmationData.reference}
            email={confirmationData.email}
            phone={confirmationData.phone}
            fullName={confirmationData.fullName}
            voucherType={confirmationData.voucherType}
            quantity={confirmationData.quantity}
            onNewOrder={handleNewOrder}
          />
        </div>
      )}
    </div>
  )
}
