import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
    const { user } = useAuth();

    return (
        <div className="profile-container">
            <div className="profile-card">
                <h1>My Profile</h1>
                <div className="profile-info">
                    <div className="profile-avatar">
                        {user?.email?.charAt(0).toUpperCase()}
                    </div>
                    <div className="profile-details">
                        <div className="detail-item">
                            <span className="label">Email</span>
                            <span className="value">{user?.email}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">User ID</span>
                            <span className="value">{user?.userId}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">Role</span>
                            <span className="value">{user?.role}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
