import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import { 
    FaHotel, FaBed, FaBook, FaMoneyBillWave, FaCalendarCheck,
    FaStar, FaWifi, FaCoffee, FaSwimmingPool, FaDumbbell,
    FaUtensils, FaParking, FaArrowRight, FaCrown
} from 'react-icons/fa';

const UserDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [stats, setStats] = useState({ total: 0, active: 0, spent: 0 });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
        fetchUserData();
    }, []);
    
    const fetchUserData = async () => {
        try {
            const response = await axios.get('/bookings/my-bookings');
            const userBookings = response.data;
            setBookings(userBookings);
            
            const active = userBookings.filter(b => b.status === 'confirmed').length;
            const total = userBookings.length;
            const spent = userBookings.reduce((sum, b) => sum + (b.total_price || 0), 0);
            setStats({ total, active, spent });
            setRecentBookings(userBookings.slice(0, 3));
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const amenities = [
        { icon: FaWifi, name: 'Free WiFi', desc: 'High-speed internet' },
        { icon: FaSwimmingPool, name: 'Swimming Pool', desc: 'Heated outdoor pool' },
        { icon: FaDumbbell, name: 'Fitness Center', desc: 'Modern equipment' },
        { icon: FaUtensils, name: 'Restaurant', desc: 'Fine dining' },
        { icon: FaCoffee, name: 'Coffee Shop', desc: '24/7 service' },
        { icon: FaParking, name: 'Free Parking', desc: 'Secure parking' },
        { icon: FaBed, name: 'Luxury Beds', desc: 'Premium comfort' },
        { icon: FaStar, name: '24/7 Service', desc: 'Room service' }
    ];
    
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-500 font-medium">Loading your dashboard...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Luxury Header with Hero Image */}
            <div className="relative h-80 rounded-b-3xl overflow-hidden shadow-2xl">
                <img 
                    src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3"
                    alt="Hotel Luxury"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-purple-900/80"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-amber-400 rounded-full flex items-center justify-center shadow-lg">
                            <FaCrown className="text-gray-900 text-2xl" />
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight">Welcome back, {user?.username}! 👋</h1>
                    </div>
                    <p className="text-gray-200 text-lg">Ready for your next getaway? Experience luxury like never before.</p>
                </div>
            </div>
            
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-blue-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{stats.total}</p>
                            </div>
                            <div className="bg-blue-100 rounded-2xl p-4">
                                <FaBook className="text-blue-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-emerald-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Active Bookings</p>
                                <p className="text-4xl font-bold text-emerald-600 mt-2">{stats.active}</p>
                            </div>
                            <div className="bg-emerald-100 rounded-2xl p-4">
                                <FaCalendarCheck className="text-emerald-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-amber-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Spent</p>
                                <p className="text-4xl font-bold text-amber-600 mt-2">${stats.spent}</p>
                            </div>
                            <div className="bg-amber-100 rounded-2xl p-4">
                                <FaMoneyBillWave className="text-amber-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer" onClick={() => navigate('/rooms')}>
                        <FaHotel className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">Book a Room</h3>
                        <p className="text-blue-100 text-sm mt-1">Check availability and make a reservation</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">
                            Browse Rooms <FaArrowRight />
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer" onClick={() => navigate('/my-bookings')}>
                        <FaBook className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">My Bookings</h3>
                        <p className="text-emerald-100 text-sm mt-1">View and manage your reservations</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">
                            View Bookings <FaArrowRight />
                        </div>
                    </div>
                </div>
                
                {/* Recent Bookings */}
                {recentBookings.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FaCalendarCheck className="text-blue-500" /> Recent Bookings
                            </h3>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {recentBookings.map(booking => (
                                <div key={booking.id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition">
                                    <div>
                                        <p className="font-semibold text-gray-800">Room {booking.room_number}</p>
                                        <p className="text-sm text-gray-500">
                                            {new Date(booking.check_in).toLocaleDateString()} - {new Date(booking.check_out).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                                            booking.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                            'bg-rose-100 text-rose-700'
                                        }`}>
                                            {booking.status.toUpperCase()}
                                        </span>
                                        <p className="text-sm font-bold text-blue-600 mt-1">${booking.total_price}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {/* Hotel Amenities */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <FaStar className="text-amber-500" /> Hotel Amenities
                        </h3>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {amenities.map((amenity, index) => {
                                const Icon = amenity.icon;
                                return (
                                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                                        <Icon className="text-blue-500 text-xl" />
                                        <div>
                                            <p className="font-medium text-sm text-gray-800">{amenity.name}</p>
                                            <p className="text-xs text-gray-500">{amenity.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;