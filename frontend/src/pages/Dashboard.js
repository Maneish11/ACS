import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import { 
    FaCalendarCheck, FaBed, FaChartLine, FaUsers, FaMoneyBillWave, 
    FaHotel, FaBook, FaStar, FaWifi, FaCoffee, FaSwimmingPool, 
    FaDumbbell, FaUtensils, FaParking, FaArrowRight, FaCrown,
    FaCheckCircle, FaTimesCircle, FaClock, FaEye, FaPlus, FaEdit
} from 'react-icons/fa';

// Helper function to format NPR currency
const formatNPR = (price) => {
    return new Intl.NumberFormat('ne-NP', {
        style: 'currency',
        currency: 'NPR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(price);
};

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [recentBookings, setRecentBookings] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [roomStats, setRoomStats] = useState(null);
    const [showAddRoom, setShowAddRoom] = useState(false);
    const [adminTab, setAdminTab] = useState('dashboard');
    const [newRoom, setNewRoom] = useState({ 
        room_number: '', 
        room_type: 'standard', 
        price_per_night: '', 
        capacity: 2, 
        description: '' 
    });
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token || !userData) {
            navigate('/login');
            return;
        }
        
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        fetchDashboardData(parsedUser.role);
        fetchRoomStats();
        
        setLoading(false);
    }, [navigate]);
    
    const fetchDashboardData = async (role) => {
        try {
            if (role === 'admin' || role === 'manager') {
                const statsResponse = await axios.get('/admin/statistics');
                setStats(statsResponse.data);
                
                if (role === 'admin') {
                    const usersResponse = await axios.get('/admin/users');
                    setAllUsers(usersResponse.data);
                    
                    const logsResponse = await axios.get('/admin/logs');
                    setLogs(logsResponse.data.logs || []);
                }
            }
            
            const bookingsResponse = await axios.get('/bookings/my-bookings');
            setBookings(bookingsResponse.data);
            setRecentBookings(bookingsResponse.data.slice(0, 5));
            
            if (role === 'manager' || role === 'admin') {
                try {
                    const allBookingsResponse = await axios.get('/bookings');
                    setAllBookings(allBookingsResponse.data);
                } catch (err) {
                    console.error('Failed to fetch all bookings:', err);
                }
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        }
    };
    
    const fetchRoomStats = async () => {
        try {
            const response = await axios.get('/rooms/stats');
            setRoomStats(response.data);
        } catch (error) {
            console.error('Failed to fetch room stats:', error);
        }
    };
    
    const handleAddRoom = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/rooms', newRoom);
            toast.success('Room added successfully');
            setShowAddRoom(false);
            setNewRoom({ room_number: '', room_type: 'standard', price_per_night: '', capacity: 2, description: '' });
            fetchRoomStats();
        } catch (error) {
            toast.error('Failed to add room');
        }
    };
    
    const updateBookingStatus = async (bookingId, status) => {
        try {
            await axios.put(`/bookings/${bookingId}/status`, { status });
            toast.success(`Booking ${status}`);
            fetchDashboardData(user?.role);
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
    
    if (!user) {
        return null;
    }
    
    // ==================== USER DASHBOARD ====================
    const renderUserDashboard = () => {
        const totalSpent = bookings.reduce((sum, b) => sum + (b.total_price || 0), 0);
        const activeBookings = bookings.filter(b => b.status === 'confirmed').length;
        
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="relative h-80 rounded-b-3xl overflow-hidden shadow-2xl">
                    <img 
                        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3"
                        alt="Luxury Hotel"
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-blue-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                                    <p className="text-4xl font-bold text-gray-800 mt-2">{bookings.length}</p>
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
                                    <p className="text-4xl font-bold text-emerald-600 mt-2">{activeBookings}</p>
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
                                    <p className="text-4xl font-bold text-amber-600 mt-2">{formatNPR(totalSpent)}</p>
                                </div>
                                <div className="bg-amber-100 rounded-2xl p-4">
                                    <FaMoneyBillWave className="text-amber-600 text-3xl" />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div onClick={() => navigate('/rooms')} className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                            <FaHotel className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">Book a Room</h3>
                            <p className="text-blue-100 text-sm mt-1">Check availability and make a reservation</p>
                            <div className="mt-4 flex items-center gap-2 text-sm">Browse Rooms <FaArrowRight /></div>
                        </div>
                        
                        <div onClick={() => navigate('/my-bookings')} className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                            <FaBook className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">My Bookings</h3>
                            <p className="text-emerald-100 text-sm mt-1">View and manage your reservations</p>
                            <div className="mt-4 flex items-center gap-2 text-sm">View Bookings <FaArrowRight /></div>
                        </div>
                    </div>
                    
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
                                            {getStatusBadge(booking.status)}
                                            <p className="text-sm font-bold text-blue-600 mt-1">{formatNPR(booking.total_price)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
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
    
    // ==================== MANAGER DASHBOARD ====================
    const renderManagerDashboard = () => {
        const occupancyRate = roomStats?.occupancyRate || 0;
        const availableRooms = roomStats?.available || 0;
        const totalRooms = roomStats?.total || 0;
        const bookedRooms = roomStats?.booked || 0;
        
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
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
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
                                    <p className="text-4xl font-bold text-gray-800 mt-2">{allBookings.length || stats?.bookings?.total_bookings || 0}</p>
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
                                    <p className="text-4xl font-bold text-purple-600 mt-2">{formatNPR(stats?.bookings?.total_revenue || 0)}</p>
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
                    
                    <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 rounded-2xl shadow-xl p-6 mb-8 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <FaBed className="text-emerald-400 text-2xl" />
                                <h3 className="text-xl font-bold">Current Occupancy Rate</h3>
                            </div>
                            <span className="text-3xl font-bold text-emerald-400">{occupancyRate}%</span>
                        </div>
                        <div className="h-3 bg-emerald-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${occupancyRate}%` }}></div>
                        </div>
                        <p className="text-emerald-200 text-sm mt-3">{bookedRooms} rooms booked · {availableRooms} rooms available · {totalRooms} total rooms</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div onClick={() => setShowAddRoom(true)} className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                            <FaPlus className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">Add New Room</h3>
                            <p className="text-emerald-100 text-sm mt-1">Expand your hotel offerings</p>
                            <div className="mt-4 flex items-center gap-2 text-sm">Get Started <FaArrowRight /></div>
                        </div>
                        
                        <div onClick={() => navigate('/rooms')} className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                            <FaEdit className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">Manage Rooms</h3>
                            <p className="text-blue-100 text-sm mt-1">Edit or remove existing rooms</p>
                            <div className="mt-4 flex items-center gap-2 text-sm">Manage Now <FaArrowRight /></div>
                        </div>
                        
                        <div onClick={() => navigate('/my-bookings')} className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                            <FaEye className="text-4xl mb-3" />
                            <h3 className="text-xl font-bold">View All Bookings</h3>
                            <p className="text-purple-100 text-sm mt-1">Monitor all reservations</p>
                            <div className="mt-4 flex items-center gap-2 text-sm">View Now <FaArrowRight /></div>
                        </div>
                    </div>
                    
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
                                    {allBookings.slice(0, 5).map(booking => (
                                        <tr key={booking.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-800">{booking.username}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">Room {booking.room_number}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_in).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_out).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-sm font-bold text-emerald-600">{formatNPR(booking.total_price)}</td>
                                            <td className="px-6 py-4">{getStatusBadge(booking.status)}</td>
                                            <td className="px-6 py-4">
                                                {booking.status === 'pending' && (
                                                    <div className="flex gap-2">
                                                        <button onClick={() => updateBookingStatus(booking.id, 'confirmed')} className="text-emerald-600 hover:text-emerald-800" title="Confirm">
                                                            <FaCheckCircle />
                                                        </button>
                                                        <button onClick={() => updateBookingStatus(booking.id, 'cancelled')} className="text-rose-600 hover:text-rose-800" title="Cancel">
                                                            <FaTimesCircle />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {allBookings.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-12 text-center text-gray-500">No bookings found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                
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
    
    // ==================== ADMIN DASHBOARD ====================
    const renderAdminDashboard = () => {
        const occupancyRate = roomStats?.occupancyRate || 0;
        
        // User Management with full functionality
        const renderUserManagement = () => {
            const updateUserRole = async (userId, role) => {
                try {
                    await axios.put(`/admin/users/${userId}/role`, { role });
                    toast.success('✅ User role updated');
                    const usersResponse = await axios.get('/admin/users');
                    setAllUsers(usersResponse.data);
                } catch (error) {
                    toast.error('❌ Failed to update role');
                }
            };
            
            const updateUserStatus = async (userId, isActive) => {
                try {
                    await axios.put(`/admin/users/${userId}/status`, { is_active: isActive });
                    toast.success(`✅ User ${isActive ? 'activated' : 'deactivated'}`);
                    const usersResponse = await axios.get('/admin/users');
                    setAllUsers(usersResponse.data);
                } catch (error) {
                    toast.error('❌ Failed to update status');
                }
            };
            
            return (
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <FaUsers className="text-blue-500" /> User Management
                        </h3>
                        <p className="text-sm text-gray-500">Total: {stats?.users?.total_users || 0} users</p>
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
                                {allUsers.map(u => {
                                    const isCurrentUser = user?.id === u.id;
                                    return (
                                        <tr key={u.id} className={isCurrentUser ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                                            <td className="px-6 py-4 text-sm text-gray-500">{u.id}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                                                {u.username}
                                                {isCurrentUser && (
                                                    <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">You</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={u.role}
                                                    onChange={(e) => updateUserRole(u.id, e.target.value)}
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold border-0 focus:ring-2 focus:ring-purple-500 ${
                                                        u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                                        u.role === 'manager' ? 'bg-emerald-100 text-emerald-700' :
                                                        'bg-blue-100 text-blue-700'
                                                    }`}
                                                    disabled={isCurrentUser && u.role === 'admin'}
                                                >
                                                    <option value="user">User</option>
                                                    <option value="manager">Manager</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                    {u.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    u.verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                    {u.verified ? 'Verified' : 'Pending'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => updateUserStatus(u.id, !u.is_active)}
                                                    className={`text-sm px-3 py-1 rounded-lg transition ${
                                                        u.is_active 
                                                            ? 'text-red-600 hover:bg-red-50' 
                                                            : 'text-green-600 hover:bg-green-50'
                                                    }`}
                                                    disabled={isCurrentUser && u.is_active}
                                                >
                                                    {u.is_active ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        };
        
        const renderAllBookingsTable = () => (
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <FaBook className="text-emerald-500" /> All Bookings
                    </h3>
                    <p className="text-sm text-gray-500">Total: {allBookings.length} bookings</p>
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
                            {allBookings.map(booking => (
                                <tr key={booking.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">{booking.username}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">Room {booking.room_number}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_in).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(booking.check_out).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-emerald-600">{formatNPR(booking.total_price)}</td>
                                    <td className="px-6 py-4">{getStatusBadge(booking.status)}</td>
                                    <td className="px-6 py-4">
                                        {booking.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => updateBookingStatus(booking.id, 'confirmed')} className="text-emerald-600 hover:text-emerald-800" title="Confirm">
                                                    <FaCheckCircle />
                                                </button>
                                                <button onClick={() => updateBookingStatus(booking.id, 'cancelled')} className="text-rose-600 hover:text-rose-800" title="Cancel">
                                                    <FaTimesCircle />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {allBookings.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">No bookings found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
        
        const renderActivityLogs = () => (
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <FaChartLine className="text-amber-500" /> Activity Logs
                    </h3>
                </div>
                <div className="divide-y divide-gray-100">
                    {logs.map(log => (
                        <div key={log.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition">
                            <div className="bg-amber-100 rounded-full p-2">
                                <FaChartLine className="text-amber-600" />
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
                        <div className="px-6 py-12 text-center text-gray-500">No activity logs found</div>
                    )}
                </div>
            </div>
        );
        
        const renderMainDashboard = () => (
            <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-blue-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Users</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{stats?.users?.total_users || 0}</p>
                                <p className="text-xs text-blue-600 mt-2">+{stats?.users?.regular_users || 0} regular</p>
                            </div>
                            <div className="bg-blue-100 rounded-2xl p-4">
                                <FaUsers className="text-blue-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-emerald-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{allBookings.length || stats?.bookings?.total_bookings || 0}</p>
                                <p className="text-xs text-emerald-600 mt-2">{stats?.bookings?.confirmed || 0} confirmed</p>
                            </div>
                            <div className="bg-emerald-100 rounded-2xl p-4">
                                <FaBook className="text-emerald-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-purple-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Rooms</p>
                                <p className="text-4xl font-bold text-gray-800 mt-2">{roomStats?.total || stats?.rooms?.total_rooms || 0}</p>
                                <p className="text-xs text-purple-600 mt-2">{roomStats?.available || stats?.rooms?.available_rooms || 0} available</p>
                            </div>
                            <div className="bg-purple-100 rounded-2xl p-4">
                                <FaHotel className="text-purple-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-amber-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
                                <p className="text-4xl font-bold text-amber-600 mt-2">{formatNPR(stats?.bookings?.total_revenue || 0)}</p>
                            </div>
                            <div className="bg-amber-100 rounded-2xl p-4">
                                <FaMoneyBillWave className="text-amber-600 text-3xl" />
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-gradient-to-r from-purple-800 to-pink-800 rounded-2xl shadow-xl p-6 mb-8 text-white">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <FaBed className="text-amber-400 text-2xl" />
                            <h3 className="text-xl font-bold">Current Occupancy Rate</h3>
                        </div>
                        <span className="text-3xl font-bold text-amber-400">{occupancyRate}%</span>
                    </div>
                    <div className="h-3 bg-purple-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500" style={{ width: `${occupancyRate}%` }}></div>
                    </div>
                    <p className="text-purple-200 text-sm mt-3">{roomStats?.booked || 0} rooms booked · {roomStats?.available || 0} rooms available · {roomStats?.total || 0} total rooms</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div onClick={() => setShowAddRoom(true)} className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                        <FaPlus className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">Add New Room</h3>
                        <p className="text-emerald-100 text-sm mt-1">Expand your hotel offerings</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">Add Room <FaArrowRight /></div>
                    </div>
                    
                    <div onClick={() => setAdminTab('users')} className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                        <FaUsers className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">User Management</h3>
                        <p className="text-blue-100 text-sm mt-1">Manage users and roles</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">Manage Users <FaArrowRight /></div>
                    </div>
                    
                    <div onClick={() => setAdminTab('bookings')} className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                        <FaBook className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">All Bookings</h3>
                        <p className="text-purple-100 text-sm mt-1">View and manage all reservations</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">View Bookings <FaArrowRight /></div>
                    </div>
                    
                    <div onClick={() => setAdminTab('logs')} className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                        <FaChartLine className="text-4xl mb-3" />
                        <h3 className="text-xl font-bold">Activity Logs</h3>
                        <p className="text-amber-100 text-sm mt-1">Monitor system activity</p>
                        <div className="mt-4 flex items-center gap-2 text-sm">View Logs <FaArrowRight /></div>
                    </div>
                </div>
                
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <FaChartLine className="text-amber-500" /> System Overview
                        </h3>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                                <span className="text-sm text-gray-600">Total Rooms</span>
                                <span className="font-bold text-xl text-gray-800">{roomStats?.total || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                                <span className="text-sm text-gray-600">Available Rooms</span>
                                <span className="font-bold text-xl text-emerald-600">{roomStats?.available || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                                <span className="text-sm text-gray-600">Booked Rooms</span>
                                <span className="font-bold text-xl text-blue-600">{roomStats?.booked || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                                <span className="text-sm text-gray-600">Occupancy Rate</span>
                                <span className="font-bold text-xl text-purple-600">{occupancyRate}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
        
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="relative bg-gradient-to-r from-purple-900 via-purple-800 to-pink-900 shadow-2xl">
                    <div className="absolute inset-0 bg-black/30"></div>
                    <div className="relative max-w-7xl mx-auto px-6 py-10">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-12 h-12 bg-amber-400 rounded-full flex items-center justify-center shadow-lg">
                                        <FaCrown className="text-gray-900 text-2xl" />
                                    </div>
                                    <h1 className="text-4xl font-bold text-white tracking-tight">Admin Dashboard</h1>
                                </div>
                                <p className="text-purple-100 mt-1">Welcome back, <span className="text-amber-300 font-semibold">{user?.username}</span> — full system control at your fingertips.</p>
                            </div>
                            <div className="hidden md:block">
                                <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 text-center">
                                    <p className="text-amber-300 text-sm">Today's Date</p>
                                    <p className="text-white font-semibold">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400"></div>
                </div>
                
                <div className="max-w-7xl mx-auto px-6 py-8">
                    {adminTab !== 'dashboard' && (
                        <div className="mb-6">
                            <button 
                                onClick={() => setAdminTab('dashboard')}
                                className="flex items-center gap-2 text-purple-600 hover:text-purple-700 mb-4"
                            >
                                <FaArrowRight className="transform rotate-180" /> Back to Dashboard
                            </button>
                            <div className="border-b border-gray-200">
                                <div className="flex gap-4">
                                    <button onClick={() => setAdminTab('users')} className={`pb-3 px-2 font-medium text-sm transition ${adminTab === 'users' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}>👥 Users</button>
                                    <button onClick={() => setAdminTab('bookings')} className={`pb-3 px-2 font-medium text-sm transition ${adminTab === 'bookings' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}>📅 Bookings</button>
                                    <button onClick={() => setAdminTab('logs')} className={`pb-3 px-2 font-medium text-sm transition ${adminTab === 'logs' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}>📋 Logs</button>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {adminTab === 'dashboard' && renderMainDashboard()}
                    {adminTab === 'users' && renderUserManagement()}
                    {adminTab === 'bookings' && renderAllBookingsTable()}
                    {adminTab === 'logs' && renderActivityLogs()}
                </div>
                
                {showAddRoom && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-2xl max-w-md w-full mx-4 p-6 shadow-2xl">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-gray-800">Add New Room</h3>
                                <button onClick={() => setShowAddRoom(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                            </div>
                            <form onSubmit={handleAddRoom} className="space-y-4">
                                <input type="text" placeholder="Room Number (e.g., 401)" value={newRoom.room_number} onChange={(e) => setNewRoom({...newRoom, room_number: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" required />
                                <select value={newRoom.room_type} onChange={(e) => setNewRoom({...newRoom, room_type: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500">
                                    <option value="standard">Standard</option>
                                    <option value="deluxe">Deluxe</option>
                                    <option value="suite">Suite</option>
                                </select>
                                <input type="number" placeholder="Price per night" value={newRoom.price_per_night} onChange={(e) => setNewRoom({...newRoom, price_per_night: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" required />
                                <input type="number" placeholder="Capacity (persons)" value={newRoom.capacity} onChange={(e) => setNewRoom({...newRoom, capacity: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" required />
                                <textarea placeholder="Description" value={newRoom.description} onChange={(e) => setNewRoom({...newRoom, description: e.target.value})} className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" rows="3"></textarea>
                                <div className="flex gap-3">
                                    <button type="submit" className="flex-1 bg-purple-500 text-white py-2 rounded-xl hover:bg-purple-600 transition">Add Room</button>
                                    <button type="button" onClick={() => setShowAddRoom(false)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl hover:bg-gray-300 transition">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };
    
    return (
        <>
            {user.role === 'user' && renderUserDashboard()}
            {user.role === 'manager' && renderManagerDashboard()}
            {user.role === 'admin' && renderAdminDashboard()}
        </>
    );
};

export default Dashboard;