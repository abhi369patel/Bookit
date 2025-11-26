import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
    const navigate = useNavigate();
    const [searchData, setSearchData] = useState({
        source: '',
        destination: '',
        date: '',
    });

    const handleChange = (e) => {
        setSearchData({
            ...searchData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchData.source && searchData.destination && searchData.date) {
            navigate('/search-results', { state: searchData });
        }
    };

    const popularRoutes = [
        { from: 'Mumbai', to: 'Delhi', price: '₹4,500' },
        { from: 'Bangalore', to: 'Mumbai', price: '₹3,800' },
        { from: 'Delhi', to: 'Kolkata', price: '₹5,200' },
        { from: 'Chennai', to: 'Bangalore', price: '₹2,900' },
    ];

    return (
        <div className="home-container">
            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">
                        Book Your Flight with <span className="brand-highlight">Bookit</span>
                    </h1>
                    <p className="hero-subtitle">
                        Find the best deals on flights across India
                    </p>

                    <form onSubmit={handleSearch} className="search-form">
                        <div className="search-inputs">
                            <div className="input-group">
                                <label htmlFor="source">From</label>
                                <input
                                    type="text"
                                    id="source"
                                    name="source"
                                    value={searchData.source}
                                    onChange={handleChange}
                                    placeholder="Enter city"
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="destination">To</label>
                                <input
                                    type="text"
                                    id="destination"
                                    name="destination"
                                    value={searchData.destination}
                                    onChange={handleChange}
                                    placeholder="Enter city"
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="date">Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    name="date"
                                    value={searchData.date}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn-search">
                            Search Flights
                        </button>
                    </form>
                </div>
            </section>

            <section className="popular-routes-section">
                <h2>Popular Routes</h2>
                <div className="routes-grid">
                    {popularRoutes.map((route, index) => (
                        <div key={index} className="route-card">
                            <div className="route-info">
                                <span className="route-from">{route.from}</span>
                                <span className="route-arrow">→</span>
                                <span className="route-to">{route.to}</span>
                            </div>
                            <div className="route-price">Starting from {route.price}</div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="features-section">
                <h2>Why Choose Bookit?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">✈️</div>
                        <h3>Best Prices</h3>
                        <p>Get the most competitive prices on all flights</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">⚡</div>
                        <h3>Instant Booking</h3>
                        <p>Quick and easy booking process</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🔒</div>
                        <h3>Secure Payment</h3>
                        <p>100% secure payment gateway</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">📞</div>
                        <h3>24/7 Support</h3>
                        <p>Round the clock customer support</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
