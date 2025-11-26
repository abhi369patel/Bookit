import axios from 'axios';

// Direct service URLs for local development (no NGINX)
const AUTH_SERVICE_URL = 'http://localhost:3000';
const FLIGHT_SERVICE_URL = 'http://localhost:3001';
const PRICING_SERVICE_URL = 'http://localhost:3002';
const SEARCH_SERVICE_URL = 'http://localhost:3003';
const BOOKING_SERVICE_URL = 'http://localhost:3004';

// Create axios instance with interceptor for auth token
const createApiClient = (baseURL) => {
    const client = axios.create({
        baseURL,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    client.interceptors.request.use(
        (config) => {
            const token = localStorage.getItem('customerToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    return client;
};

// Create clients for each service
const authApi = createApiClient(AUTH_SERVICE_URL);
const flightApi = createApiClient(FLIGHT_SERVICE_URL);
const pricingApi = createApiClient(PRICING_SERVICE_URL);
const searchApi = createApiClient(SEARCH_SERVICE_URL);
const bookingApi = createApiClient(BOOKING_SERVICE_URL);

// Customer Authentication
export const register = async (userData) => {
    const response = await authApi.post('/api/auth/register', userData);
    return response.data;
};

export const login = async (email, password) => {
    const response = await authApi.post('/api/auth/login', { email, password });
    return response.data;
};

// Flight Search
export const searchFlights = async (source, destination, date) => {
    const response = await searchApi.get('/api/search/search', {
        params: { source, destination, date },
    });
    return response.data;
};

export const getFlightPrice = async (flightId) => {
    const response = await pricingApi.get(`/api/pricing/get/${flightId}`);
    return response.data;
};

// Booking
export const createBooking = async (flightId, userId, seatsRequested) => {
    const response = await bookingApi.post('/api/bookings/create', {
        flightId,
        userId,
        seatsRequested,
    });
    return response.data;
};

export const confirmBooking = async (bookingId, paymentRef) => {
    const response = await bookingApi.post('/api/bookings/confirm', {
        bookingId,
        paymentRef,
    });
    return response.data;
};

export const confirmBookingTest = async (bookingId) => {
    const response = await bookingApi.post('/api/bookings/confirm-test', {
        bookingId,
    });
    return response.data;
};

export const getUserBookings = async (userId) => {
    const response = await bookingApi.get(`/api/bookings/user/${userId}`);
    return response.data;
};

export default authApi;
