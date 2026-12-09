import React, { useState, useRef } from 'react';
import './gateway.css';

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

    // Step 1: Send OTP via Email / Telegram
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
        <div className="dps-gw-wrapper">
            <div className="dps-gw-card">
                {/* Header */}
                <div className="dps-gw-header">
                    <div className="dps-gw-title-group">
                        <span className="dps-gw-dot"></span>
                        <h4 className="dps-gw-title">DPS Instant Top-Up</h4>
                    </div>
                    <span className="dps-gw-status-badge">{statusText}</span>
                </div>

                {/* Step 1: Send OTP */}
                {step === 1 && !successData && (
                    <div>
                        <div className="dps-gw-alert-notice">
                            🔒 We Will send you OTP on the Email for verification.
                        </div>

                        <div className="dps-gw-field">
                            <label className="dps-gw-label">DPS Registered Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="dps-gw-input"
                                placeholder="user@example.com"
                                disabled={loading}
                            />
                        </div>

                        <div className="dps-gw-row">
                            <div className="dps-gw-col-2">
                                <label className="dps-gw-label">Top-Up Amount</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="dps-gw-input"
                                    placeholder="1.0"
                                    disabled={loading}
                                />
                            </div>
                            <div className="dps-gw-col-1">
                                <label className="dps-gw-label">Asset</label>
                                <div className="dps-gw-static-asset">{asset}</div>
                            </div>
                        </div>

                        {error && <div className="dps-gw-error-box">{error}</div>}

                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={loading}
                            className="dps-gw-btn dps-gw-btn-primary"
                        >
                            {loading ? 'Sending Verification...' : 'Send OTP to Email'}
                        </button>
                    </div>
                )}

                {/* Step 2: Enter OTP */}
                {step === 2 && !successData && (
                    <div>
                        <div className="dps-gw-alert-notice">
                            ✉️ A 6-digit OTP code has been sent to: <br />
                            <strong className="dps-gw-alert-email">{email}</strong>
                        </div>

                        <div className="dps-gw-field">
                            <label className="dps-gw-label">Enter 6-Digit Verification Code</label>
                            <div className="dps-gw-otp-container">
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
                                        className="dps-gw-otp-input"
                                        disabled={loading}
                                    />
                                ))}
                            </div>
                        </div>

                        {error && <div className="dps-gw-error-box">{error}</div>}

                        <button
                            type="button"
                            onClick={handleConfirmTopup}
                            disabled={loading}
                            className="dps-gw-btn dps-gw-btn-confirm"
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
                            className="dps-gw-btn-reset"
                        >
                            ← Change Email / Amount
                        </button>
                    </div>
                )}

                {/* Step 3: Success Confirmation */}
                {successData && (
                    <div>
                        <div className="dps-gw-success-box">
                            <div className="dps-gw-success-header">
                                <span className="dps-gw-check-icon">✓</span>
                                <span>Top-Up Successful!</span>
                            </div>
                            <div className="dps-gw-grid-info">
                                <div>Amount: <strong>{amount} {asset}</strong></div>
                                <div>Tx ID: <strong>{successData.topup?.referenceId || successData.transaction_id || `TX_${Date.now().toString().slice(-6)}`}</strong></div>
                                <div>Merchant: <strong>{successData.topup?.merchantAppName || 'demo developer'}</strong></div>
                                <div>Status: <span className="dps-gw-status-credited">CREDITED</span></div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="dps-gw-btn dps-gw-btn-done"
                        >
                            Done / New Top-Up
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default DpsTopupWidget;