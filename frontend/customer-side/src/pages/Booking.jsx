import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../services/api';
import './Booking.css';

const Booking = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const { flight, searchData } = location.state || {};

    const [seatsRequested, setSeatsRequested] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!flight) {
        return (
            <div className="booking-container">
                <div className="error-card">
                    <h2>No flight selected</h2>
                    <button onClick={() => navigate('/')} className="btn-back">
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="booking-container">
                <div className="error-card">
                    <h2>Please login to book a flight</h2>
                    <button onClick={() => navigate('/login')} className="btn-back">
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    const totalAmount = flight.price * seatsRequested;

    const handleBooking = async () => {
        setError('');
        setLoading(true);

        try {
            const result = await createBooking(
                flight.flightId,
                user.userId,
                seatsRequested
            );

            // Navigate to payment page with booking details
            navigate('/payment', {
                state: {
                    bookingId: result.bookingId,
                    amount: result.amount,
                    flight,
                    seatsRequested,
                },
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="booking-container">
            <div className="booking-card">
                <h1>Complete Your Booking</h1>

                {error && <div className="error-message">{error}</div>}

                <div className="booking-content">
                    <div className="flight-summary">
                        <h2>Flight Details</h2>
                        <div className="summary-item">
                            <span className="summary-label">Flight Number</span>
                            <span className="summary-value">{flight.flightNumber}</span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Route</span>
                            <span className="summary-value">
                                {flight.source} → {flight.destination}
                            </span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Date</span>
                            <span className="summary-value">{formatDate(flight.flightDate)}</span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Departure</span>
                            <span className="summary-value">{flight.departureTime}</span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Arrival</span>
                            <span className="summary-value">{flight.arrivalTime}</span>
                        </div>
                    </div>

                    <div className="booking-form">
                        <h2>Booking Information</h2>

                        <div className="form-group">
                            <label htmlFor="seats">Number of Seats</label>
                            <input
                                type="number"
                                id="seats"
                                value={seatsRequested}
                                onChange={(e) => setSeatsRequested(Number(e.target.value))}
                                min="1"
                                max="9"
                            />
                        </div>

                        <div className="price-breakdown">
                            <div className="breakdown-item">
                                <span>Price per seat</span>
                                <span>₹{flight.price}</span>
                            </div>
                            <div className="breakdown-item">
                                <span>Number of seats</span>
                                <span>×{seatsRequested}</span>
                            </div>
                            <div className="breakdown-total">
                                <span>Total Amount</span>
                                <span>₹{totalAmount}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleBooking}
                            className="btn-proceed"
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Proceed to Payment'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Booking;
