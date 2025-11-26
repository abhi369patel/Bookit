import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserBookings } from '../services/api';
import './MyBookings.css';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        const fetchBookings = async () => {
            if (!user || !user.userId) {
                setError('Please login to view your bookings');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const data = await getUserBookings(user.userId);
                setBookings(data.bookings || []);
                setError('');
            } catch (err) {
                console.error('Error fetching bookings:', err);
                setError('Failed to load bookings. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, [user]);

    const getStatusBadge = (status) => {
        const statusClass = status === 'CONFIRMED' ? 'status-confirmed' : 'status-pending';
        return <span className={`status-badge ${statusClass}`}>{status}</span>;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="my-bookings-container">
                <div className="my-bookings-card">
                    <h1>My Bookings</h1>
                    <p className="loading-message">Loading your bookings...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="my-bookings-container">
                <div className="my-bookings-card">
                    <h1>My Bookings</h1>
                    <p className="error-message">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="my-bookings-container">
            <div className="my-bookings-card">
                <h1>My Bookings</h1>

                {bookings.length === 0 ? (
                    <div className="placeholder-content">
                        <div className="placeholder-icon">📋</div>
                        <p>No bookings found</p>
                        <p className="info-message">Book your first flight to see it here!</p>
                    </div>
                ) : (
                    <div className="bookings-list">
                        {bookings.map((booking) => (
                            <div key={booking._id} className="booking-item">
                                <div className="booking-header">
                                    <div className="booking-id">
                                        <strong>Booking ID:</strong> {booking._id}
                                    </div>
                                    {getStatusBadge(booking.status)}
                                </div>

                                <div className="booking-details">
                                    <div className="detail-row">
                                        <span className="detail-label">Flight ID:</span>
                                        <span className="detail-value">{booking.flightId}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Seats:</span>
                                        <span className="detail-value">{booking.seatsRequested}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Amount:</span>
                                        <span className="detail-value amount">₹{booking.amount}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Booked On:</span>
                                        <span className="detail-value">{formatDate(booking.createdAt)}</span>
                                    </div>
                                    {booking.paymentRef && (
                                        <div className="detail-row">
                                            <span className="detail-label">Payment Ref:</span>
                                            <span className="detail-value">{booking.paymentRef}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookings;
