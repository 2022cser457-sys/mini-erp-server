import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Sidebar = () => {
    const navigate = useNavigate();

    // Get user from token/storage (Mock for now or decode token)
    // Ideally we should use context, but let's read from local storage helper if possible or just hardcode 'User' 
    // Since we don't have a global context set up in this snippet, let's assume 'User' or implement a simple decode if needed.
    const userRole = 'User'; // Placeholder

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/', icon: '📊' },
        { name: 'Finance', path: '/finance', icon: '💰' },
        { name: 'Projects', path: '/projects', icon: '🏗️' },
        { name: 'Admin', path: '/admin', icon: '⚙️' },
    ];

    return (
        <aside style={{
            width: '260px',
            backgroundColor: '#1e293b',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            overflowY: 'auto'
        }}>
            <div style={{ display: 'flex' }} className="p-6 border-b border-gray-700">
                <h2 style={{ color: 'white' }} className="text-xl font-bold flex items-center gap-2">
                    <span role="img" aria-label="logo">🏗️</span> Mini ERP
                </h2>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column' }} className="flex-1 p-4">
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {navItems.map((item) => (
                        <li key={item.name} className="mb-2">
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => `
                                    flex items-center gap-4 px-4 py-3 rounded-lg transition-colors
                                    ${isActive
                                        ? 'bg-blue-600 text-white'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
                                `}
                                style={{
                                    textDecoration: 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                <span className="text-lg">{item.icon}</span>
                                <span className="font-medium">{item.name}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div style={{ alignItems: 'end' }} className="p-4 border-t border-gray-700 mt-auto">
                <div
                    className="flex items-center gap-3 p-2 rounded-lg bg-gray-800 cursor-pointer hover:bg-gray-700 transition-colors"
                    onClick={() => navigate('/profile')}
                >
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-white">
                        U
                    </div>
                    <div>
                        <p className="text-sm font-medium text-white">My Profile</p>
                        <p className="text-xs text-gray-400">View & Edit</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full mt-4 flex items-center justify-center gap-2 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                >
                    <span>🚪</span> Logout
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
