import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import './BookingConfirmation.css';

const BookingConfirmation = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { bookingId, amount, flight, seatsRequested, confirmed } =
        location.state || {};

    if (!bookingId) {
        return (
            <div className="confirmation-container">
                <div className="error-card">
                    <h2>No booking found</h2>
                    <button onClick={() => navigate('/')} className="btn-back">
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="confirmation-container">
            <div className="confirmation-card">
                <div className="success-icon">✓</div>
                <h1>Booking Confirmed!</h1>
                <p className="confirmation-message">
                    Your flight has been successfully booked
                </p>

                <div className="booking-id">
                    <span className="label">Booking ID</span>
                    <span className="value">{bookingId}</span>
                </div>

                <div className="booking-details">
                    <h2>Booking Details</h2>

                    <div className="detail-section">
                        <h3>Flight Information</h3>
                        <div className="detail-item">
                            <span>Flight Number</span>
                            <span>{flight?.flightNumber}</span>
                        </div>
                        <div className="detail-item">
                            <span>Route</span>
                            <span>
                                {flight?.source} → {flight?.destination}
                            </span>
                        </div>
                        <div className="detail-item">
                            <span>Date</span>
                            <span>{formatDate(flight?.flightDate)}</span>
                        </div>
                        <div className="detail-item">
                            <span>Departure</span>
                            <span>{flight?.departureTime}</span>
                        </div>
                        <div className="detail-item">
                            <span>Arrival</span>
                            <span>{flight?.arrivalTime}</span>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Passenger Information</h3>
                        <div className="detail-item">
                            <span>Number of Seats</span>
                            <span>{seatsRequested}</span>
                        </div>
                        <div className="detail-item">
                            <span>Total Amount Paid</span>
                            <span className="amount">₹{amount}</span>
                        </div>
                    </div>
                </div>

                <div className="confirmation-actions">
                    <Link to="/my-bookings" className="btn-view-bookings">
                        View My Bookings
                    </Link>
                    <Link to="/" className="btn-home">
                        Back to Home
                    </Link>
                </div>

                <div className="confirmation-note">
                    <p>
                        📧 A confirmation email has been sent to your registered email
                        address.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BookingConfirmation;
