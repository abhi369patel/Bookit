import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFlights, deleteFlight } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchFlights();
    }, []);

    const fetchFlights = async () => {
        try {
            setLoading(true);
            const data = await getFlights();
            setFlights(Array.isArray(data) ? data : []);
            setError('');
        } catch (err) {
            setError('Failed to fetch flights');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this flight?')) {
            try {
                await deleteFlight(id);
                setFlights(flights.filter(f => f._id !== id));
            } catch (err) {
                alert('Failed to delete flight');
                console.error(err);
            }
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="loading">Loading flights...</div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Flight Management Dashboard</h1>
                <Link to="/create-flight" className="btn-create">
                    + Create New Flight
                </Link>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="flights-grid">
                {flights.length === 0 ? (
                    <div className="no-flights">
                        <p>No flights found. Create your first flight!</p>
                        <Link to="/create-flight" className="btn-create-inline">
                            Create Flight
                        </Link>
                    </div>
                ) : (
                    flights.map((flight) => (
                        <div key={flight._id} className="flight-card">
                            <div className="flight-header">
                                <h3>{flight.flightNumber}</h3>
                                <span className="flight-date">{formatDate(flight.flightDate)}</span>
                            </div>

                            <div className="flight-route">
                                <div className="route-point">
                                    <span className="route-label">From</span>
                                    <span className="route-city">{flight.source}</span>
                                    <span className="route-time">{flight.departureTime}</span>
                                </div>
                                <div className="route-arrow">→</div>
                                <div className="route-point">
                                    <span className="route-label">To</span>
                                    <span className="route-city">{flight.destination}</span>
                                    <span className="route-time">{flight.arrivalTime}</span>
                                </div>
                            </div>

                            <div className="flight-details">
                                <div className="detail-item">
                                    <span className="detail-label">Base Price</span>
                                    <span className="detail-value">₹{flight.basePrice}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Total Seats</span>
                                    <span className="detail-value">{flight.totalSeats}</span>
                                </div>
                            </div>

                            <div className="flight-actions">
                                <Link
                                    to={`/edit-flight/${flight._id}`}
                                    className="btn-edit"
                                    state={{ flight }}
                                >
                                    Edit
                                </Link>
                                <button
                                    onClick={() => handleDelete(flight._id)}
                                    className="btn-delete"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Dashboard;
