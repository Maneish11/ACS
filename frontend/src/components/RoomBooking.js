import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';

const RoomBooking = ({ roomId, onBookingSuccess }) => {
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [loading, setLoading] = useState(false);
    const [room, setRoom] = useState(null);
    
    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const response = await axios.get(`/rooms/${roomId}`);
                setRoom(response.data);
            } catch (error) {
                console.error('Failed to fetch room:', error);
            }
        };
        
        if (roomId) {
            fetchRoom();
        }
    }, [roomId]);
    
    const calculateNights = () => {
        if (checkIn && checkOut) {
            const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
            return nights;
        }
        return 0;
    };
    
    const calculateTotal = () => {
        if (room && checkIn && checkOut) {
            const nights = calculateNights();
            return room.price_per_night * nights;
        }
        return 0;
    };
    
    const formatPrice = (price) => {
        return new Intl.NumberFormat('ne-NP', {
            style: 'currency',
            currency: 'NPR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!checkIn || !checkOut) {
            toast.error('Please select check-in and check-out dates');
            return;
        }
        
        const today = new Date().toISOString().split('T')[0];
        if (checkIn < today) {
            toast.error('Check-in date cannot be in the past');
            return;
        }
        
        if (checkOut <= checkIn) {
            toast.error('Check-out date must be after check-in date');
            return;
        }
        
        setLoading(true);
        
        try {
            await axios.post('/bookings', {
                room_id: roomId,
                check_in: checkIn,
                check_out: checkOut
            });
            
            toast.success('Booking created successfully!');
            onBookingSuccess && onBookingSuccess();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to create booking');
        } finally {
            setLoading(false);
        }
    };
    
    if (!room) {
        return <div>Loading...</div>;
    }
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4">Book Room {room.room_number}</h3>
            
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-600">Room Type: <span className="font-semibold capitalize">{room.room_type}</span></p>
                <p className="text-gray-600">Price: <span className="font-semibold text-blue-600">{formatPrice(room.price_per_night)}</span>/night</p>
                <p className="text-gray-600">Capacity: {room.capacity} persons</p>
                <p className="text-gray-500 text-sm mt-2">{room.description}</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Check-in Date</label>
                    <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium mb-1">Check-out Date</label>
                    <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        min={checkIn || new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>
                
                {checkIn && checkOut && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">
                            {calculateNights()} night(s) × {formatPrice(room.price_per_night)} = 
                            <strong className="text-xl text-blue-600 ml-2">
                                {formatPrice(calculateTotal())}
                            </strong>
                        </p>
                    </div>
                )}
                
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-semibold disabled:opacity-50"
                >
                    {loading ? 'Booking...' : 'Confirm Booking'}
                </button>
            </form>
        </div>
    );
};

export default RoomBooking;