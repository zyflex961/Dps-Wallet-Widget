# DPS Instant Top-Up Widget (React.js) 📥

An ultra-compact, mobile-first React component allowing users to securely deposit and transfer funds (`USDT`) directly from their DPS Wallet to a merchant account via 2-Factor Email OTP verification.

Fits effortlessly into billing screens, top-up modals, and sidebars (`290px` width).

---

## ⚡ Workflow & Security

1. **Step 1: Request OTP (`/api/v1/topup/send-otp`)**
   - User inputs their registered DPS email and top-up amount.
   - Click triggers sending a 6-digit OTP to the user's Gmail.
2. **Step 2: Verification & Settlement (`/api/v1/topup/confirm`)**
   - Displays 6 auto-focusing OTP inputs.
   - Submitting the OTP securely deducts USDT from the user's DPS Wallet and credits the merchant instantly.

---

## 🚀 Integration

### 1. File Installation
Add `DpsTopupWidget.jsx` into your project's components directory.

### 2. Environment Setup (`.env`)
Make sure your merchant API key is available in production environment variables:

```env
VITE_DPS_API_KEY=dps_live_641ba9a11c588184135d2891dd926fc03f5b458d