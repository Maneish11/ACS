import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHotel, FaBed, FaWifi, FaCoffee, FaCar, FaSwimmingPool, FaDumbbell, FaUtensils } from 'react-icons/fa';

const Home = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <div className="relative h-screen">
                <div className="absolute inset-0">
                    <img 
                        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3"
                        alt="Luxury Hotel"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-50"></div>
                </div>
                <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white px-4">
                    <h1 className="text-5xl md:text-6xl font-bold mb-4">Welcome to Grand Hotel</h1>
                    <p className="text-xl md:text-2xl mb-8">Experience Luxury & Comfort Like Never Before</p>
                    <div className="space-x-4">
                        {!token ? (
                            <>
                                <button
                                    onClick={() => navigate('/login')}
                                    className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
                                >
                                    Login
                                </button>
                                <button
                                    onClick={() => navigate('/register')}
                                    className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white hover:text-gray-900 transition"
                                >
                                    Register
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
                            >
                                Go to Dashboard
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Amenities Section */}
            <div className="py-16 bg-gray-100">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Our Amenities</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div className="text-center">
                            <FaWifi className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Free WiFi</p>
                        </div>
                        <div className="text-center">
                            <FaSwimmingPool className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Swimming Pool</p>
                        </div>
                        <div className="text-center">
                            <FaDumbbell className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Fitness Center</p>
                        </div>
                        <div className="text-center">
                            <FaUtensils className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Restaurant</p>
                        </div>
                        <div className="text-center">
                            <FaCoffee className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Coffee Shop</p>
                        </div>
                        <div className="text-center">
                            <FaCar className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Free Parking</p>
                        </div>
                        <div className="text-center">
                            <FaBed className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">Luxury Beds</p>
                        </div>
                        <div className="text-center">
                            <FaHotel className="text-4xl text-blue-600 mx-auto mb-3" />
                            <p className="font-semibold">24/7 Service</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Room Types Preview */}
            <div className="py-16">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Our Rooms</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                            <img src="https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3" alt="Standard Room" className="w-full h-48 object-cover" />
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2">Standard Room</h3>
                                <p className="text-gray-600 mb-4">Comfortable room with city view, perfect for solo travelers or couples.</p>
                                <p className="text-2xl font-bold text-blue-600">NPR 2,000<span className="text-sm text-gray-500">/night</span></p>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                            <img src="https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3" alt="Deluxe Room" className="w-full h-48 object-cover" />
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2">Deluxe Room</h3>
                                <p className="text-gray-600 mb-4">Spacious room with king bed, perfect for families.</p>
                                <p className="text-2xl font-bold text-blue-600">NPR 4,500<span className="text-sm text-gray-500">/night</span></p>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                            <img src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3" alt="Suite" className="w-full h-48 object-cover" />
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2">Executive Suite</h3>
                                <p className="text-gray-600 mb-4">Luxury suite with separate living area and premium amenities.</p>
                                <p className="text-2xl font-bold text-blue-600">NPR 6,500<span className="text-sm text-gray-500">/night</span></p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p>&copy; 2024 Grand Hotel. All rights reserved.</p>
                    <p className="text-sm text-gray-400 mt-2">123 Luxury Avenue, Beverly Hills, CA 90210</p>
                </div>
            </footer>
        </div>
    );
};

export default Home;