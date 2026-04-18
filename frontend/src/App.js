import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Protected Pages
import Dashboard from './pages/Dashboard';
import MyBookings from './pages/MyBookings';
import AdminPanel from './pages/AdminPanel';
import AdminBookings from './pages/AdminBookings';

// Components
import RoomList from './components/RoomList';
import Navbar from './components/Navbar';
import ForcePasswordChange from './components/ForcePasswordChange';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Check if user is authenticated
    if (!token) {
        return <Navigate to="/" replace />;
    }
    
    // Check if user has required role
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }
    
    return children;
};

// Layout for authenticated pages
const AuthenticatedLayout = ({ children }) => {
    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-gray-100">
                {children}
            </main>
        </>
    );
};

function App() {
    return (
        <Router>
            <ToastContainer 
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
            
            <Routes>
                {/* Public Routes - No authentication required */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/force-change-password" element={<ForcePasswordChange />} />
                
                {/* Protected Routes - Authentication required */}
                <Route 
                    path="/dashboard" 
                    element={
                        <ProtectedRoute>
                            <AuthenticatedLayout>
                                <Dashboard />
                            </AuthenticatedLayout>
                        </ProtectedRoute>
                    } 
                />
                
                <Route 
                    path="/rooms" 
                    element={
                        <ProtectedRoute>
                            <AuthenticatedLayout>
                                <div className="max-w-7xl mx-auto px-4 py-8">
                                    <h1 className="text-3xl font-bold mb-6">Browse Our Rooms</h1>
                                    <RoomList />
                                </div>
                            </AuthenticatedLayout>
                        </ProtectedRoute>
                    } 
                />
                
                <Route 
                    path="/my-bookings" 
                    element={
                        <ProtectedRoute>
                            <AuthenticatedLayout>
                                <MyBookings />
                            </AuthenticatedLayout>
                        </ProtectedRoute>
                    } 
                />
                
                {/* Admin Only Routes */}
                <Route 
                    path="/admin" 
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AuthenticatedLayout>
                                <AdminPanel />
                            </AuthenticatedLayout>
                        </ProtectedRoute>
                    } 
                />
                
                <Route 
                    path="/admin-bookings" 
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AuthenticatedLayout>
                                <AdminBookings />
                            </AuthenticatedLayout>
                        </ProtectedRoute>
                    } 
                />
                
                {/* Password Change Route - Public (accessed from expiry) */}
                <Route 
                    path="/force-change-password" 
                    element={<ForcePasswordChange />} 
                />
                
                {/* Catch all - 404 Page */}
                <Route 
                    path="*" 
                    element={
                        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                            <div className="text-center">
                                <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
                                <p className="text-xl text-gray-600 mb-6">Page not found</p>
                                <button 
                                    onClick={() => window.location.href = '/'}
                                    className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
                                >
                                    Go Home
                                </button>
                            </div>
                        </div>
                    } 
                />
            </Routes>
        </Router>
    );
}

export default App;