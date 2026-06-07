'use client'

import { useState } from 'react'
import { VOUCHERS, CURRENCY_SYMBOL } from '@/lib/config'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface VoucherSelectorProps {
  onSelect: (voucherId: string, quantity: number) => void
  selectedId?: string
}

export function VoucherSelector({ onSelect, selectedId }: VoucherSelectorProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({
    BECE: 1,
    WASSCE: 1,
  })

  const handleQuantityChange = (voucherId: string, value: number) => {
    const newValue = Math.max(1, Math.min(100, value)) // Min 1, Max 100
    setQuantities(prev => ({ ...prev, [voucherId]: newValue }))
  }

  const handleSelect = (voucherId: string, quantity: number) => {
    onSelect(voucherId, quantity)
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-accent mb-4">BECE Exam Results Checker</h3>
        <div className="bg-[var(--card)] p-6 rounded-lg border-2 border-[var(--border)] hover:border-[var(--primary)]/50">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-2xl font-bold text-[var(--primary)] mb-2">
                {CURRENCY_SYMBOL}18.50
              </p>
              <p className="text-sm text-[var(--foreground)]/70">{VOUCHERS.BECE.description}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Quantity</label>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={quantities.BECE}
                  onChange={(e) => handleQuantityChange('BECE', parseInt(e.target.value) || 1)}
                  className="w-20 bg-[var(--background)] border-[var(--border)] text-center"
                />
                <span className="text-sm text-[var(--foreground)]/70">access(es)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelect('BECE', quantities.BECE)}
              className="w-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white py-2 rounded font-medium"
            >
              Select BECE
            </button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-accent mb-4">WASSCE Exam Results Checker</h3>
        <div className="bg-[var(--card)] p-6 rounded-lg border-2 border-[var(--border)] hover:border-[var(--primary)]/50">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-2xl font-bold text-[var(--primary)] mb-2">
                {CURRENCY_SYMBOL}18.50
              </p>
              <p className="text-sm text-[var(--foreground)]/70">{VOUCHERS.WASSCE.description}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Quantity</label>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={quantities.WASSCE}
                  onChange={(e) => handleQuantityChange('WASSCE', parseInt(e.target.value) || 1)}
                  className="w-20 bg-[var(--background)] border-[var(--border)] text-center"
                />
                <span className="text-sm text-[var(--foreground)]/70">access(es)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelect('WASSCE', quantities.WASSCE)}
              className="w-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white py-2 rounded font-medium"
            >
              Select WASSCE
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
