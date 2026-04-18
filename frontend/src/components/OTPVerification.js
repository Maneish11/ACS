import React, { useState } from 'react';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';

const OTPVerification = ({ userId, type, onVerified }) => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const response = await axios.post('/auth/verify-otp', {
                userId,
                otp,
                type
            });
            
            if (type === 'login') {
                onVerified(response.data.token, response.data.user);
            } else if (type === 'password_reset') {
                // Pass the OTP back to the parent component
                onVerified(otp);
            } else {
                onVerified();
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };
    
    const handleResend = async () => {
        setResending(true);
        
        try {
            await axios.post('/auth/resend-otp', {
                userId,
                type
            });
            toast.success('✅ OTP resent successfully');
        } catch (error) {
            toast.error('❌ Failed to resend OTP');
        } finally {
            setResending(false);
        }
    };
    
    return (
        <div className="space-y-4">
            <p className="text-gray-600 text-center">
                Please enter the 6-digit OTP sent to your email
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
                    autoFocus
                />
                
                <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-semibold disabled:opacity-50"
                >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
            </form>
            
            <div className="text-center">
                <button
                    onClick={handleResend}
                    disabled={resending}
                    className="text-blue-500 hover:underline text-sm disabled:opacity-50"
                >
                    {resending ? 'Sending...' : 'Resend OTP'}
                </button>
            </div>
        </div>
    );
};

export default OTPVerification;