'use client'

import { Toaster } from 'sonner'
import { CheckoutContainer } from '@/components/checkout-container'

export default function Page() {
  return (
    <main className="min-h-screen bg-[var(--background)] py-12 px-4 md:px-6" suppressHydrationWarning>
      <div className="mb-12 text-center">
        <div className="inline-block mb-6 px-4 py-2 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]">
          <p className="text-[var(--accent)] text-sm font-semibold">WAEC Results Checker</p>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-pretty">
          Get Your Exam Results <span className="text-[var(--primary)]">Instantly</span>
        </h1>
        <p className="text-[var(--foreground)]/70 text-lg max-w-2xl mx-auto">
          Purchase BECE or WASSCE result checking vouchers and access your exam scores in seconds
        </p>
      </div>

      <CheckoutContainer />

      <Toaster position="top-center" />
    </main>
  )
}

