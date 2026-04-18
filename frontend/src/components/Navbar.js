import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUser, FaBook, FaHome, FaSignOutAlt, FaHotel } from 'react-icons/fa';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.success('✅ Logged out successfully');
        navigate('/login');
    };
    
    const isActive = (path) => {
        return location.pathname === path;
    };
    
    // Navigation links for different roles
    const navLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: FaHome, roles: ['user', 'manager', 'admin'] },
        { path: '/rooms', label: 'Browse Rooms', icon: FaHotel, roles: ['user', 'manager', 'admin'] },
        { path: '/my-bookings', label: 'My Bookings', icon: FaBook, roles: ['user', 'manager', 'admin'] },
    ];
    
    const filteredLinks = navLinks.filter(link => link.roles.includes(user.role));
    
    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo/Brand */}
                    <div className="flex items-center">
                        <Link to="/dashboard" className="flex items-center space-x-2">
                            <FaHotel className="text-blue-600 text-2xl" />
                            <span className="font-bold text-xl text-gray-800">
                                Hotel Reservation
                            </span>
                        </Link>
                    </div>
                    
                    {/* Navigation Links - Desktop */}
                    <div className="hidden md:flex items-center space-x-4">
                        {filteredLinks.map((link) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                        isActive(link.path)
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                                >
                                    <Icon className="text-lg" />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                    
                    {/* User Menu */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                <FaUser className="text-white text-sm" />
                            </div>
                            <div className="hidden md:block">
                                <p className="text-sm font-medium text-gray-700">
                                    {user.username || 'User'}
                                </p>
                                <p className="text-xs text-gray-500 capitalize">
                                    {user.role || 'Guest'}
                                </p>
                            </div>
                        </div>
                        
                        <button
                            onClick={handleLogout}
                            className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                        >
                            <FaSignOutAlt />
                            <span className="hidden md:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Mobile Navigation Links */}
            <div className="md:hidden border-t border-gray-200">
                <div className="flex justify-around py-2">
                    {filteredLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`flex flex-col items-center px-3 py-1 rounded-md text-xs font-medium ${
                                    isActive(link.path)
                                        ? 'text-blue-600'
                                        : 'text-gray-600'
                                }`}
                            >
                                <Icon className="text-xl" />
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;