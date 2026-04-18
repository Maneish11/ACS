import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import { FaUsers, FaBook, FaHotel, FaMoneyBillWave, FaChartLine, FaHistory, FaUserCog, FaShieldAlt, FaCrown, FaArrowRight } from 'react-icons/fa';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [recentLogs, setRecentLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
        fetchAdminData();
    }, []);
    
    const fetchAdminData = async () => {
        try {
            const [statsRes, logsRes] = await Promise.all([
                axios.get('/admin/statistics'),
                axios.get('/admin/logs?limit=5')
            ]);
            setStats(statsRes.data);
            setRecentLogs(logsRes.data.logs || []);
        } catch (error) {
            console.error('Failed to fetch data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };
    
    const occupancyRate = stats?.rooms ? Math.round((stats.rooms.total_rooms - stats.rooms.available_rooms) / stats.rooms.total_rooms * 100) : 0;
    
    if (loading) {
        return <div className="flex items-center justify-center h-64">Loading dashboard...</div>;
    }
    
    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-8 text-white">
                <div className="flex items-center gap-3">
                    <FaCrown className="text-4xl" />
                    <div>
                        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                        <p className="text-purple-100 mt-1">Welcome back, {user?.username}! Full system control at your fingertips.</p>
                    </div>
                </div>
            </div>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-blue-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Users</p>
                            <p className="text-2xl font-bold text-gray-800">{stats?.users?.total_users || 0}</p>
                            <p className="text-xs text-gray-400 mt-1">+{stats?.users?.regular_users || 0} regular</p>
                        </div>
                        <div className="bg-blue-100 rounded-full p-3">
                            <FaUsers className="text-blue-600 text-xl" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-green-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Bookings</p>
                            <p className="text-2xl font-bold text-gray-800">{stats?.bookings?.total_bookings || 0}</p>
                            <p className="text-xs text-gray-400 mt-1">{stats?.bookings?.confirmed || 0} confirmed</p>
                        </div>
                        <div className="bg-green-100 rounded-full p-3">
                            <FaBook className="text-green-600 text-xl" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-purple-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Rooms</p>
                            <p className="text-2xl font-bold text-gray-800">{stats?.rooms?.total_rooms || 0}</p>
                            <p className="text-xs text-gray-400 mt-1">{stats?.rooms?.available_rooms || 0} available</p>
                        </div>
                        <div className="bg-purple-100 rounded-full p-3">
                            <FaHotel className="text-purple-600 text-xl" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-yellow-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Revenue</p>
                            <p className="text-2xl font-bold text-yellow-600">${stats?.bookings?.total_revenue || 0}</p>
                        </div>
                        <div className="bg-yellow-100 rounded-full p-3">
                            <FaMoneyBillWave className="text-yellow-600 text-xl" />
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Occupancy & Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-semibold mb-4">Occupancy Rate</h3>
                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-green-500 rounded-full" style={{ width: `${occupancyRate}%` }}></div>
                            </div>
                        </div>
                        <span className="text-2xl font-bold text-green-600">{occupancyRate}%</span>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-semibold mb-4">User Distribution</h3>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span>Regular Users</span>
                            <span className="font-bold">{stats?.users?.regular_users || 0}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Managers</span>
                            <span className="font-bold">{stats?.users?.managers || 0}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Admins</span>
                            <span className="font-bold">{stats?.users?.admins || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button onClick={() => navigate('/admin')} className="group bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white text-left hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <FaUserCog className="text-3xl mb-3" />
                            <h3 className="text-xl font-bold">User Management</h3>
                            <p className="text-blue-100 text-sm mt-1">Manage users and roles</p>
                        </div>
                        <FaArrowRight className="text-2xl group-hover:translate-x-2 transition" />
                    </div>
                </button>
                <button onClick={() => navigate('/admin-bookings')} className="group bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white text-left hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <FaBook className="text-3xl mb-3" />
                            <h3 className="text-xl font-bold">All Bookings</h3>
                            <p className="text-green-100 text-sm mt-1">View all reservations</p>
                        </div>
                        <FaArrowRight className="text-2xl group-hover:translate-x-2 transition" />
                    </div>
                </button>
                <button onClick={() => navigate('/admin')} className="group bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white text-left hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <FaHistory className="text-3xl mb-3" />
                            <h3 className="text-xl font-bold">Activity Logs</h3>
                            <p className="text-purple-100 text-sm mt-1">Monitor system activity</p>
                        </div>
                        <FaArrowRight className="text-2xl group-hover:translate-x-2 transition" />
                    </div>
                </button>
            </div>
            
            {/* Recent Activity Logs */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Recent Activity</h3>
                    <button onClick={() => navigate('/admin')} className="text-blue-600 text-sm hover:underline">View All</button>
                </div>
                <div className="divide-y divide-gray-200">
                    {recentLogs.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No recent activity</div>
                    ) : (
                        recentLogs.map(log => (
                            <div key={log.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50">
                                <div className="bg-gray-100 rounded-full p-2">
                                    <FaHistory className="text-gray-500" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{log.action}</p>
                                    <p className="text-xs text-gray-500">{log.details}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()}</p>
                                    <p className="text-xs text-gray-500">by {log.username || 'System'}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;