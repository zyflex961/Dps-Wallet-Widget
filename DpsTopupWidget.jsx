import React, { useState, useRef } from 'react';

// ============================================================================
// DPS CONFIGURATION
// ============================================================================
const DPS_CONFIG = {
    BASE_URL: 'https://tapi-27fd.onrender.com',
    API_KEY: 'dps_live_641ba9a11c588184135d2891dd926fc03f5b458d', // Merchant Live API Key
};

function DpsTopupWidget() {
    // Form & User States
    const [email, setEmail] = useState('');
    const [amount, setAmount] = useState('1.0');
    const [asset] = useState('USDT'); // Standard Top-up asset

    // OTP States
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

    // Flow & Step States
    const [step, setStep] = useState(1); // Step 1: Input Email/Amount | Step 2: OTP Verification
    const [loading, setLoading] = useState(false);
    const [statusText, setStatusText] = useState('Ready');
    const [error, setError] = useState(null);
    const [successData, setSuccessData] = useState(null);

    // OTP Input Change Handler
    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            otpRefs[index + 1].current.focus();
        }
    };

    // Backspace logic for OTP inputs
    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs[index - 1].current.focus();
        }
    };

    // Step 1: Send OTP via Email
    const handleSendOtp = async () => {
        if (!email.trim() || !email.includes('@')) {
            setError('Please enter a valid DPS email address');
            return;
        }
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            setError('Amount must be greater than 0');
            return;
        }

        setLoading(true);
        setError(null);
        setStatusText('Sending OTP...');

        try {
            const response = await fetch(`${DPS_CONFIG.BASE_URL}/api/v1/topup/send-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': DPS_CONFIG.API_KEY,
                },
                body: JSON.stringify({
                    email: email.trim(),
                    amount: numericAmount,
                    asset: asset,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setStep(2);
                setStatusText('OTP Sent!');
                setError(null);
            } else {
                setError(data.message || 'Failed to send OTP. Is this email registered on DPS?');
                setStatusText('Failed');
            }
        } catch (err) {
            setError('Network error: ' + err.message);
            setStatusText('Error');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Confirm OTP & Process Funds Deduction
    const handleConfirmTopup = async () => {
        const fullOtp = otp.join('');
        if (fullOtp.length !== 6) {
            setError('Please enter all 6 digits of OTP');
            return;
        }

        setLoading(true);
        setError(null);
        setStatusText('Confirming Payment...');

        try {
            const response = await fetch(`${DPS_CONFIG.BASE_URL}/api/v1/topup/confirm`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': DPS_CONFIG.API_KEY,
                },
                body: JSON.stringify({
                    email: email.trim(),
                    amount: parseFloat(amount),
                    asset: asset,
                    otp: fullOtp,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccessData(data);
                setStatusText('Success!');
                setError(null);
            } else {
                setError(data.message || 'Invalid or expired OTP');
                setStatusText('Invalid OTP');
            }
        } catch (err) {
            setError('Network error: ' + err.message);
            setStatusText('Error');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setEmail('');
        setAmount('1.0');
        setOtp(['', '', '', '', '', '']);
        setStep(1);
        setLoading(false);
        setError(null);
        setSuccessData(null);
        setStatusText('Ready');
    };

    return (
        <div style={styles.widgetWrapper}>
            <div style={styles.card}>
                {/* Header */}
                <div style={styles.header}>
                    <div style={styles.titleGroup}>
                        <span style={styles.dot}></span>
                        <h4 style={styles.title}>DPS Instant Top-Up</h4>
                    </div>
                    <span style={styles.statusBadge}>{statusText}</span>
                </div>

                {/* Step 1: Send OTP */}
                {step === 1 && !successData && (
                    <div>
                        <div style={styles.alertNotice}>
                            🔒 Funds will be securely deducted from your DPS Wallet.
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>DPS Registered Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={styles.input}
                                placeholder="user@example.com"
                                disabled={loading}
                            />
                        </div>

                        <div style={styles.row}>
                            <div style={{ flex: 2 }}>
                                <label style={styles.label}>Top-Up Amount</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    style={styles.input}
                                    placeholder="1.0"
                                    disabled={loading}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={styles.label}>Asset</label>
                                <div style={styles.staticAsset}>{asset}</div>
                            </div>
                        </div>

                        {error && <div style={styles.errorBox}>{error}</div>}

                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={loading}
                            style={{ ...styles.btn, ...styles.btnPrimary }}
                        >
                            {loading ? 'Sending Verification...' : 'Send OTP to Email'}
                        </button>
                    </div>
                )}

                {/* Step 2: Enter OTP */}
                {step === 2 && !successData && (
                    <div>
                        <div style={styles.alertNotice}>
                            ✉️ A 6-digit OTP code has been sent to: <br />
                            <strong style={{ color: '#38bdf8', fontSize: '9.5px' }}>{email}</strong>
                        </div>

                        <div style={styles.field} >
                            <label style={styles.label}>Enter 6-Digit Verification Code</label>
                            <div style={styles.otpContainer}>
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={otpRefs[index]}
                                        type="text"
                                        pattern="\d*"
                                        maxLength="1"
                                        value={digit}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        style={styles.otpInput}
                                        disabled={loading}
                                    />
                                ))}
                            </div>
                        </div>

                        {error && <div style={styles.errorBox}>{error}</div>}

                        <button
                            type="button"
                            onClick={handleConfirmTopup}
                            disabled={loading}
                            style={{ ...styles.btn, ...styles.btnConfirm }}
                        >
                            {loading ? 'Confirming...' : `Confirm & Pay ${amount} ${asset}`}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setStep(1);
                                setOtp(['', '', '', '', '', '']);
                                setError(null);
                                setStatusText('Ready');
                            }}
                            style={styles.btnReset}
                        >
                            ← Change Email / Amount
                        </button>
                    </div>
                )}

                {/* Step 3: Success Confirmation */}
                {successData && (
                    <div>
                        <div style={styles.successBox}>
                            <div style={styles.successHeader}>
                                <span style={styles.checkIcon}>✓</span>
                                <span>Top-Up Successful!</span>
                            </div>
                            <div style={styles.gridInfo}>
                                <div>Amount: <strong>{amount} {asset}</strong></div>
                                <div>Tx ID: <strong>{successData.transaction_id || `TX_${Date.now().toString().slice(-6)}`}</strong></div>
                                <div>Merchant: <strong>demo developer</strong></div>
                                <div>Status: <span style={{ color: '#4ade80', fontWeight: 'bold' }}>CREDITED</span></div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleReset}
                            style={{ ...styles.btn, ...styles.btnDone }}
                        >
                            Done / New Top-Up
                        </button>
                    </div>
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
        backgroundColor: '#0b1329',
        border: '1px solid #1e293b',
        borderRadius: '8px',
        padding: '10px 12px',
        color: '#f8fafc',
        boxShadow: '0 3px 10px rgba(0, 0, 0, 0.35)',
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
        backgroundColor: '#3b82f6',
        borderRadius: '50%',
        display: 'inline-block',
    },
    title: {
        margin: 0,
        fontSize: '11px',
        fontWeight: '700',
        color: '#38bdf8',
        letterSpacing: '0.1px',
    },
    statusBadge: {
        fontSize: '9px',
        backgroundColor: '#1e293b',
        color: '#94a3b8',
        padding: '1px 4px',
        borderRadius: '3px',
        fontWeight: '600',
    },
    alertNotice: {
        backgroundColor: '#172554',
        border: '1px solid #1d4ed8',
        borderRadius: '4px',
        padding: '4px 6px',
        fontSize: '9.5px',
        marginBottom: '6px',
        color: '#bfdbfe',
        lineHeight: '1.3',
    },
    field: {
        marginBottom: '6px',
    },
    label: {
        display: 'block',
        fontSize: '9.5px',
        fontWeight: '600',
        marginBottom: '3px',
        color: '#94a3b8',
    },
    input: {
        width: '100%',
        padding: '5px 7px',
        borderRadius: '4px',
        border: '1px solid #334155',
        backgroundColor: '#020617',
        color: '#f8fafc',
        fontSize: '11px',
        boxSizing: 'border-box',
        outline: 'none',
    },
    staticAsset: {
        width: '100%',
        padding: '5px 7px',
        borderRadius: '4px',
        border: '1px solid #1e293b',
        backgroundColor: '#1e293b',
        color: '#38bdf8',
        fontSize: '11px',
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
    otpContainer: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '4px',
        marginTop: '4px',
        marginBottom: '4px',
    },
    otpInput: {
        width: '32px',
        height: '32px',
        textAlign: 'center',
        fontSize: '15px',
        fontWeight: 'bold',
        backgroundColor: '#020617',
        color: '#38bdf8',
        border: '1px solid #334155',
        borderRadius: '4px',
        outline: 'none',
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
        gridTemplateColumns: '1fr',
        gap: '2px',
        fontSize: '9px',
        color: '#a7f3d0',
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
    btnPrimary: {
        backgroundColor: '#2563eb',
        color: '#ffffff',
    },
    btnConfirm: {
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

export default DpsTopupWidget;