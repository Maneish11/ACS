import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import { 
    FaHotel, FaBed, FaBook, FaUsers, FaMoneyBillWave, 
    FaChartLine, FaPlus, FaEdit, FaTrash, FaArrowRight,
    FaCheckCircle, FaTimesCircle, FaClock, FaEye, FaCrown,
    FaWifi, FaCoffee, FaSwimmingPool, FaDumbbell
} from 'react-icons/fa';

const ManagerDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [roomStats, setRoomStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [showAddRoom, setShowAddRoom] = useState(false);
    const [newRoom, setNewRoom] = useState({ 
        room_number: '', 
        room_type: 'standard', 
        price_per_night: '', 
        capacity: 2, 
        description: '' 
    });
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
        fetchManagerData();
    }, []);
    
    const fetchManagerData = async () => {
        setLoading(true);
        try {
            const [statsRes, bookingsRes, roomsRes, roomStatsRes] = await Promise.all([
                axios.get('/admin/statistics').catch(() => ({ data: null })),
                axios.get('/bookings').catch(() => ({ data: [] })),
                axios.get('/rooms').catch(() => ({ data: [] })),
                axios.get('/rooms/stats').catch(() => ({ data: null }))
            ]);
            
            setStats(statsRes.data);
            setRecentBookings((bookingsRes.data || []).slice(0, 5));
            setRooms(roomsRes.data || []);
            setRoomStats(roomStatsRes.data);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const handleAddRoom = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/rooms', newRoom);
            toast.success('Room added successfully');
            setShowAddRoom(false);
            setNewRoom({ room_number: '', room_type: 'standard', price_per_night: '', capacity: 2, description: '' });
            fetchManagerData();
        } catch (error) {
            toast.error('Failed to add room');
        }
    };
    
    const updateBookingStatus = async (bookingId, status) => {
        try {
            await axios.put(`/bookings/${bookingId}/status`, { status });
            toast.success(`Booking ${status}`);
            fetchManagerData();
        } catch (error) {
            toast.error('Failed to update status');
        }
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
    
    const occupancyRate = roomStats?.occupancyRate || 0;
    const availableRooms = roomStats?.available || 0;
    const totalRooms = roomStats?.total || 0;
    const bookedRooms = roomStats?.booked || 0;
    
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-500 mx-auto"></div>
                    <p className="mt-4 text-gray-500 font-medium">Loading manager dashboard...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Luxury Header */}
            <div className="relative bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 shadow-2xl">
                <div className="absolute inset-0 bg-black/30"></div>
                <div className="relative max-w-7xl mx-auto px-6 py-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                                    <FaCrown className="text-white text-2xl" />
                                </div>
                                <h1 className="text-4xl font-bold text-white tracking-tight">Manager Dashboard</h1>
                            </div>
                            <p className="text-emerald-100 mt-1">Welcome back, <span className="text-emerald-300 font-semibold">{user?.username}</span> — monitor and manage hotel operations.</p>
                        </div>
                        <div className="hidden md:block">
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 text-center">
                                <p className="text-emerald-300 text-sm">Today's Date</p>
                                <p className="text-white font-semibold">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="h-1 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400"></div>
            </div>
            
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-emerald-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Rooms</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{totalRooms}</p>
                                <p className="text-xs text-emerald-600 mt-2">{availableRooms} available</p>
                            </div>
                            <div className="bg-emerald-100 rounded-2xl p-4">
                                <FaHotel className="text-emerald-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-blue-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{stats?.bookings?.total_bookings || 0}</p>
                                <p className="text-xs text-blue-600 mt-2">{stats?.bookings?.confirmed || 0} confirmed</p>
                            </div>
                            <div className="bg-blue-100 rounded-2xl p-4">
                                <FaBook className="text-blue-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-purple-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
                                <p className="text-4xl font-bold text-purple-600 mt-2">${stats?.bookings?.total_revenue || 0}</p>
                            </div>
                            <div className="bg-purple-100 rounded-2xl p-4">
                                <FaMoneyBillWave className="text-purple-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-amber-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Guests</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{stats?.users?.total_users || 0}</p>
                            </div>
                            <div className="bg-amber-100 rounded-2xl p-4">
                                <FaUsers className="text-amber-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Occupancy Rate Card */}
                <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 rounded-2xl shadow-xl p-6 mb-8 text-white">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <FaBed className="text-emerald-400 text-2xl" />
                            <h3 className="text-xl font-bold">Current Occupancy Rate</h3>
                        </div>
                        <span className="text-3xl font-bold text-emerald-400">{occupancyRate}%</span>
                    </div>
                    <div className="h-3 bg-emerald-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${occupancyRate}%` }}
                        ></div>
                    </div>
                    <p className="text-emerald-200 text-sm mt-3">
                        {bookedRooms} rooms booked · {availableRooms} rooms available · {totalRooms} total rooms
                    </p>
                </div>
                
                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer" onClick={() => setShowAddRoom(true)}>
                        <FaPlus className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">Add New Room</h3>
                        <p className="text-emerald-100 text-sm mt-1">Expand your hotel offerings</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">
                            Get Started <FaArrowRight />
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer" onClick={() => navigate('/rooms')}>
                        <FaEdit className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">Manage Rooms</h3>
                        <p className="text-blue-100 text-sm mt-1">Edit or remove existing rooms</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">
                            Manage Now <FaArrowRight />
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer" onClick={() => navigate('/my-bookings')}>
                        <FaEye className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">View All Bookings</h3>
                        <p className="text-purple-100 text-sm mt-1">Monitor all reservations</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">
                            View Now <FaArrowRight />
                        </div>
                    </div>
                </div>
                
                {/* Recent Bookings Table */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <FaBook className="text-emerald-500" /> Recent Bookings
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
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
                                {recentBookings.map(booking => (
                                    <tr key={booking.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-800">{booking.username}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">Room {booking.room_number}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_in).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_out).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-emerald-600">${booking.total_price}</td>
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
                                        </td>
                                    </tr>
                                ))}
                                {recentBookings.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                            No recent bookings found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            {/* Add Room Modal */}
            {showAddRoom && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl max-w-md w-full mx-4 p-6 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Add New Room</h3>
                            <button onClick={() => setShowAddRoom(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                        </div>
                        <form onSubmit={handleAddRoom} className="space-y-4">
                            <input type="text" placeholder="Room Number" value={newRoom.room_number} onChange={(e) => setNewRoom({...newRoom, room_number: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                            <select value={newRoom.room_type} onChange={(e) => setNewRoom({...newRoom, room_type: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                                <option value="standard">Standard</option>
                                <option value="deluxe">Deluxe</option>
                                <option value="suite">Suite</option>
                            </select>
                            <input type="number" placeholder="Price per night" value={newRoom.price_per_night} onChange={(e) => setNewRoom({...newRoom, price_per_night: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                            <input type="number" placeholder="Capacity" value={newRoom.capacity} onChange={(e) => setNewRoom({...newRoom, capacity: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                            <textarea placeholder="Description" value={newRoom.description} onChange={(e) => setNewRoom({...newRoom, description: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" rows="3"></textarea>
                            <div className="flex gap-3">
                                <button type="submit" className="flex-1 bg-emerald-500 text-white py-2 rounded-xl hover:bg-emerald-600 transition">Add Room</button>
                                <button type="button" onClick={() => setShowAddRoom(false)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl hover:bg-gray-300 transition">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagerDashboard;