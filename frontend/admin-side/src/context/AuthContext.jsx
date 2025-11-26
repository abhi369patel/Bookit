import React, { createContext, useState, useContext, useEffect } from 'react';
import { adminLogin as apiAdminLogin } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if admin is already logged in
        const storedToken = localStorage.getItem('adminToken');
        const storedAdmin = localStorage.getItem('adminData');

        if (storedToken && storedAdmin) {
            setToken(storedToken);
            setAdmin(JSON.parse(storedAdmin));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const data = await apiAdminLogin(email, password);

            if (data.token) {
                setToken(data.token);

                // Decode token to get admin info (simple decode, not verification)
                const payload = JSON.parse(atob(data.token.split('.')[1]));
                const adminData = { email: payload.email, id: payload.id };

                setAdmin(adminData);
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminData', JSON.stringify(adminData));

                return { success: true };
            }
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const logout = () => {
        setAdmin(null);
        setToken(null);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
    };

    const value = {
        admin,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!token,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
