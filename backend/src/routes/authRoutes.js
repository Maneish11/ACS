const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const AuthController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');

// Validation rules
const registerValidation = [
    body('username').trim().isLength({ min: 3 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('captchaToken').optional().notEmpty()
];

const loginValidation = [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
];

const otpValidation = [
    body('userId').isInt(),
    body('otp').isLength({ min: 6, max: 6 }),
    body('type').isIn(['registration', 'login', 'password_reset'])
];

// Routes
router.post('/register', registerValidation, AuthController.register);
router.post('/verify-otp', otpValidation, AuthController.verifyOTP);
router.post('/login', loginLimiter, loginValidation, AuthController.login);
router.post('/logout', authenticate, AuthController.logout);
router.post('/change-password', authenticate, AuthController.changePassword);
router.post('/resend-otp', AuthController.resendOTP);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);
router.post('/force-change-password', AuthController.forceChangePassword);
// Get current user info (for role verification)
router.get('/me', authenticate, async (req, res) => {
    try {
        res.json({ 
            id: req.user.id, 
            username: req.user.username, 
            email: req.user.email, 
            role: req.user.role 
        });
    } catch (error) {
        console.error('Get user info error:', error);
        res.status(500).json({ error: 'Failed to get user info' });
    }
});

module.exports = router;