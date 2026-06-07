# WAEC GhCheckers - Voucher Management System

Production-ready SMS and email delivery system for WAEC exam vouchers with complete fulfillment workflow.

## Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment Variables
Copy `.env.local` and set your credentials:
```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
PAYSTACK_SECRET_KEY=sk_live_*
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_*
VOUCHER_API_KEY=*
VOUCHER_API_BASE_URL=https://agent.inventor-datahub.com
ARKESEL_API_KEY=*
ARKESEL_SENDER_ID=GhCheckers
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=*
SMTP_PASSWORD=*
EMAIL_FROM=*
```

### 3. Run Development Server
```bash
pnpm dev
```

Visit http://localhost:3000

## System Features

### Complete Fulfillment Workflow
1. **Payment Initialization** - Paystack checkout with dynamic callback URL
2. **Payment Verification** - Double verification (Paystack callback + `/api/purchase/complete`)
3. **Voucher API Integration** - Calls agent.inventor-datahub.com for voucher codes
4. **Smart Delivery** - Email (primary) + SMS (bonus) with automatic fallback
5. **On-Screen Display** - Voucher codes with copy buttons for single vouchers
6. **PDF Generation** - Bulk voucher export for multiple purchases

### Core API Routes
- **POST `/api/vouchers/purchase`** - Initialize Paystack payment
- **GET `/api/payment/verify`** - Paystack callback handler
- **POST `/api/purchase/complete`** - Verify payment & fulfill order
- **POST `/api/webhooks/voucher`** - Backup webhook handler

### Features
- Red accent color scheme (#E63946 primary, #FF6B35 accent)
- Mobile-first responsive design
- Secure payment processing with double verification
- Automatic email + SMS delivery
- PDF generation for bulk orders
- Comprehensive error handling

## Deployment to Vercel

1. Set `NEXT_PUBLIC_APP_URL` to your production domain in Environment Variables
2. Deploy normally - all other configuration is inherited from `.env.local`
3. Paystack will automatically redirect to production callback URL

## Architecture

```
/app
  /api                    - API routes for payment & fulfillment
  /globals.css            - Tailwind + design tokens
  /layout.tsx             - Root layout
  /page.tsx               - Main homepage
  
/components
  checkout-container.tsx  - Payment flow orchestration
  checkout-form.tsx       - Customer form
  order-confirmation.tsx  - Success modal with voucher display
  footer.tsx              - Footer component
  floating-whatsapp.tsx   - WhatsApp button
  /ui                     - Minimal shadcn/ui components (used only)

/lib
  paystack.ts             - Paystack API wrapper
  smartDelivery.ts        - Email + SMS orchestration
  sms.ts                  - Arkesel SMS integration
  sendVoucherEmail.ts     - SMTP email delivery
  generateVoucherPDF.ts   - PDF generation
  logger.ts               - Logging utility
```

## Build & Production

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

Total files: < 60 with zero unused components or endpoints.

## Support

All system documentation is consolidated in this README. Environment variables, deployment steps, and API routes are documented above.
