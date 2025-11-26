import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { confirmBookingTest } from '../services/api';
import './Payment.css';

const Payment = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { bookingId, amount, flight, seatsRequested } = location.state || {};

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!bookingId) {
        return (
            <div className="payment-container">
                <div className="error-card">
                    <h2>No booking found</h2>
                    <button onClick={() => navigate('/')} className="btn-back">
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const handlePayment = async () => {
        setError('');
        setLoading(true);

        try {
            const result = await confirmBookingTest(bookingId);

            // Navigate to confirmation page
            navigate('/booking-confirmation', {
                state: {
                    bookingId,
                    amount,
                    flight,
                    seatsRequested,
                    confirmed: result.confirmed,
                },
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Payment failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="payment-container">
            <div className="payment-card">
                <div className="payment-header">
                    <h1>Complete Payment</h1>
                    <p>Secure payment gateway</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="payment-summary">
                    <h2>Booking Summary</h2>
                    <div className="summary-item">
                        <span>Flight</span>
                        <span>{flight?.flightNumber}</span>
                    </div>
                    <div className="summary-item">
                        <span>Route</span>
                        <span>
                            {flight?.source} → {flight?.destination}
                        </span>
                    </div>
                    <div className="summary-item">
                        <span>Seats</span>
                        <span>{seatsRequested}</span>
                    </div>
                    <div className="summary-total">
                        <span>Total Amount</span>
                        <span>₹{amount}</span>
                    </div>
                </div>

                <div className="payment-method">
                    <h2>Payment Method</h2>
                    <div className="payment-info">
                        <div className="info-icon">💳</div>
                        <div className="info-text">
                            <h3>Test Payment</h3>
                            <p>
                                This is a test payment gateway. Click the button below to
                                simulate a successful payment.
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handlePayment}
                    className="btn-pay"
                    disabled={loading}
                >
                    {loading ? 'Processing Payment...' : `Pay ₹${amount}`}
                </button>

                <div className="payment-footer">
                    <p>🔒 Your payment is secure and encrypted</p>
                </div>
            </div>
        </div>
    );
};

export default Payment;
