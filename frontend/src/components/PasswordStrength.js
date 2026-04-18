import React from 'react';
import { FaCheck, FaTimes, FaExclamationTriangle } from 'react-icons/fa';

const PasswordStrength = ({ password }) => {
    const checkStrength = (pwd) => {
        const checks = {
            length: pwd.length >= 8,
            uppercase: /[A-Z]/.test(pwd),
            lowercase: /[a-z]/.test(pwd),
            numbers: /[0-9]/.test(pwd),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(pwd)
        };
        
        const score = Object.values(checks).filter(Boolean).length;
        
        if (score <= 2) return { strength: 'weak', color: 'red', text: 'Weak' };
        if (score <= 4) return { strength: 'medium', color: 'orange', text: 'Medium' };
        return { strength: 'strong', color: 'green', text: 'Strong' };
    };
    
    const getStrength = () => {
        if (!password) return null;
        return checkStrength(password);
    };
    
    const strength = getStrength();
    
    if (!strength) return null;
    
    return (
        <div className="mt-2">
            <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-300 bg-${strength.color}-500`}
                        style={{ 
                            width: strength.strength === 'weak' ? '33%' : 
                                   strength.strength === 'medium' ? '66%' : '100%'
                        }}
                    />
                </div>
                <span className={`text-sm text-${strength.color}-600 font-medium`}>
                    {strength.text}
                </span>
            </div>
            
            <div className="mt-2 text-xs space-y-1">
                <div className="flex items-center gap-2">
                    {password.length >= 8 ? <FaCheck className="text-green-500" /> : <FaTimes className="text-red-500" />}
                    <span>At least 8 characters</span>
                </div>
                <div className="flex items-center gap-2">
                    {/[A-Z]/.test(password) ? <FaCheck className="text-green-500" /> : <FaTimes className="text-red-500" />}
                    <span>Uppercase letter</span>
                </div>
                <div className="flex items-center gap-2">
                    {/[a-z]/.test(password) ? <FaCheck className="text-green-500" /> : <FaTimes className="text-red-500" />}
                    <span>Lowercase letter</span>
                </div>
                <div className="flex items-center gap-2">
                    {/[0-9]/.test(password) ? <FaCheck className="text-green-500" /> : <FaTimes className="text-red-500" />}
                    <span>Number</span>
                </div>
                <div className="flex items-center gap-2">
                    {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? <FaCheck className="text-green-500" /> : <FaTimes className="text-red-500" />}
                    <span>Special character</span>
                </div>
            </div>
        </div>
    );
};

export default PasswordStrength;