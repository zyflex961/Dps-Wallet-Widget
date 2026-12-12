# DPS Payout Micro-Widget (React.js) 💸

An ultra-compact, mobile-first React component to verify user registration eligibility on DPS and execute instant crypto payouts (`USDT`). Designed specifically for mobile screens, dashboard sidebars, or embeddable cards (`290px` width).

And both of these are complete React-based widgets. 

All you have to do is generate your secret key from DPS and display this page wherever you want on the front-end.  

You can simply render both these top-ups and payouts and connect them to your backend so that your user's balance is also updated. 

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



## ⚖️ Post-Payout Database Balance Update (Essential for Developers)

When a payout is successfully executed (`success: true`), you **MUST** deduct the disbursed amount from your local project database.

### Typical Backend Workflow (Node.js / Express Example):

```javascript
// Express Route / Next.js Server Action
app.post('/api/payout', async (req, res) => {
  const { userId, amount, asset } = req.body;

  // 1. Check local user balance in your Database first
  const user = await db.User.findByPk(userId);
  if (user.balance < amount) {
    return res.status(400).json({ error: "Insufficient platform balance" });
  }

  // 2. Call DPS Payout API
  const dpsRes = await fetch('[https://tapi-27fd.onrender.com/api/v1/merchant/payout'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.DPS_API_KEY,
      'x-api-secret': process.env.DPS_API_SECRET,
    },
    body: JSON.stringify({
      phone: user.phone,
      amount: Number(amount),
      asset: asset,
      reference_id: `payout_tx_${Date.now()}`
    })
  });

  const data = await dpsRes.json();

  if (data.success) {
    // 3. 🚨 UPDATE USER BALANCE IN YOUR DATABASE (Atomic Operation)
    await db.sequelize.transaction(async (t) => {
      // Deduct funds from user
      await db.User.decrement({ balance: amount }, { where: { id: userId }, transaction: t });
      
      // Log transaction ledger
      await db.Ledger.create({
        userId,
        type: 'payout',
        amount: amount,
        asset: asset,
        status: 'completed',
        referenceId: data.payout.referenceId,
        dpsPayoutId: data.payout.id,
      }, { transaction: t });
    });

    return res.json({ success: true, newBalance: user.balance - amount });
  } else {
    return res.status(400).json({ success: false, message: data.message });
  }
});
