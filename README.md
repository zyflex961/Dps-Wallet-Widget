# DPS Pay Gateway - Developer Toolkit & Widgets 🚀

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Next.js](https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

Official, production-ready, mobile-first developer toolkit and widgets for integrating **DPS Pay Merchant Gateway**. Seamlessly verify users, disburse instant crypto payouts, and enable user-initiated top-ups directly on any React or Next.js application.

---

## 🌟 Key Features

- **Micro Mobile-First Design (`290px` width)**: Fits perfectly into sidebars, payment modals, or billing cards.
- **Dynamic 2-Step Payout Workflow (`DpsPayoutWidget`)**:
  1. Checks recipient mobile registration on DPS.
  2. Dynamically unlocks payout execution with balance-cap verification and automatic 0.08% fee processing.
- **Secure Deposit / Top-Up (`DpsTopupWidget`)**:
  1. Users input registered email and amount.
  2. Sends a 6-digit secure OTP to user email via DPS.
  3. 6-digit auto-focus verification to instantly settle funds from user wallet to merchant balance.
- **Next.js Server-Side Route Handler**: Ensures API Secret Keys never leak to the client browser.

---

## 📦 What's Inside?

```text
├── components/
│   ├── DpsPayoutWidget.jsx     # Payout & User Eligibility Verification Widget
│   └── DpsTopupWidget.jsx      # Deposit / Pay via DPS Email OTP Widget
├── api/
│   └── dps/
│       └── route.js            # Next.js Server-Side API Handler (App Router)
└── README.md                   # Integration Guide
