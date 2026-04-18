import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import RoomBooking from './RoomBooking';
import { FaEdit, FaTrash} from 'react-icons/fa';

const RoomList = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [deletingRoom, setDeletingRoom] = useState(null);
    const [filters, setFilters] = useState({
        room_type: '',
        min_price: '',
        max_price: '',
        capacity: ''
    });
    
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const canBook = user.role === 'user';
    const canManage = user.role === 'manager' || user.role === 'admin';
    
    const roomImages = {
        standard: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3',
        deluxe: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3',
        suite: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3'
    };
    
    const fetchRooms = useCallback(async () => {
        setLoading(true);
        try {
            let url = '/rooms';
            const params = new URLSearchParams();
            
            if (filters.room_type) params.append('type', filters.room_type);
            if (filters.min_price) params.append('min_price', filters.min_price);
            if (filters.max_price) params.append('max_price', filters.max_price);
            if (filters.capacity) params.append('capacity', filters.capacity);
            
            if (params.toString()) {
                url += `?${params.toString()}`;
            }
            
            const response = await axios.get(url);
            setRooms(response.data);
        } catch (error) {
            toast.error('Failed to fetch rooms');
        } finally {
            setLoading(false);
        }
    }, [filters]);
    
    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);
    
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };
    
    const clearFilters = () => {
        setFilters({
            room_type: '',
            min_price: '',
            max_price: '',
            capacity: ''
        });
    };
    
    const handleEditRoom = (room) => {
        setEditingRoom({ ...room });
        setShowEditModal(true);
    };
    
    const handleDeleteRoom = (room) => {
        setDeletingRoom(room);
        setShowDeleteModal(true);
    };
    
    const confirmDeleteRoom = async () => {
        try {
            await axios.delete(`/rooms/${deletingRoom.id}`);
            toast.success(`Room ${deletingRoom.room_number} deleted successfully`);
            setShowDeleteModal(false);
            setDeletingRoom(null);
            fetchRooms();
        } catch (error) {
            toast.error('Failed to delete room');
        }
    };
    
    const confirmEditRoom = async () => {
        try {
            await axios.put(`/rooms/${editingRoom.id}`, {
                room_number: editingRoom.room_number,
                room_type: editingRoom.room_type,
                price_per_night: editingRoom.price_per_night,
                capacity: editingRoom.capacity,
                description: editingRoom.description
            });
            toast.success(`Room ${editingRoom.room_number} updated successfully`);
            setShowEditModal(false);
            setEditingRoom(null);
            fetchRooms();
        } catch (error) {
            toast.error('Failed to update room');
        }
    };
    
    const formatPrice = (price) => {
        return new Intl.NumberFormat('ne-NP', {
            style: 'currency',
            currency: 'NPR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };
    
    const getRoomTypeBadge = (type) => {
        const colors = {
            standard: 'bg-gray-100 text-gray-800',
            deluxe: 'bg-blue-100 text-blue-800',
            suite: 'bg-purple-100 text-purple-800'
        };
        return colors[type] || 'bg-gray-100';
    };
    
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-500">Loading rooms...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            {/* Filters Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Filter Rooms</h3>
                    <button onClick={clearFilters} className="text-sm text-blue-500 hover:text-blue-600">Clear All</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <select name="room_type" value={filters.room_type} onChange={handleFilterChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">All Types</option>
                        <option value="standard">Standard</option>
                        <option value="deluxe">Deluxe</option>
                        <option value="suite">Suite</option>
                    </select>
                    
                    <input type="number" name="min_price" placeholder="Min Price (NPR)" value={filters.min_price} onChange={handleFilterChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    
                    <input type="number" name="max_price" placeholder="Max Price (NPR)" value={filters.max_price} onChange={handleFilterChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    
                    <input type="number" name="capacity" placeholder="Capacity" value={filters.capacity} onChange={handleFilterChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
            </div>
            
            {/* Room Grid */}
            {rooms.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <p className="text-gray-500 text-lg">No rooms found matching your criteria.</p>
                    <button onClick={clearFilters} className="mt-4 text-blue-500 hover:underline">Clear Filters</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rooms.map(room => {
                        const isAvailable = room.is_available !== undefined ? room.is_available : true;
                        return (
                            <div key={room.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                                <div className="relative h-48">
                                    <img src={roomImages[room.room_type]} alt={room.room_type} className="w-full h-full object-cover" />
                                    <div className="absolute top-2 right-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoomTypeBadge(room.room_type)}`}>
                                            {room.room_type.toUpperCase()}
                                        </span>
                                    </div>
                                    {!isAvailable && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold">BOOKED</span>
                                        </div>
                                    )}
                                    {/* Edit and Delete buttons for Manager/Admin */}
                                    {canManage && (
                                        <div className="absolute bottom-2 right-2 flex gap-2">
                                            <button
                                                onClick={() => handleEditRoom(room)}
                                                className="bg-yellow-500 text-white p-2 rounded-full hover:bg-yellow-600 transition"
                                                title="Edit Room"
                                            >
                                                <FaEdit size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteRoom(room)}
                                                className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                                                title="Delete Room"
                                            >
                                                <FaTrash size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="text-xl font-bold text-gray-800">Room {room.room_number}</h3>
                                        <p className="text-2xl font-bold text-blue-600">{formatPrice(room.price_per_night)}<span className="text-sm text-gray-500">/night</span></p>
                                    </div>
                                    
                                    <p className="text-gray-600 mb-2">Capacity: {room.capacity} {room.capacity === 1 ? 'person' : 'persons'}</p>
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{room.description}</p>
                                    
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="flex items-center gap-1 text-sm text-gray-500"><span>✓</span> Free WiFi</div>
                                        <div className="flex items-center gap-1 text-sm text-gray-500"><span>✓</span> AC</div>
                                        <div className="flex items-center gap-1 text-sm text-gray-500"><span>✓</span> TV</div>
                                    </div>
                                    
                                    <button
                                        onClick={() => setSelectedRoom(room.id)}
                                        disabled={!isAvailable || !canBook}
                                        className={`w-full py-3 rounded-lg transition font-semibold ${
                                            isAvailable && canBook
                                                ? 'bg-blue-500 text-white hover:bg-blue-600 transform hover:scale-105' 
                                                : !canBook
                                                    ? 'bg-gray-400 text-white cursor-not-allowed'
                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                    >
                                        {!canBook 
                                            ? '👑 Staff Access Only' 
                                            : (isAvailable ? '📅 Book Now' : '🔴 Fully Booked')}
                                    </button>
                                    
                                    {!canBook && (
                                        <p className="text-xs text-gray-400 text-center mt-2">
                                            Managers and Admins can view, edit and delete rooms
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            
            {/* Booking Modal */}
            {selectedRoom && canBook && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl max-w-md w-full mx-4">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold">Book Room</h3>
                                <button onClick={() => setSelectedRoom(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                            </div>
                            <RoomBooking roomId={selectedRoom} onBookingSuccess={() => { setSelectedRoom(null); fetchRooms(); toast.success('Booking created successfully!'); }} />
                        </div>
                    </div>
                </div>
            )}
            
            {/* Edit Room Modal */}
            {showEditModal && editingRoom && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl max-w-md w-full mx-4 p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Edit Room {editingRoom.room_number}</h3>
                            <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Room Number</label>
                                <input
                                    type="text"
                                    value={editingRoom.room_number}
                                    onChange={(e) => setEditingRoom({...editingRoom, room_number: e.target.value})}
                                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Room Type</label>
                                <select
                                    value={editingRoom.room_type}
                                    onChange={(e) => setEditingRoom({...editingRoom, room_type: e.target.value})}
                                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="standard">Standard</option>
                                    <option value="deluxe">Deluxe</option>
                                    <option value="suite">Suite</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Price per night (NPR)</label>
                                <input
                                    type="number"
                                    value={editingRoom.price_per_night}
                                    onChange={(e) => setEditingRoom({...editingRoom, price_per_night: e.target.value})}
                                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Capacity</label>
                                <input
                                    type="number"
                                    value={editingRoom.capacity}
                                    onChange={(e) => setEditingRoom({...editingRoom, capacity: e.target.value})}
                                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <textarea
                                    value={editingRoom.description}
                                    onChange={(e) => setEditingRoom({...editingRoom, description: e.target.value})}
                                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows="3"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button onClick={confirmEditRoom} className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition">Save Changes</button>
                                <button onClick={() => setShowEditModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition">Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Delete Room Modal */}
            {showDeleteModal && deletingRoom && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl max-w-md w-full mx-4 p-6">
                        <h3 className="text-xl font-bold mb-4">Delete Room</h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete Room {deletingRoom.room_number}? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={confirmDeleteRoom} className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition">Delete</button>
                            <button onClick={() => setShowDeleteModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomList;