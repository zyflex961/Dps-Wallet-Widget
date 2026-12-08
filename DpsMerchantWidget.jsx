import React, { useState } from 'react';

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
        setRefId(`Payout_${Date.now()}`);
    };

    return (
        <div style={styles.widgetWrapper}>
            <div style={styles.card}>
                {/* Header */}
                <div style={styles.header}>
                    <div style={styles.titleGroup}>
                        <span style={styles.dot}></span>
                        <h4 style={styles.title}>💎 DPS Payout Gateway</h4>
                    </div>
                    <span style={styles.statusBadge}>{statusText}</span>
                </div>

                {/* User Balance Banner */}
                <div style={styles.balanceBanner}>
                    <span>Available Balance:</span>
                    <strong>{CurrentUser.balance} {asset}</strong>
                </div>

                {/* Input: Recipient Mobile */}
                <div style={styles.field}>
                    <label style={styles.label}>Recipient Mobile Register On Dps</label>
                    <input
                        type="text"

                        onChange={(e) => handlePhoneChange(e.target.value)}
                        style={styles.input}
                        placeholder="+1232xxxxxxxxxx"
                        disabled={loading || payoutSuccessData}
                    />
                </div>

                {/* Verification Success Panel */}
                {isUserVerified && verifiedUserData && !payoutSuccessData && (
                    <div style={styles.verifiedBox}>
                        <div style={styles.verifiedHeader}>
                            <span style={styles.checkIcon}>✓</span>
                            <span>User Verified & Eligible!</span>
                        </div>
                        <div style={styles.gridInfo}>
                            <div>User ID: <strong>{verifiedUserData.user?.user_id || '150005'}</strong></div>
                            <div>Chat ID: <strong>{verifiedUserData.user?.chat_id || '8230113306'}</strong></div>
                            <div>App: <strong>{verifiedUserData.merchantApp?.appName || 'demo developer'}</strong></div>
                            <div>Status: <span style={{ color: '#4ade80', fontWeight: '600' }}>Active</span></div>
                        </div>
                    </div>
                )}

                {/* Amount & Static Asset Display */}
                <div style={styles.row}>
                    <div style={{ flex: 2 }}>
                        <label style={styles.label}>Amount (Min 0.5)</label>
                        <input
                            type="number"
                            step="any"
                            max={CurrentUser.balance}
                            value={amount}
                            onChange={handleAmountChange}
                            style={styles.input}
                            disabled={loading || payoutSuccessData}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={styles.label}>Asset</label>
                        <div style={styles.staticAsset}>{asset}</div>
                    </div>
                </div>

                {/* Reference ID Field */}
                <div style={styles.field}>
                    <label style={styles.label}>Reference ID (Optional)</label>
                    <input
                        type="text"
                        value={refId}
                        onChange={(e) => setRefId(e.target.value)}
                        style={styles.input}
                        placeholder="order_123"
                        disabled={loading || payoutSuccessData}
                    />
                </div>

                {/* Payout Success Panel */}
                {payoutSuccessData && (
                    <div style={styles.successBox}>
                        <div style={styles.successHeader}>
                            <span style={styles.checkIcon}>✓</span>
                            <span>Payout Disbursed Successfully!</span>
                        </div>
                        <div style={styles.gridInfo}>
                            <div>Reference: <strong>{payoutSuccessData.payout?.referenceId}</strong></div>
                            <div>Net Sent: <strong>{payoutSuccessData.payout?.netCreditedAmount} {asset}</strong></div>
                            <div>Fee (0.08%): <strong>{payoutSuccessData.payout?.feeAmount}</strong></div>
                            <div>Status: <span style={{ color: '#4ade80', fontWeight: 'bold' }}>COMPLETED</span></div>
                        </div>
                    </div>
                )}

                {/* Error Notification */}
                {error && <div style={styles.errorBox}>{error}</div>}

                {/* Dynamic Contextual Action Button */}
                {!payoutSuccessData ? (
                    !isUserVerified ? (
                        <button
                            type="button"
                            onClick={handleCheckUser}
                            disabled={loading}
                            style={{ ...styles.btn, ...styles.btnCheck }}
                        >
                            {loading ? 'Verifying...' : '1. Check User on DPS Account'}
                        </button>
                    ) : (
                        <div style={{ marginTop: '5px' }}>
                            <button
                                type="button"
                                onClick={handleExecutePayout}
                                disabled={loading}
                                style={{ ...styles.btn, ...styles.btnPayout }}
                            >
                                {loading ? 'Processing...' : `2. Execute Payout (${amount} ${asset})`}
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                style={styles.btnReset}
                            >
                                ← Check Another User
                            </button>
                        </div>
                    )
                ) : (
                    <button
                        type="button"
                        onClick={handleReset}
                        style={{ ...styles.btn, ...styles.btnDone }}
                    >
                        Done / Send Another Payout
                    </button>
                )}
            </div>
        </div>
    );
}

