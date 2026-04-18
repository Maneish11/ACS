import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../services/axiosConfig';
import PasswordStrength from '../components/PasswordStrength';
import CAPTCHA from '../components/CAPTCHA';
import OTPVerification from '../components/OTPVerification';
import { FaEye, FaEyeSlash, FaHotel, FaStar, FaSwimmingPool, FaDumbbell, FaUtensils, FaParking, FaWifi } from 'react-icons/fa';

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState('register');
    const [formData, setFormData] = useState({
        firstName: '',
        middleName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [userId, setUserId] = useState(null);
    const [captchaVerified, setCaptchaVerified] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [containsNameError, setContainsNameError] = useState(false);
    
    const isValidEmailDomain = (email) => {
        if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            return false;
        }
        const domain = email.split('@')[1];
        const allowedDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'ismt.edu.np'];
        return allowedDomains.includes(domain);
    };
    
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };
    
    // Real-time check for password containing name
    useEffect(() => {
        if (formData.password && (formData.firstName || formData.lastName)) {
            const firstName = formData.firstName.toLowerCase();
            const lastName = formData.lastName.toLowerCase();
            const passwordLower = formData.password.toLowerCase();
            
            if (passwordLower.includes(firstName) || 
                passwordLower.includes(lastName)) {
                setContainsNameError(true);
            } else {
                setContainsNameError(false);
            }
        } else {
            setContainsNameError(false);
        }
    }, [formData.password, formData.firstName, formData.lastName]);
    
    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.firstName) {
            newErrors.firstName = '❌ First name is required';
        } else if (formData.firstName.length < 2) {
            newErrors.firstName = '❌ First name must be at least 2 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName)) {
            newErrors.firstName = '❌ First name should only contain letters';
        }
        
        if (!formData.lastName) {
            newErrors.lastName = '❌ Last name is required';
        } else if (formData.lastName.length < 2) {
            newErrors.lastName = '❌ Last name must be at least 2 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(formData.lastName)) {
            newErrors.lastName = '❌ Last name should only contain letters';
        }
        
        if (!formData.email) {
            newErrors.email = '❌ Email is required';
        } else if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            newErrors.email = '❌ Invalid email format';
        } else if (!isValidEmailDomain(formData.email)) {
            newErrors.email = '❌ Please use a valid email from: gmail.com, yahoo.com, outlook.com, hotmail.com, or ismt.edu.np';
        }
        
        if (!formData.password) {
            newErrors.password = '❌ Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = '❌ Password must be at least 8 characters';
        } else if (containsNameError) {
            newErrors.password = '❌ Password should not contain your first name, last name, or full name';
        }
        
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = '❌ Passwords do not match';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;
        if (!captchaVerified) {
            toast.error('❌ Please verify CAPTCHA first');
            return;
        }
        
        setLoading(true);
        
        let fullName = formData.firstName;
        if (formData.middleName) {
            fullName += ' ' + formData.middleName;
        }
        fullName += ' ' + formData.lastName;
        
        try {
            const response = await axios.post('/auth/register', {
                username: fullName,
                email: formData.email,
                password: formData.password,
                captchaToken: 'verified'
            });
            
            setUserId(response.data.userId);
            setStep('otp');
            toast.success('✅ Registration successful! Please verify your email with OTP.');
        } catch (error) {
            console.error('Registration error:', error);
            if (error.response?.status === 400) {
                if (error.response?.data?.error === 'Weak password') {
                    toast.error('❌ Password is too weak. Please follow the password guidelines.');
                } else if (error.response?.data?.error === 'Email already registered') {
                    toast.error('❌ This email is already registered. Please login instead.');
                } else if (error.response?.data?.error === 'Password cannot contain your username') {
                    toast.error('❌ Password cannot contain your name. Please choose a different password.');
                } else {
                    toast.error(error.response?.data?.error || '❌ Registration failed');
                }
            } else {
                toast.error('❌ Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };
    
    const handleOTPVerified = () => {
        toast.success('✅ Email verified! You can now login.');
        navigate('/login');
    };
    
    if (step === 'otp') {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                    <h2 className="text-2xl font-bold mb-6 text-center">Verify Email</h2>
                    <p className="text-gray-600 text-center mb-4">
                        Please enter the 6-digit code sent to {formData.email}
                    </p>
                    <OTPVerification 
                        userId={userId} 
                        type="registration" 
                        onVerified={handleOTPVerified}
                    />
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen flex">
            {/* Left Side - Branding/Image Section */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-blue-900 to-purple-900 overflow-hidden">
                <div className="absolute inset-0">
                    <img 
                        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3"
                        alt="Luxury Hotel"
                        className="w-full h-full object-cover opacity-40"
                    />
                </div>
                <div className="relative z-10 flex flex-col justify-between w-full p-12 text-white">
                    <div className="flex items-center gap-2">
                        <FaHotel className="text-3xl text-amber-400" />
                        <span className="text-2xl font-bold">Grand Hotel</span>
                    </div>
                    <div className="mt-20">
                        <h1 className="text-5xl font-bold mb-6">Join Us Today!</h1>
                        <p className="text-xl text-gray-200 mb-8">Experience luxury like never before at Nepal's finest hotel.</p>
                        <div className="flex gap-8 mb-12">
                            <div><p className="text-3xl font-bold text-amber-400">4.8</p><p className="text-gray-300">★ Rating</p></div>
                            <div><p className="text-3xl font-bold text-amber-400">10k+</p><p className="text-gray-300">Happy Guests</p></div>
                            <div><p className="text-3xl font-bold text-amber-400">24/7</p><p className="text-gray-300">Support</p></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2"><FaWifi className="text-amber-400" /> Free WiFi</div>
                            <div className="flex items-center gap-2"><FaSwimmingPool className="text-amber-400" /> Pool</div>
                            <div className="flex items-center gap-2"><FaDumbbell className="text-amber-400" /> Gym</div>
                            <div className="flex items-center gap-2"><FaUtensils className="text-amber-400" /> Restaurant</div>
                            <div className="flex items-center gap-2"><FaParking className="text-amber-400" /> Parking</div>
                            <div className="flex items-center gap-2"><FaStar className="text-amber-400" /> 5-Star Service</div>
                        </div>
                    </div>
                    <div className="text-gray-400 text-sm mt-12">© 2024 Grand Hotel. All rights reserved.</div>
                </div>
            </div>
            
            {/* Right Side - Registration Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto">
                <div className="w-full max-w-md py-4">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex justify-center mb-6">
                        <div className="flex items-center gap-2">
                            <FaHotel className="text-3xl text-blue-600" />
                            <span className="text-2xl font-bold text-gray-800">Grand Hotel</span>
                        </div>
                    </div>
                    
                    <div className="text-center mb-6">
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h2>
                        <p className="text-gray-500">Join us and experience luxury</p>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">First Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.firstName ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                    placeholder="First name"
                                />
                                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.lastName ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                    placeholder="Last name"
                                />
                                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Middle Name <span className="text-gray-400 text-xs">(Optional)</span></label>
                            <input
                                type="text"
                                name="middleName"
                                value={formData.middleName}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Middle name (optional)"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.email ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="your@email.com"
                            />
                            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.password ? 'border-red-500' : 'border-gray-300'
                                    } pr-10`}
                                    placeholder="Create password (min 8 characters)"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                >
                                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                                </button>
                            </div>
                            <PasswordStrength password={formData.password} />
                            {containsNameError && (
                                <p className="text-red-500 text-xs mt-1">❌ Password should not contain your first name, last name, or full name</p>
                            )}
                            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                                    } pr-10`}
                                    placeholder="Confirm your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                >
                                    {showConfirmPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                                </button>
                            </div>
                            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                            {!errors.confirmPassword && formData.confirmPassword && formData.password === formData.confirmPassword && formData.password.length >= 8 && !containsNameError && (
                                <p className="text-green-500 text-xs mt-1">✅ Passwords match</p>
                            )}
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">CAPTCHA Verification</label>
                            <CAPTCHA onVerify={setCaptchaVerified} />
                        </div>
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>
                    
                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <button
                                onClick={() => navigate('/login')}
                                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
                            >
                                Sign In
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;