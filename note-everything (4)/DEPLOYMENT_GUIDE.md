# WAEC GhCheckers - Deployment Guide

**Production URL**: https://ghanacheckers.vercel.app/

## Deployment Configuration

### Environment Variables MUST be set in Vercel:

Go to: **Settings → Environment Variables** and add:

```
NEXT_PUBLIC_APP_URL=https://ghanacheckers.vercel.app
PAYSTACK_SECRET_KEY=sk_live_885d7634453693ad4df5244ea5dfcd41c9238106
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_a47d34b58055de471ae8ccc53f0eee44d70e5be7
VOUCHER_API_KEY=dw_live_zebp1J9azoXJQdhbnS8FcxWJP6HmWy2_
VOUCHER_API_BASE_URL=https://agent.inventor-datahub.com
ARKESEL_API_KEY=ell4Y3V6UlVmVkJ1a1p2Q3hDS2Y
ARKESEL_SENDER_ID=GhCheckers
EMAIL_FROM=carlosantwi5@gmail.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=carlosantwi5@gmail.com
SMTP_PASSWORD=vvyn ockq gcoa umyf
```

### Critical: NEXT_PUBLIC_APP_URL

This variable is REQUIRED for the Paystack callback to work:
- Paystack will redirect to: `https://ghanacheckers.vercel.app/api/payment/verify?reference=xxx`
- Without this variable set, the callback will 404

## Deployment Steps

1. **Push code to GitHub** (connected to Vercel)
2. **Vercel automatically deploys**
3. **Go to Vercel Settings → Environment Variables**
4. **Add all variables listed above**
5. **Click "Redeploy" button** to rebuild with new environment variables
6. **Test payment flow** at https://ghanacheckers.vercel.app/

## Payment Flow

```
User fills form
    ↓
Frontend calls /api/vouchers/purchase
    ↓
Server initializes Paystack with callback_url = https://ghanacheckers.vercel.app/api/payment/verify
    ↓
User completes payment on Paystack
    ↓
Paystack redirects to /api/payment/verify?reference=xxx
    ↓
Server verifies with Paystack, redirects to /?reference=xxx
    ↓
Frontend detects reference param, calls /api/purchase/complete
    ↓
Server verifies payment AGAIN, calls voucher API, delivers via email+SMS
    ↓
Frontend displays success modal with voucher codes
```

## If You See 404 Error

**Most likely cause**: Environment variables not set in Vercel

**Fix**:
1. Go to Vercel Project Settings
2. Click "Environment Variables"
3. Add ALL variables from above
4. Click "Redeploy" button
5. Wait for deployment to complete

## Build & File Status

- ✓ Total files: 58 (optimized)
- ✓ Build: Passes with zero errors
- ✓ Routes deployed: 4 API routes + 1 homepage
- ✓ No unused code or components
- ✓ All functionality preserved

## API Endpoints

- `POST /api/vouchers/purchase` - Initialize Paystack payment
- `GET /api/payment/verify` - Paystack callback handler (redirects to home with reference)
- `POST /api/purchase/complete` - Verify payment & deliver vouchers
- `POST /api/webhooks/voucher` - Webhook backup handler

## Support

All documentation is in README.md and this file. System is production-ready.
