import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';

const MyBookings = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token) {
            navigate('/login');
            return;
        }
        
        setUser(JSON.parse(userData));
        fetchBookings();
    }, [navigate]);
    
    const fetchBookings = async () => {
        try {
            const response = await axios.get('/bookings/my-bookings');
            setBookings(response.data);
        } catch (error) {
            toast.error('Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };
    
    const cancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;
        
        try {
            await axios.delete(`/bookings/${bookingId}`);
            toast.success('✅ Booking cancelled successfully');
            fetchBookings();
        } catch (error) {
            toast.error('❌ Failed to cancel booking');
        }
    };
    
    const getStatusBadge = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-800',
            confirmed: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800',
            completed: 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100';
    };
    
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-xl">Loading bookings...</div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                    <h1 className="text-xl font-bold">My Bookings</h1>
                    <div className="text-sm text-gray-600">
                        Welcome, <span className="font-semibold">{user?.username}</span>
                    </div>
                </div>
            </nav>
            
            <div className="max-w-7xl mx-auto px-4 py-8">
                {bookings.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-8 text-center">
                        <p className="text-gray-600">You have no bookings yet.</p>
                        <button 
                            onClick={() => navigate('/rooms')}
                            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                        >
                            Browse Rooms
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map(booking => (
                            <div key={booking.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                                <div className="flex justify-between items-start flex-wrap gap-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-blue-600">Room {booking.room_number}</h3>
                                        <p className="text-gray-600 mt-1">Type: {booking.room_type}</p>
                                        <p className="text-gray-600">
                                            📅 Check-in: {new Date(booking.check_in).toLocaleDateString()}
                                        </p>
                                        <p className="text-gray-600">
                                            📅 Check-out: {new Date(booking.check_out).toLocaleDateString()}
                                        </p>
                                        <p className="text-gray-600">
                                            👥 Capacity: {booking.capacity || 'N/A'} persons
                                        </p>
                                        <p className="text-lg font-bold text-green-600 mt-2">
                                            Total: ${booking.total_price}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadge(booking.status)}`}>
                                            {booking.status.toUpperCase()}
                                        </span>
                                        {booking.status === 'pending' && (
                                            <button
                                                onClick={() => cancelBooking(booking.id)}
                                                className="block mt-2 text-red-500 hover:text-red-700 text-sm font-medium"
                                            >
                                                Cancel Booking
                                            </button>
                                        )}
                                        {booking.status === 'confirmed' && (
                                            <p className="text-xs text-gray-500 mt-2">
                                                ✅ Booking confirmed
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookings;