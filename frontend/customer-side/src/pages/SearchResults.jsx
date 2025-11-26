import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { searchFlights } from '../services/api';
import './SearchResults.css';

const SearchResults = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const searchData = location.state;

    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!searchData) {
            navigate('/');
            return;
        }
        fetchFlights();
    }, [searchData]);

    const fetchFlights = async () => {
        try {
            setLoading(true);
            const data = await searchFlights(
                searchData.source,
                searchData.destination,
                searchData.date
            );
            setFlights(data.flights || []);
            setError('');
        } catch (err) {
            setError('Failed to fetch flights');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const handleBookNow = (flight) => {
        navigate('/booking', { state: { flight, searchData } });
    };

    if (loading) {
        return (
            <div className="search-results-container">
                <div className="loading">Searching for flights...</div>
            </div>
        );
    }

    return (
        <div className="search-results-container">
            <div className="search-header">
                <h1>Available Flights</h1>
                <p className="search-info">
                    {searchData.source} → {searchData.destination} on{' '}
                    {formatDate(searchData.date)}
                </p>
            </div>

            {error && <div className="error-message">{error}</div>}

            {flights.length === 0 ? (
                <div className="no-flights">
                    <h2>No flights found</h2>
                    <p>Try searching for a different route or date</p>
                    <button onClick={() => navigate('/')} className="btn-back">
                        Back to Search
                    </button>
                </div>
            ) : (
                <div className="flights-list">
                    {flights.map((flight) => (
                        <div key={flight.flightId} className="flight-result-card">
                            <div className="flight-main-info">
                                <div className="flight-number">
                                    <span className="label">Flight</span>
                                    <span className="value">{flight.flightNumber}</span>
                                </div>

                                <div className="flight-route-info">
                                    <div className="route-time">
                                        <span className="city">{flight.source}</span>
                                        <span className="time">{flight.departureTime}</span>
                                    </div>

                                    <div className="route-visual">
                                        <div className="route-line"></div>
                                        <span className="route-icon">✈️</span>
                                    </div>

                                    <div className="route-time">
                                        <span className="city">{flight.destination}</span>
                                        <span className="time">{flight.arrivalTime}</span>
                                    </div>
                                </div>

                                <div className="flight-date">
                                    <span className="label">Date</span>
                                    <span className="value">{formatDate(flight.flightDate)}</span>
                                </div>
                            </div>

                            <div className="flight-booking-info">
                                <div className="price-info">
                                    <span className="price-label">Price</span>
                                    <span className="price-value">₹{flight.price}</span>
                                    <span className="price-note">per person</span>
                                </div>

                                <button
                                    onClick={() => handleBookNow(flight)}
                                    className="btn-book"
                                >
                                    Book Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchResults;
