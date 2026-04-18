import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import CAPTCHA from '../components/CAPTCHA';
import OTPVerification from '../components/OTPVerification';
import PasswordStrength from '../components/PasswordStrength';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState('email'); // email, otp, reset
    const [email, setEmail] = useState('');
    const [userId, setUserId] = useState(null);
    const [verifiedOtp, setVerifiedOtp] = useState(null);
    const [captchaVerified, setCaptchaVerified] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const handleEmailChange = (e) => {
        setEmail(e.target.value);
        if (errors.email) {
            setErrors({});
        }
    };
    
    const validateEmail = () => {
        const newErrors = {};
        
        if (!email) {
            newErrors.email = '❌ Email is required';
        } else if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            newErrors.email = '❌ Invalid email format';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    
    const handleSendOTP = async (e) => {
        e.preventDefault();
        
        if (!validateEmail()) return;
        if (!captchaVerified) {
            toast.error('❌ Please verify CAPTCHA first');
            return;
        }
        
        setLoading(true);
        
        try {
            const response = await axios.post('/auth/forgot-password', {
                email: email
            });
            
            setUserId(response.data.userId);
            setStep('otp');
            toast.success('✅ OTP sent to your email!');
        } catch (error) {
            console.error('Forgot password error:', error);
            if (error.response?.status === 404) {
                toast.error('❌ Email not found. Please check your email address.');
            } else {
                toast.error(error.response?.data?.error || '❌ Failed to send OTP');
            }
        } finally {
            setLoading(false);
        }
    };
    
    const handleOTPVerified = (otpCode) => {
        setVerifiedOtp(otpCode);
        setStep('reset');
        toast.success('✅ OTP verified! Please enter your new password.');
    };
    
    const validatePasswords = () => {
        const newErrors = {};
        
        if (!newPassword) {
            newErrors.newPassword = '❌ New password is required';
        } else if (newPassword.length < 8) {
            newErrors.newPassword = '❌ Password must be at least 8 characters';
        }
        
        if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = '❌ Passwords do not match';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    
    const handleResetPassword = async (e) => {
        e.preventDefault();
        
        if (!validatePasswords()) return;
        if (!verifiedOtp) {
            toast.error('❌ OTP verification required');
            return;
        }
        
        setLoading(true);
        
        try {
            await axios.post('/auth/reset-password', {
                userId: userId,
                otp: verifiedOtp,
                newPassword: newPassword
            });
            
            toast.success('✅ Password reset successfully! Please login with your new password.');
            navigate('/login');
        } catch (error) {
            console.error('Reset password error:', error);
            if (error.response?.data?.error === 'Weak password') {
                toast.error('❌ Password is too weak. Please choose a stronger password.');
            } else if (error.response?.data?.error === 'Password already used recently. Please choose a different password.') {
                toast.error('❌ This password was used recently. Please choose a different password.');
            } else {
                toast.error(error.response?.data?.error || '❌ Failed to reset password');
            }
        } finally {
            setLoading(false);
        }
    };
    
    // OTP Step
    if (step === 'otp') {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                    <h2 className="text-2xl font-bold mb-6 text-center">Verify OTP</h2>
                    <p className="text-gray-600 text-center mb-4">
                        Please enter the 6-digit code sent to {email}
                    </p>
                    <OTPVerification 
                        userId={userId} 
                        type="password_reset" 
                        onVerified={handleOTPVerified}
                    />
                    <button
                        onClick={() => setStep('email')}
                        className="mt-4 text-blue-500 hover:underline text-sm w-full text-center"
                    >
                        ← Back to email
                    </button>
                </div>
            </div>
        );
    }
    
    // Reset Password Step
    if (step === 'reset') {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                    <h2 className="text-2xl font-bold mb-6 text-center">Reset Password</h2>
                    <p className="text-gray-600 text-center mb-4">
                        Create a new strong password for your account
                    </p>
                    
                    <form onSubmit={handleResetPassword} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">New Password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.newPassword ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="Enter new password (min 8 characters)"
                            />
                            <PasswordStrength password={newPassword} />
                            {errors.newPassword && (
                                <p className="text-red-500 text-sm mt-1">{errors.newPassword}</p>
                            )}
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium mb-1">Confirm New Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="Confirm your new password"
                            />
                            {errors.confirmPassword && (
                                <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                            )}
                            {!errors.confirmPassword && confirmPassword && newPassword === confirmPassword && newPassword.length >= 8 && (
                                <p className="text-green-500 text-sm mt-1">✅ Passwords match</p>
                            )}
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-lg">
                            <p className="text-xs text-gray-600 font-medium">Password Requirements:</p>
                            <ul className="text-xs text-gray-500 mt-1 space-y-1">
                                <li>✓ At least 8 characters long</li>
                                <li>✓ Contains uppercase and lowercase letters</li>
                                <li>✓ Contains numbers</li>
                                <li>✓ Contains special characters (!@#$%^&*)</li>
                                <li>✓ Cannot be one of your last 5 passwords</li>
                            </ul>
                        </div>
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-semibold disabled:opacity-50"
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                    
                    <button
                        onClick={() => navigate('/login')}
                        className="mt-4 text-blue-500 hover:underline text-sm w-full text-center"
                    >
                        ← Back to Login
                    </button>
                </div>
            </div>
        );
    }
    
    // Email Step
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center">Forgot Password</h2>
                <p className="text-gray-600 text-center mb-6">
                    Enter your email address and we'll send you an OTP to reset your password.
                </p>
                
                <form onSubmit={handleSendOTP} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={handleEmailChange}
                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.email ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="your@email.com"
                        />
                        {errors.email && (
                            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                        )}
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-2">CAPTCHA Verification</label>
                        <CAPTCHA onVerify={setCaptchaVerified} />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-semibold disabled:opacity-50"
                    >
                        {loading ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                </form>
                
                <button
                    onClick={() => navigate('/login')}
                    className="mt-4 text-blue-500 hover:underline text-sm w-full text-center"
                >
                    ← Back to Login
                </button>
            </div>
        </div>
    );
};

export default ForgotPassword;