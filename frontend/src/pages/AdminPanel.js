import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import { 
    FaUsers, FaBook, FaHotel, FaMoneyBillWave, FaChartLine, 
    FaHistory, FaUserCog, FaCrown, FaArrowRight, FaCalendarAlt,
    FaCheckCircle, FaTimesCircle, FaClock, FaBed, FaDollarSign,
    FaUserPlus, FaEye, FaEdit, FaTrash, FaStar, FaWifi, FaCoffee,
    FaSwimmingPool, FaDumbbell, FaUtensils, FaParking
} from 'react-icons/fa';

const AdminPanel = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [logs, setLogs] = useState([]);
    const [roomStats, setRoomStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token) {
            navigate('/login');
            return;
        }
        
        const parsedUser = JSON.parse(userData);
        setCurrentUser(parsedUser);
        
        if (parsedUser.role !== 'admin') {
            toast.error('Access denied. Admin only.');
            navigate('/dashboard');
            return;
        }
        
        fetchAllData();
    }, [activeTab, navigate]);
    
    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [statsRes, usersRes, bookingsRes, logsRes, roomStatsRes] = await Promise.all([
                axios.get('/admin/statistics').catch(() => ({ data: null })),
                axios.get('/admin/users').catch(() => ({ data: [] })),
                axios.get('/bookings').catch(() => ({ data: [] })),
                axios.get('/admin/logs?limit=50').catch(() => ({ data: { logs: [] } })),
                axios.get('/rooms/stats').catch(() => ({ data: null }))
            ]);
            
            setStats(statsRes.data);
            setUsers(usersRes.data || []);
            setBookings(bookingsRes.data || []);
            setLogs(logsRes.data?.logs || []);
            setRoomStats(roomStatsRes.data);
        } catch (error) {
            console.error('Fetch data error:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const updateUserRole = async (userId, role) => {
        try {
            await axios.put(`/admin/users/${userId}/role`, { role });
            toast.success('User role updated');
            if (currentUser && currentUser.id === userId) {
                toast.info('Your role has been changed. Please login again.');
                setTimeout(() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }, 2000);
            } else {
                fetchAllData();
            }
        } catch (error) {
            toast.error('Failed to update role');
        }
    };
    
    const updateUserStatus = async (userId, isActive) => {
        try {
            await axios.put(`/admin/users/${userId}/status`, { is_active: isActive });
            toast.success(`User ${isActive ? 'activated' : 'deactivated'}`);
            fetchAllData();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };
    
    const updateBookingStatus = async (bookingId, status) => {
        try {
            await axios.put(`/bookings/${bookingId}/status`, { status });
            toast.success(`Booking ${status}`);
            fetchAllData();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };
    
    const getRoleBadge = (role) => {
        const colors = {
            admin: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
            manager: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
            user: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
        };
        return colors[role] || 'bg-gray-500 text-white';
    };
    
    const getStatusBadge = (status) => {
        const config = {
            pending: { bg: 'bg-amber-100', text: 'text-amber-700', icon: <FaClock className="mr-1" />, label: 'PENDING' },
            confirmed: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: <FaCheckCircle className="mr-1" />, label: 'CONFIRMED' },
            cancelled: { bg: 'bg-rose-100', text: 'text-rose-700', icon: <FaTimesCircle className="mr-1" />, label: 'CANCELLED' },
            completed: { bg: 'bg-gray-100', text: 'text-gray-700', icon: <FaCheckCircle className="mr-1" />, label: 'COMPLETED' }
        };
        const style = config[status] || config.pending;
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text} flex items-center w-fit`}>
                {style.icon} {style.label}
            </span>
        );
    };
    
    if (loading && activeTab === 'dashboard') {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-500 mx-auto"></div>
                    <p className="mt-4 text-gray-500 font-medium">Loading your dashboard...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Luxury Header with Gold Accent */}
            <div className="relative bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 shadow-2xl">
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="relative max-w-7xl mx-auto px-6 py-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center shadow-lg">
                                    <FaCrown className="text-white text-2xl" />
                                </div>
                                <h1 className="text-4xl font-bold text-white tracking-tight">Admin Dashboard</h1>
                            </div>
                            <p className="text-gray-300 mt-1">Welcome back, <span className="text-amber-400 font-semibold">{currentUser?.username}</span> — full system control at your fingertips.</p>
                        </div>
                        <div className="hidden md:block">
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 text-center">
                                <p className="text-amber-400 text-sm">Today's Date</p>
                                <p className="text-white font-semibold">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Gold bottom border */}
                <div className="h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400"></div>
            </div>
            
            {/* Navigation Tabs - Luxury Style */}
            <div className="max-w-7xl mx-auto px-6 mt-8">
                <div className="bg-white rounded-2xl shadow-lg p-1 flex gap-1">
                    {[
                        { id: 'dashboard', label: '📊 Dashboard', icon: <FaChartLine /> },
                        { id: 'users', label: '👥 Users', icon: <FaUsers /> },
                        { id: 'bookings', label: '📅 Bookings', icon: <FaBook /> },
                        { id: 'logs', label: '📋 Logs', icon: <FaHistory /> }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                                activeTab === tab.id
                                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>
            
            {/* Dashboard Content */}
            {activeTab === 'dashboard' && (
                <div className="max-w-7xl mx-auto px-6 py-8">
                    {/* Stats Grid - Luxury Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-amber-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm font-medium">Total Users</p>
                                    <p className="text-4xl font-bold text-gray-800 mt-2">{stats?.users?.total_users || 0}</p>
                                    <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
                                        <FaUserPlus /> +{stats?.users?.regular_users || 0} regular users
                                    </p>
                                </div>
                                <div className="bg-amber-100 rounded-2xl p-4">
                                    <FaUsers className="text-amber-600 text-3xl" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-emerald-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                                    <p className="text-4xl font-bold text-gray-800 mt-2">{stats?.bookings?.total_bookings || 0}</p>
                                    <p className="text-xs text-emerald-600 mt-2">{stats?.bookings?.confirmed || 0} confirmed</p>
                                </div>
                                <div className="bg-emerald-100 rounded-2xl p-4">
                                    <FaBook className="text-emerald-600 text-3xl" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-blue-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm font-medium">Total Rooms</p>
                                    <p className="text-4xl font-bold text-gray-800 mt-2">{roomStats?.total || stats?.rooms?.total_rooms || 0}</p>
                                    <p className="text-xs text-blue-600 mt-2">{roomStats?.available || stats?.rooms?.available_rooms || 0} available</p>
                                </div>
                                <div className="bg-blue-100 rounded-2xl p-4">
                                    <FaHotel className="text-blue-600 text-3xl" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-amber-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
                                    <p className="text-4xl font-bold text-amber-600 mt-2">${stats?.bookings?.total_revenue || 0}</p>
                                </div>
                                <div className="bg-amber-100 rounded-2xl p-4">
                                    <FaMoneyBillWave className="text-amber-600 text-3xl" />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Occupancy Rate Card */}
                    <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl shadow-xl p-6 mb-8 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <FaBed className="text-amber-400 text-2xl" />
                                <h3 className="text-xl font-bold">Current Occupancy Rate</h3>
                            </div>
                            <span className="text-3xl font-bold text-amber-400">
                                {roomStats?.occupancyRate || Math.round(((roomStats?.total - roomStats?.available) / roomStats?.total) * 100) || 0}%
                            </span>
                        </div>
                        <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                                style={{ width: `${roomStats?.occupancyRate || 0}%` }}
                            ></div>
                        </div>
                        <p className="text-gray-400 text-sm mt-3">
                            {roomStats?.booked || 0} rooms booked · {roomStats?.available || 0} rooms available · {roomStats?.total || 0} total rooms
                        </p>
                    </div>
                    
                    {/* Quick Action Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <FaUserCog className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">User Management</h3>
                            <p className="text-amber-100 text-sm mt-1">Manage users, roles, and permissions</p>
                            <button 
                                onClick={() => setActiveTab('users')}
                                className="mt-4 bg-white/20 px-5 py-2 rounded-xl text-sm hover:bg-white/30 transition flex items-center gap-2"
                            >
                                Manage Users <FaArrowRight />
                            </button>
                        </div>
                        
                        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <FaBook className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">Booking Management</h3>
                            <p className="text-emerald-100 text-sm mt-1">View and manage all reservations</p>
                            <button 
                                onClick={() => setActiveTab('bookings')}
                                className="mt-4 bg-white/20 px-5 py-2 rounded-xl text-sm hover:bg-white/30 transition flex items-center gap-2"
                            >
                                View Bookings <FaArrowRight />
                            </button>
                        </div>
                        
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <FaHistory className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">Activity Logs</h3>
                            <p className="text-blue-100 text-sm mt-1">Monitor system activity and security</p>
                            <button 
                                onClick={() => setActiveTab('logs')}
                                className="mt-4 bg-white/20 px-5 py-2 rounded-xl text-sm hover:bg-white/30 transition flex items-center gap-2"
                            >
                                View Logs <FaArrowRight />
                            </button>
                        </div>
                    </div>
                    
                    {/* Recent Activity Section */}
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FaHistory className="text-amber-500" /> Recent Activity
                            </h3>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {logs.slice(0, 5).map(log => (
                                <div key={log.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition">
                                    <div className="bg-amber-100 rounded-full p-2">
                                        <FaHistory className="text-amber-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-gray-800">{log.action}</p>
                                        <p className="text-xs text-gray-500">{log.details}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()}</p>
                                        <p className="text-xs text-amber-600">by {log.username || 'System'}</p>
                                    </div>
                                </div>
                            ))}
                            {logs.length === 0 && (
                                <div className="px-6 py-12 text-center text-gray-500">
                                    <FaHistory className="text-4xl mx-auto mb-3 text-gray-300" />
                                    <p>No recent activity</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            
            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FaUsers className="text-amber-500" /> All Users
                            </h3>
                            <p className="text-sm text-gray-500">Total: {users.length} registered users</p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Username</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {users.map(user => (
                                        <tr key={user.id} className={currentUser?.id === user.id ? 'bg-amber-50' : 'hover:bg-gray-50'}>
                                            <td className="px-6 py-4 text-sm text-gray-500">{user.id}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                                                {user.username}
                                                {currentUser?.id === user.id && (
                                                    <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">You</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => updateUserRole(user.id, e.target.value)}
                                                    className={`text-sm rounded-xl px-3 py-1 font-semibold ${getRoleBadge(user.role)}`}
                                                    disabled={currentUser?.id === user.id && user.role === 'admin'}
                                                >
                                                    <option value="user">User</option>
                                                    <option value="manager">Manager</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                                                }`}>
                                                    {user.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    user.verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                    {user.verified ? 'Verified' : 'Pending'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => updateUserStatus(user.id, !user.is_active)}
                                                    className={`text-sm px-3 py-1 rounded-lg transition ${
                                                        user.is_active 
                                                            ? 'text-rose-600 hover:bg-rose-50' 
                                                            : 'text-emerald-600 hover:bg-emerald-50'
                                                    }`}
                                                >
                                                    {user.is_active ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FaBook className="text-amber-500" /> All Bookings
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {bookings.map(booking => (
                                        <tr key={booking.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-500">#{booking.id}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-800">{booking.username}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">Room {booking.room_number}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_in).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_out).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-sm font-bold text-amber-600">${booking.total_price}</td>
                                            <td className="px-6 py-4">{getStatusBadge(booking.status)}</td>
                                            <td className="px-6 py-4 space-x-2">
                                                {booking.status === 'pending' && (
                                                    <>
                                                        <button onClick={() => updateBookingStatus(booking.id, 'confirmed')} className="text-emerald-600 hover:text-emerald-800" title="Confirm">
                                                            <FaCheckCircle />
                                                        </button>
                                                        <button onClick={() => updateBookingStatus(booking.id, 'cancelled')} className="text-rose-600 hover:text-rose-800 ml-3" title="Cancel">
                                                            <FaTimesCircle />
                                                        </button>
                                                    </>
                                                )}
                                                {booking.status === 'confirmed' && (
                                                    <button onClick={() => updateBookingStatus(booking.id, 'completed')} className="text-blue-600 hover:text-blue-800" title="Complete">
                                                        <FaCheckCircle />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Logs Tab */}
            {activeTab === 'logs' && (
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FaHistory className="text-amber-500" /> Activity Logs
                            </h3>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {logs.map(log => (
                                <div key={log.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition">
                                    <div className="bg-amber-100 rounded-full p-2">
                                        <FaHistory className="text-amber-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-gray-800">{log.action}</p>
                                        <p className="text-xs text-gray-500">{log.details}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()}</p>
                                        <p className="text-xs text-amber-600">by {log.username || 'System'}</p>
                                    </div>
                                </div>
                            ))}
                            {logs.length === 0 && (
                                <div className="px-6 py-12 text-center text-gray-500">
                                    <FaHistory className="text-4xl mx-auto mb-3 text-gray-300" />
                                    <p>No activity logs found</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPanel;