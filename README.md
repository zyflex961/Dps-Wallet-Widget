# DPS Payout Micro-Widget (React.js) 💸

An ultra-compact, mobile-first React component to verify user registration eligibility on DPS and execute instant crypto payouts (`USDT`). Designed specifically for mobile screens, dashboard sidebars, or embeddable cards (`290px` width).

---

## ⚡ Features & Logic

1. **Balance Cap Enforcement**:
   The input amount dynamically enforces `CurrentUser.balance` validation, preventing users from requesting payouts beyond their available credit.
2. **Single Configured Currency**:
   Pre-configured asset (default `USDT`), eliminating drop-down clutter while matching merchant dashboard settings.
3. **2-Step Workflow**:
   - **Step 1**: Check User on DPS Account. Upon success, displays user info (`User ID`, `Chat ID`, `App`, `Status`).
   - **Step 2**: Executes the payout transaction with automatic 0.08% fee processing and reference tracking.

---

## 🚀 Quick Setup

### 1. Place the Component
Save `DpsPayoutWidget.jsx` into your project's component folder.

### 2. Configure Environment & Auth
Import or fetch your actual `CurrentUser` from your authentication state or server response:

```javascript
// Replace CurrentUser mock with your server balance hook:
// const { user: CurrentUser } = useAuth();