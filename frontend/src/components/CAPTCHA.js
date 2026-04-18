import React, { useState, useEffect, useCallback } from 'react';
import { FaSync, FaCheck, FaTimes } from 'react-icons/fa';

const CAPTCHA = ({ onVerify }) => {
    const [captchaText, setCaptchaText] = useState('');
    const [userInput, setUserInput] = useState('');
    const [error, setError] = useState('');
    const [verified, setVerified] = useState(false);
    
    const generateCaptcha = useCallback(() => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setCaptchaText(result);
        setUserInput('');
        setError('');
        setVerified(false);
        onVerify(false);
    }, [onVerify]);
    
    useEffect(() => {
        generateCaptcha();
    }, [generateCaptcha]);
    
    const handleVerify = () => {
        if (userInput === captchaText) {
            setError('');
            setVerified(true);
            onVerify(true);
        } else {
            setError('Wrong CAPTCHA. Please try again.');
            setVerified(false);
            onVerify(false);
        }
    };
    
    return (
        <div className="space-y-3">
            <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-100 p-3 rounded-lg text-center">
                    <span className="text-2xl font-mono tracking-wider select-none">
                        {captchaText}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={generateCaptcha}
                    className="p-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                    title="Refresh CAPTCHA"
                >
                    <FaSync />
                </button>
            </div>
            
            <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Enter CAPTCHA code"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={verified}
            />
            
            <button
                type="button"
                onClick={handleVerify}
                disabled={verified}
                className={`w-full py-2 rounded-lg transition font-semibold ${
                    verified 
                        ? 'bg-green-500 text-white cursor-default'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
            >
                {verified ? (
                    <span className="flex items-center justify-center gap-2">
                        <FaCheck /> Verified
                    </span>
                ) : (
                    'Verify CAPTCHA'
                )}
            </button>
            
            {error && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                    <FaTimes /> {error}
                </p>
            )}
            
            {verified && (
                <p className="text-green-500 text-sm flex items-center gap-1">
                    <FaCheck /> CAPTCHA verified successfully!
                </p>
            )}
        </div>
    );
};

export default CAPTCHA;