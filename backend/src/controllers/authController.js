const User = require('../models/User');
const OTP = require('../models/OTP');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const EmailService = require('../services/emailService');
const PasswordStrengthChecker = require('../utils/passwordStrength');
const pool = require('../config/database');

class AuthController {
    static async register(req, res) {
        try {
            const { username, email, password, captchaToken } = req.body;
            
            console.log('Registration attempt for:', email);
            
            // Validate password strength
            const passwordStrength = PasswordStrengthChecker.checkStrength(password, username);
            if (passwordStrength.strength === 'weak') {
                return res.status(400).json({ 
                    error: 'Weak password', 
                    suggestions: passwordStrength.message 
                });
            }
            
            // Check if password contains username
            if (password.toLowerCase().includes(username.toLowerCase())) {
                return res.status(400).json({ 
                    error: 'Password cannot contain your username. Please choose a different password.' 
                });
            }
            
            // Check if user exists
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ error: 'Email already registered' });
            }
            
            // Create user
            const userId = await User.create({ username, email, password });
            
            // Generate and send OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.create(userId, otp, 'registration');
            await EmailService.sendOTP(email, otp, 'registration');
            
            console.log('User registered successfully:', email);
            
            res.status(201).json({ 
                message: 'Registration successful. Please verify your email with OTP.',
                userId 
            });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ error: 'Registration failed' });
        }
    }
    
    static async verifyOTP(req, res) {
        try {
            const { userId, otp, type } = req.body;
            
            const isValid = await OTP.verify(userId, otp, type);
            if (!isValid) {
                return res.status(400).json({ error: 'Invalid or expired OTP' });
            }
            
            if (type === 'registration') {
                await User.verifyUser(userId);
                
                await pool.execute(
                    `INSERT INTO activity_logs (user_id, action, details, ip_address)
                     VALUES (?, ?, ?, ?)`,
                    [userId, 'email_verified', `User email verified successfully`, req.ip]
                );
                
                res.json({ message: 'Email verified successfully. You can now login.' });
            } else if (type === 'login') {
                const user = await User.findById(userId);
                const token = jwt.sign(
                    { id: user.id, email: user.email, role: user.role },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRE }
                );
                
                await pool.execute(
                    `INSERT INTO activity_logs (user_id, action, details, ip_address)
                     VALUES (?, ?, ?, ?)`,
                    [user.id, 'user_logged_in', `User ${user.email} logged in successfully`, req.ip]
                );
                
                res.json({ 
                    message: 'Login successful',
                    token,
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        role: user.role
                    }
                });
            } else if (type === 'password_reset') {
                res.json({ message: 'OTP verified successfully' });
            }
        } catch (error) {
            console.error('OTP verification error:', error);
            res.status(500).json({ error: 'Verification failed' });
        }
    }
    
    static async login(req, res) {
        try {
            const { email, password } = req.body;
            console.log('Login attempt for email:', email);
            
            const user = await User.findByEmail(email);
            console.log('User found:', user ? 'Yes' : 'No');
            
            if (!user) {
                await pool.execute(
                    `INSERT INTO activity_logs (user_id, action, details, ip_address)
                     VALUES (?, ?, ?, ?)`,
                    [null, 'failed_login', `Failed login attempt for email: ${email}`, req.ip]
                );
                return res.status(401).json({ error: 'Invalid email or password' });
            }
            
            if (user.locked_until && new Date(user.locked_until) > new Date()) {
                return res.status(401).json({ 
                    error: `Account locked until ${user.locked_until}. Please try again later.`
                });
            }
            
            const isValidPassword = await bcrypt.compare(password, user.password);
            console.log('Password valid:', isValidPassword);
            
            if (!isValidPassword) {
                const attempts = user.login_attempts + 1;
                let lockUntil = null;
                
                await pool.execute(
                    `INSERT INTO activity_logs (user_id, action, details, ip_address)
                     VALUES (?, ?, ?, ?)`,
                    [user.id, 'failed_login', `Failed login attempt for user ${email}`, req.ip]
                );
                
                if (attempts >= 5) {
                    lockUntil = new Date(Date.now() + 30 * 60 * 1000);
                    await EmailService.sendAccountLockedNotification(email, lockUntil);
                    
                    await pool.execute(
                        `INSERT INTO activity_logs (user_id, action, details, ip_address)
                         VALUES (?, ?, ?, ?)`,
                        [user.id, 'account_locked', `Account locked for 30 minutes due to multiple failed attempts`, req.ip]
                    );
                    
                    await User.updateLoginAttempts(email, attempts, lockUntil);
                    return res.status(401).json({ 
                        error: 'Too many failed attempts. Your account has been locked for 30 minutes.'
                    });
                }
                
                await User.updateLoginAttempts(email, attempts, lockUntil);
                return res.status(401).json({ error: 'Incorrect password. Please try again.' });
            }
            
            // Reset login attempts on successful password
            await User.resetLoginAttempts(email);
            
            // Check if password needs to be changed (90 days expiry)
            const needsChange = await User.needsPasswordChange(user.id);
            if (needsChange) {
                return res.status(403).json({ 
                    error: 'Your password has expired. Please change your password to continue.',
                    requiresPasswordChange: true,
                    userId: user.id
                });
            }
            
            if (!user.verified) {
                const otp = Math.floor(100000 + Math.random() * 900000).toString();
                await OTP.create(user.id, otp, 'registration');
                await EmailService.sendOTP(email, otp, 'registration');
                return res.status(403).json({ 
                    error: 'Email not verified. New OTP sent to your email.' 
                });
            }
            
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.create(user.id, otp, 'login');
            await EmailService.sendOTP(email, otp, 'login');
            
            res.json({ 
                message: 'OTP sent to your email',
                userId: user.id,
                requiresOTP: true
            });
        } catch (error) {
            console.error('Login error details:', error);
            res.status(500).json({ error: 'Login failed. Please try again later.' });
        }
    }
    
    static async logout(req, res) {
        await pool.execute(
            `INSERT INTO activity_logs (user_id, action, details, ip_address)
             VALUES (?, ?, ?, ?)`,
            [req.user.id, 'user_logged_out', `User ${req.user.email} logged out`, req.ip]
        );
        
        res.json({ message: 'Logged out successfully' });
    }
    
    static async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;
            const userId = req.user.id;
            
            const user = await User.findById(userId);
            const isValid = await bcrypt.compare(currentPassword, user.password);
            
            if (!isValid) {
                return res.status(401).json({ error: 'Current password is incorrect' });
            }
            
            const passwordStrength = PasswordStrengthChecker.checkStrength(newPassword);
            if (passwordStrength.strength === 'weak') {
                return res.status(400).json({ 
                    error: 'Weak password',
                    suggestions: passwordStrength.message
                });
            }
            
            const isPasswordUnique = await User.checkPasswordHistory(user.email, newPassword);
            if (!isPasswordUnique) {
                return res.status(400).json({ error: 'Password already used. Please choose a different password.' });
            }
            
            await User.updatePassword(user.email, newPassword);
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [userId, 'password_changed', `User ${user.email} changed password`, req.ip]
            );
            
            res.json({ message: 'Password changed successfully' });
        } catch (error) {
            console.error('Password change error:', error);
            res.status(500).json({ error: 'Password change failed' });
        }
    }
    
    static async forceChangePassword(req, res) {
        try {
            const { userId, newPassword } = req.body;
            
            const passwordStrength = PasswordStrengthChecker.checkStrength(newPassword);
            if (passwordStrength.strength === 'weak') {
                return res.status(400).json({ 
                    error: 'Weak password',
                    suggestions: passwordStrength.message
                });
            }
            
            const user = await User.findById(userId);
            const isPasswordUnique = await User.checkPasswordHistory(user.email, newPassword);
            if (!isPasswordUnique) {
                return res.status(400).json({ error: 'Password already used recently. Please choose a different password.' });
            }
            
            await User.updatePassword(user.email, newPassword);
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [userId, 'password_force_changed', `Password changed due to expiry`, req.ip]
            );
            
            res.json({ message: 'Password changed successfully' });
        } catch (error) {
            console.error('Force change password error:', error);
            res.status(500).json({ error: 'Failed to change password' });
        }
    }
    
    static async resendOTP(req, res) {
        try {
            const { userId, type } = req.body;
            
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.create(userId, otp, type);
            await EmailService.sendOTP(user.email, otp, type);
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [userId, 'otp_resent', `${type} OTP resent to ${user.email}`, req.ip]
            );
            
            res.json({ message: 'OTP resent successfully' });
        } catch (error) {
            console.error('Resend OTP error:', error);
            res.status(500).json({ error: 'Failed to resend OTP' });
        }
    }
    
    static async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            
            console.log('Forgot password request for:', email);
            
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(404).json({ error: 'Email not found' });
            }
            
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.create(user.id, otp, 'password_reset');
            await EmailService.sendOTP(email, otp, 'password_reset');
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [user.id, 'password_reset_requested', `Password reset requested for ${email}`, req.ip]
            );
            
            console.log('Password reset OTP sent to:', email);
            
            res.json({ 
                message: 'Password reset OTP sent to your email',
                userId: user.id
            });
        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({ error: 'Failed to process request' });
        }
    }
    
    static async resetPassword(req, res) {
        try {
            const { userId, otp, newPassword } = req.body;
            
            console.log('Reset password attempt for user:', userId);
            
            const [otpRecords] = await pool.execute(
                `SELECT * FROM otps 
                 WHERE user_id = ? AND otp = ? AND type = 'password_reset' 
                 AND used = TRUE AND expires_at > NOW()`,
                [userId, otp]
            );
            
            console.log('Found verified OTP record:', otpRecords.length);
            
            if (otpRecords.length === 0) {
                return res.status(400).json({ error: 'Invalid or expired OTP verification' });
            }
            
            const passwordStrength = PasswordStrengthChecker.checkStrength(newPassword);
            if (passwordStrength.strength === 'weak') {
                return res.status(400).json({ 
                    error: 'Weak password',
                    suggestions: passwordStrength.message
                });
            }
            
            const user = await User.findById(userId);
            
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            const isPasswordUnique = await User.checkPasswordHistory(user.email, newPassword);
            if (!isPasswordUnique) {
                return res.status(400).json({ error: 'Password already used recently. Please choose a different password.' });
            }
            
            await User.updatePassword(user.email, newPassword);
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [userId, 'password_reset', `Password reset successfully for ${user.email}`, req.ip]
            );
            
            await pool.execute(
                `DELETE FROM otps WHERE user_id = ? AND type = 'password_reset'`,
                [userId]
            );
            
            console.log('Password reset successful for:', user.email);
            
            res.json({ message: 'Password reset successfully' });
        } catch (error) {
            console.error('Reset password error:', error);
            res.status(500).json({ error: 'Failed to reset password' });
        }
    }
}

module.exports = AuthController;