// ============================================================================
// ULTRA-COMPACT MOBILE-FIRST DARK STYLES
// ============================================================================
const styles = {
    widgetWrapper: {
        display: 'flex',
        justifyContent: 'center',
        padding: '4px',
        backgroundColor: 'transparent',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    card: {
        width: '100%',
        maxWidth: '290px',
        backgroundColor: '#fdecde',
        border: '1px solid #1e293b',
        borderRadius: '8px',
        padding: '10px 12px',
        color: '#f8fafc',
        boxShadow: '0 3px 10px rgba(227, 192, 192, 0.76)',
        boxSizing: 'border-box',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #1e293b',
        paddingBottom: '6px',
        marginBottom: '8px',
    },
    titleGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
    },
    dot: {
        width: '5px',
        height: '5px',
        backgroundColor: '#10b981',
        borderRadius: '50%',
        display: 'inline-block',
    },
    title: {
        margin: 0,
        fontSize: '13px',
        fontWeight: '700',
        color: '#09000c',
        letterSpacing: '0.1px',
    },
    statusBadge: {
        fontSize: '9px',
        backgroundColor: '#e5e8ed',
        color: '#5a6677',
        padding: '1px 4px',
        borderRadius: '3px',
        fontWeight: '600',
    },
    balanceBanner: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#172554',
        border: '1px solid #1d4ed8',
        borderRadius: '4px',
        padding: '4px 6px',
        fontSize: '10px',
        marginBottom: '6px',
        color: '#bfdbfe',
    },
    field: {
        marginBottom: '6px',
    },
    label: {
        display: 'block',
        fontSize: '9.5px',
        fontWeight: '600',
        marginBottom: '3px',
        color: '#05101f',
    },
    input: {
        width: '100%',
        padding: '5px 3px',
        borderRadius: '4px',
        border: '1px solid #d0d0a5b9',
        backgroundColor: '#f9f7dd',
        color: '#01080f',
        fontSize: '11px',
        boxSizing: 'border-box',
        outline: 'none',
    },
    staticAsset: {
        width: '100%',
        padding: '5px 7px',
        borderRadius: '4px',
        border: '1px solid #1e293b',
        backgroundColor: '#f7f6c8',
        color: '#081f29',
        fontSize: '13px',
        fontWeight: 'bold',
        textAlign: 'center',
        boxSizing: 'border-box',
    },
    row: {
        display: 'flex',
        gap: '6px',
        marginBottom: '6px',
        alignItems: 'flex-end',
    },
    verifiedBox: {
        backgroundColor: '#064e3b',
        border: '1px solid #059669',
        borderRadius: '4px',
        padding: '6px 8px',
        marginBottom: '6px',
    },
    verifiedHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        color: '#34d399',
        fontSize: '10.5px',
        fontWeight: 'bold',
        marginBottom: '3px',
    },
    checkIcon: {
        backgroundColor: '#10b981',
        color: '#064e3b',
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '8px',
        fontWeight: 'bold',
    },
    gridInfo: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2px 4px',
        fontSize: '9px',
        color: '#a7f3d0',
    },
    successBox: {
        backgroundColor: '#14532d',
        border: '1px solid #16a34a',
        borderRadius: '4px',
        padding: '6px 8px',
        marginBottom: '6px',
    },
    successHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        color: '#4ade80',
        fontSize: '10.5px',
        fontWeight: 'bold',
        marginBottom: '3px',
    },
    errorBox: {
        backgroundColor: '#7f1d1d',
        border: '1px solid #b91c1c',
        padding: '4px 6px',
        borderRadius: '4px',
        marginBottom: '6px',
        fontSize: '9.5px',
        color: '#fca5a5',
    },
    btn: {
        width: '100%',
        padding: '6.5px',
        border: 'none',
        borderRadius: '4px',
        fontWeight: '700',
        fontSize: '11px',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        boxSizing: 'border-box',
    },
    btnCheck: {
        backgroundColor: '#2563eb',
        color: '#ffffff',
    },
    btnPayout: {
        backgroundColor: '#10b981',
        color: '#022c22',
    },
    btnDone: {
        backgroundColor: '#059669',
        color: '#ffffff',
    },
    btnReset: {
        width: '100%',
        padding: '3px',
        border: 'none',
        background: 'transparent',
        color: '#94a3b8',
        fontSize: '9px',
        cursor: 'pointer',
        marginTop: '3px',
        textAlign: 'center',
        textDecoration: 'underline',
    },
};

export default DpsPayoutWidget;