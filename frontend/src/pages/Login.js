import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../services/axiosConfig';
import OTPVerification from '../components/OTPVerification';
import { FaEye, FaEyeSlash, FaHotel, FaStar, FaSwimmingPool, FaDumbbell, FaUtensils, FaParking, FaWifi } from 'react-icons/fa';

const Login = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('login');

  // Use sessionStorage to persist form data
  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('loginForm');
    return saved ? JSON.parse(saved) : { email: '', password: '' };
  });

  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Persist error message as well
  const [errorMessage, setErrorMessage] = useState(() => sessionStorage.getItem('loginError') || '');

  // Keep formData and errorMessage in sessionStorage on changes
  useEffect(() => {
    sessionStorage.setItem('loginForm', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    sessionStorage.setItem('loginError', errorMessage);
  }, [errorMessage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!formData.email) {
      setErrorMessage('Email is required');
      return false;
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setErrorMessage('Invalid email format');
      return false;
    }
    if (!formData.password) {
      setErrorMessage('Password is required');
      return false;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const response = await axios.post('/auth/login', formData);

      if (response.data.requiresOTP) {
        setUserId(response.data.userId);
        setStep('otp');
      } else {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        sessionStorage.removeItem('loginForm');
        sessionStorage.removeItem('loginError');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      
      // Handle password expiry
      if (error.response?.status === 403 && error.response?.data?.requiresPasswordChange) {
        navigate('/force-change-password', { state: { userId: error.response?.data?.userId } });
        return;
      }
      
      // Handle different error status codes
      if (error.response?.status === 401) {
        const errorMsg = error.response?.data?.error || 'Incorrect password. Please try again.';
        if (errorMsg.toLowerCase().includes('locked')) {
          setErrorMessage('Too many login attempts. Your account has been locked for 30 minutes. Please try again later.');
        } else {
          setErrorMessage('Incorrect password. Please try again.');
        }
      } else if (error.response?.status === 403) {
        setErrorMessage('Email not verified. Check your email for OTP.');
      } else if (error.response?.status === 429) {
        setErrorMessage('Too many login attempts. Your account has been locked for 30 minutes. Please try again later.');
      } else {
        setErrorMessage('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
    return false;
  };

  const handleOTPVerified = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    sessionStorage.removeItem('loginForm');
    sessionStorage.removeItem('loginError');
    navigate('/dashboard');
  };

  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6 text-center">Verify OTP</h2>
          <p className="text-gray-600 text-center mb-4">
            Please enter the 6-digit code sent to {formData.email}
          </p>
          <OTPVerification 
            userId={userId} 
            type="login" 
            onVerified={handleOTPVerified}
          />
          <button
            type="button"
            onClick={() => setStep('login')}
            className="mt-4 text-blue-500 hover:underline text-sm w-full text-center"
          >
            ← Back to Login
          </button>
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
            <h1 className="text-5xl font-bold mb-6">Welcome Back!</h1>
            <p className="text-xl text-gray-200 mb-8">Experience luxury at Nepal's finest hotel.</p>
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

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-8">
            <div className="flex items-center gap-2">
              <FaHotel className="text-3xl text-blue-600" />
              <span className="text-2xl font-bold text-gray-800">Grand Hotel</span>
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h2>
            <p className="text-gray-500">Sign in to your account</p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
              >
                Create Account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;