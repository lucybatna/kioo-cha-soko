import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <div className="navbar-logo">
                    <span>🌾</span> 
                    <span className="logo-text">Kioo cha Soko</span>
                </div>
                
                <div className="navbar-links">
                    {user ? (
                        <>
                            {user.role === 'farmer' && <Link to="/farmer">My Farm</Link>}
                            {user.role === 'buyer' && <Link to="/buyer">Shop</Link>}
                            <Link to="/orders">Orders</Link>
                            <Link to="/messages">Messages</Link>
                            <span className="text-sm bg-green-600 px-2 py-1 rounded">
                                📍 {user.region || 'No region'}
                            </span>
                            <button onClick={handleLogout} className="logout-btn">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>
                            <Link to="/register">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;