import React, { useState } from 'react';
import './gateway.css';

// ============================================================================
// DPS CONFIGURATION & CONSTANTS
// ============================================================================
const DPS_CONFIG = {
    BASE_URL: 'https://tapi-27fd.onrender.com',

    // Replace with your real API credentials from your DPS merchant dashboard.
    // Never expose production secret keys in frontend client bundles.
    API_KEY: 'dps_live_641ba9a11c588184135d2891dd926fc03f5b458d',
    API_SECRET: 'dps_sec_791c5591d41ba2e6c65c2df44fe0f0ed95e2a9870f80a09bfad1b32d',
};

// ============================================================================
// CURRENT USER DATA (Example representation)
// Replace this import / mock with your real project user balance data.
// e.g., import { CurrentUser } from '@/services/auth';
// ============================================================================
const CurrentUser = {
    phone: '+1232xxxxxxxxxx',
    balance: 4.04120,        // Max allowed balance user can disburse
    asset: 'USDT',          // Pre-configured default currency set on dashboard
    referenceId: `Payout_${Date.now()}`
};

function DpsPayoutWidget() {
    // Form States
    const [phone, setPhone] = useState(CurrentUser.phone);
    const [amount, setAmount] = useState(CurrentUser.balance);
    const [asset] = useState(CurrentUser.asset); // Hardcoded single asset as configured on merchant dashboard
    const [refId, setRefId] = useState(CurrentUser.referenceId);
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    // Workflow States
    const [isUserVerified, setIsUserVerified] = useState(false);
    const [verifiedUserData, setVerifiedUserData] = useState(null);
    const [payoutSuccessData, setPayoutSuccessData] = useState(null);

    // Status & UI States
    const [loading, setLoading] = useState(false);
    const [statusText, setStatusText] = useState('Ready');
    const [error, setError] = useState(null);

    const getHeaders = (includeSecret = false) => {
        const headers = {
            'Content-Type': 'application/json',
            'x-api-key': DPS_CONFIG.API_KEY,
        };
        if (includeSecret) {
            headers['x-api-secret'] = DPS_CONFIG.API_SECRET;
            headers['Authorization'] = `Bearer ${DPS_CONFIG.API_SECRET}`;
        }
        return headers;
    };

    // Input Amount Handler with Balance Cap Validation
    const handleAmountChange = (e) => {
        const val = parseFloat(e.target.value) || 0;
        setError(null);

        if (val > CurrentUser.balance) {
            setError(`Cannot exceed available balance of ${CurrentUser.balance} ${asset}`);
            setAmount(CurrentUser.balance);
        } else {
            setAmount(e.target.value);
        }
    };

    // Step 1: Check User on DPS Gateway
    const handleCheckUser = async () => {
        if (!phone.trim()) {
            setError('Enter mobile number');
            return;
        }

        setLoading(true);
        setError(null);
        setPayoutSuccessData(null);
        setStatusText('Checking...');

        try {
            const response = await fetch(`${DPS_CONFIG.BASE_URL}/api/v1/merchant/checkuser`, {
                method: 'POST',
                headers: getHeaders(false),
                body: JSON.stringify({
                    phone: phone.trim(),
                    whatsappNumber: phone.trim(),
                    identifier: phone.trim(),
                }),
            });

            const data = await response.json();

            if (data.success && data.registered) {
                setIsUserVerified(true);
                setVerifiedUserData(data);
                setStatusText('Verified!');
            } else {
                setIsUserVerified(false);
                setVerifiedUserData(null);
                setError(data.message || 'Not registered on DPS Wallet');
                setStatusText('Failed');
            }
        } catch (err) {
            setError('Network error: ' + err.message);
            setStatusText('Error');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Execute Payout
    const handleExecutePayout = async () => {
        if (!isUserVerified) {
            setError('Verify user first');
            return;
        }

        if (!acceptedTerms) {
            setError('Please accept the Terms & Conditions before executing payout');
            return;
        }

        const numericAmount = parseFloat(amount);

        if (isNaN(numericAmount) || numericAmount < 0.5) {
            setError('Minimum amount is 0.5');
            return;
        }

        if (numericAmount > CurrentUser.balance) {
            setError(`Amount exceeds your balance of ${CurrentUser.balance} ${asset}`);
            return;
        }

        setLoading(true);
        setError(null);
        setStatusText('Processing...');

        try {
            const response = await fetch(`${DPS_CONFIG.BASE_URL}/api/v1/merchant/payout`, {
                method: 'POST',
                headers: getHeaders(true),
                body: JSON.stringify({
                    phone: phone.trim(),
                    whatsappNumber: phone.trim(),
                    recipient_identifier: phone.trim(),
                    amount: numericAmount,
                    asset: asset,
                    reference_id: refId.trim() || `payout_${Date.now()}`,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setPayoutSuccessData(data);
                setStatusText('Complete!');
            } else {
                setError(data.message || 'Payout failed');
                setStatusText('Failed');
            }
        } catch (err) {
            setError('Network error: ' + err.message);
            setStatusText('Error');
        } finally {
            setLoading(false);
        }
    };

    const handlePhoneChange = (val) => {
        setPhone(val);
        if (isUserVerified) {
            setIsUserVerified(false);
            setVerifiedUserData(null);
            setPayoutSuccessData(null);
            setError(null);
            setStatusText('Ready');
        }
    };

    const handleReset = () => {
        setIsUserVerified(false);
        setVerifiedUserData(null);
        setPayoutSuccessData(null);
        setError(null);
        setStatusText('Ready');
        setAcceptedTerms(false);
        setRefId(`Payout_${Date.now()}`);
    };

    return (
        <div className="dps-gw-wrapper">
            <div className="dps-gw-card">
                {/* Header */}
                <div className="dps-gw-header">
                    <div className="dps-gw-title-group">
                        <span className="dps-gw-dot"></span>
                        <h4 className="dps-gw-title">💎 DPS Payout Gateway</h4>
                    </div>
                    <span className="dps-gw-status-badge">{statusText}</span>
                </div>

                {/* User Balance Banner */}
                <div className="dps-gw-balance-banner">
                    <span>Available Balance:</span>
                    <strong>{CurrentUser.balance} {asset}</strong>
                </div>

                {/* Input: Recipient Mobile */}
                <div className="dps-gw-field">
                    <label className="dps-gw-label">Recipient Mobile Register On Dps</label>
                    <input
                        type="text"

                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className="dps-gw-input"
                        placeholder="+1232xxxxxxxxxx"
                        disabled={loading || payoutSuccessData}
                    />
                </div>

                {/* Verification Success Panel */}
                {isUserVerified && verifiedUserData && !payoutSuccessData && (
                    <div className="dps-gw-verified-box">
                        <div className="dps-gw-verified-header">
                            <span className="dps-gw-check-icon">✓</span>
                            <span>User Verified & Eligible!</span>
                        </div>
                        <div className="dps-gw-grid-info">
                            <div>Recipient: <strong>{verifiedUserData.username || 'DPS User'}</strong></div>
                            <div>App: <strong>{verifiedUserData.merchantApp?.appName || 'demo developer'}</strong></div>
                            <div>Eligible: <span className="dps-gw-status-text">{verifiedUserData.eligible === false ? 'No' : 'Yes'}</span></div>
                            <div>Status: <span className="dps-gw-status-text">{verifiedUserData.isActive === false ? 'Inactive' : 'Active'}</span></div>
                        </div>
                    </div>
                )}

                {/* Amount & Static Asset Display */}
                <div className="dps-gw-row">
                    <div className="dps-gw-col-2">
                        <label className="dps-gw-label">Amount (Min 0.5)</label>
                        <input
                            type="number"
                            step="any"
                            max={CurrentUser.balance}
                            value={amount}
                            onChange={handleAmountChange}
                            className="dps-gw-input"
                            disabled={loading || payoutSuccessData}
                        />
                    </div>
                    <div className="dps-gw-col-1">
                        <label className="dps-gw-label">Asset</label>
                        <div className="dps-gw-static-asset">{asset}</div>
                    </div>
                </div>

                {/* Reference ID Field */}
                <div className="dps-gw-field">
                    <label className="dps-gw-label">Reference ID (Optional)</label>
                    <input
                        type="text"
                        value={refId}
                        onChange={(e) => setRefId(e.target.value)}
                        className="dps-gw-input"
                        placeholder="order_123"
                        disabled={loading || payoutSuccessData}
                    />
                </div>

                {/* Payout Success Panel */}
                {payoutSuccessData && (
                    <div className="dps-gw-success-box">
                        <div className="dps-gw-success-header">
                            <span className="dps-gw-check-icon">✓</span>
                            <span>Payout Disbursed Successfully!</span>
                        </div>
                        <div className="dps-gw-grid-info">
                            <div>Reference: <strong>{payoutSuccessData.payout?.referenceId}</strong></div>
                            <div>Net Sent: <strong>{payoutSuccessData.payout?.netCreditedAmount} {asset}</strong></div>
                            <div>Fee (0.08%): <strong>{payoutSuccessData.payout?.feeAmount}</strong></div>
                            <div>Status: <span className="dps-gw-status-credited">COMPLETED</span></div>
                        </div>
                    </div>
                )}

                {/* Error Notification */}
                {error && <div className="dps-gw-error-box">{error}</div>}

                {/* Dynamic Contextual Action Button */}
                {!payoutSuccessData ? (
                    !isUserVerified ? (
                        <button
                            type="button"
                            onClick={handleCheckUser}
                            disabled={loading}
                            className="dps-gw-btn dps-gw-btn-check"
                        >
                            {loading ? 'Verifying...' : '1. Check User on DPS Account'}
                        </button>
                    ) : (
                        <div>
                            {/* Checkbox placed directly ABOVE the Execute Payout button */}
                            <label className="dps-gw-terms-row" style={{ marginTop: 0, marginBottom: '6px' }}>
                                <input
                                    type="checkbox"
                                    checked={acceptedTerms}
                                    onChange={(e) => {
                                        setAcceptedTerms(e.target.checked);
                                        if (e.target.checked && error === 'Please accept the Terms & Conditions before executing payout') {
                                            setError(null);
                                        }
                                    }}
                                    disabled={loading}
                                    className="dps-gw-terms-checkbox"
                                />
                                <span>I accept the Terms &amp; Conditions for instant DPS payouts.</span>
                            </label>

                            <button
                                type="button"
                                onClick={handleExecutePayout}
                                disabled={loading}
                                className="dps-gw-btn dps-gw-btn-payout"
                            >
                                {loading ? 'Processing...' : `2. Execute Payout (${amount} ${asset})`}
                            </button>

                            <button
                                type="button"
                                onClick={handleReset}
                                className="dps-gw-btn-reset"
                            >
                                ← Check Another User
                            </button>
                        </div>
                    )
                ) : (
                    <button
                        type="button"
                        onClick={handleReset}
                        className="dps-gw-btn dps-gw-btn-done"
                    >
                        Done / Send Another Payout
                    </button>
                )}
            </div>
        </div>
    );
}

export default DpsPayoutWidget;