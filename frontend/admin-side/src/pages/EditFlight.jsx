import React, { useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { updateFlight } from '../services/api';
import './CreateFlight.css';

const EditFlight = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const flight = location.state?.flight;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        flightNumber: flight?.flightNumber || '',
        source: flight?.source || '',
        destination: flight?.destination || '',
        flightDate: flight?.flightDate ? flight.flightDate.split('T')[0] : '',
        departureTime: flight?.departureTime || '',
        arrivalTime: flight?.arrivalTime || '',
        basePrice: flight?.basePrice || '',
        totalSeats: flight?.totalSeats || '',
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await updateFlight(id, {
                ...formData,
                basePrice: Number(formData.basePrice),
                totalSeats: Number(formData.totalSeats),
            });

            setSuccess('Flight updated successfully!');
            setTimeout(() => {
                navigate('/dashboard');
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update flight');
        } finally {
            setLoading(false);
        }
    };

    if (!flight) {
        return (
            <div className="create-flight-container">
                <div className="create-flight-card">
                    <p>Flight not found. Please go back to dashboard.</p>
                    <button onClick={() => navigate('/dashboard')} className="btn-submit">
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="create-flight-container">
            <div className="create-flight-card">
                <h1>Edit Flight</h1>
                <p className="subtitle">Update flight information</p>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleSubmit} className="flight-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="flightNumber">Flight Number *</label>
                            <input
                                type="text"
                                id="flightNumber"
                                name="flightNumber"
                                value={formData.flightNumber}
                                onChange={handleChange}
                                placeholder="e.g., BK101"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="flightDate">Flight Date *</label>
                            <input
                                type="date"
                                id="flightDate"
                                name="flightDate"
                                value={formData.flightDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="source">Source City *</label>
                            <input
                                type="text"
                                id="source"
                                name="source"
                                value={formData.source}
                                onChange={handleChange}
                                placeholder="e.g., Mumbai"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="destination">Destination City *</label>
                            <input
                                type="text"
                                id="destination"
                                name="destination"
                                value={formData.destination}
                                onChange={handleChange}
                                placeholder="e.g., Delhi"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="departureTime">Departure Time *</label>
                            <input
                                type="time"
                                id="departureTime"
                                name="departureTime"
                                value={formData.departureTime}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="arrivalTime">Arrival Time *</label>
                            <input
                                type="time"
                                id="arrivalTime"
                                name="arrivalTime"
                                value={formData.arrivalTime}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="basePrice">Base Price (₹) *</label>
                            <input
                                type="number"
                                id="basePrice"
                                name="basePrice"
                                value={formData.basePrice}
                                onChange={handleChange}
                                placeholder="e.g., 5000"
                                min="0"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="totalSeats">Total Seats *</label>
                            <input
                                type="number"
                                id="totalSeats"
                                name="totalSeats"
                                value={formData.totalSeats}
                                onChange={handleChange}
                                placeholder="e.g., 180"
                                min="1"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="btn-cancel"
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'Updating...' : 'Update Flight'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditFlight;
