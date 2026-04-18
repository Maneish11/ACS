const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const pool = require('../config/database');

// Allow both admin and manager to access statistics
router.get('/statistics', authenticate, authorize('admin', 'manager'), AdminController.getSystemStatistics);

// Admin only routes
router.get('/users', authenticate, authorize('admin'), AdminController.getAllUsers);
router.put('/users/:id/role', authenticate, authorize('admin'), AdminController.updateUserRole);
router.put('/users/:id/status', authenticate, authorize('admin'), AdminController.updateUserStatus);
router.get('/logs', authenticate, authorize('admin'), AdminController.getActivityLogs);

// Test endpoint to check logs directly
router.get('/test-logs', authenticate, authorize('admin'), async (req, res) => {
    try {
        const [logs] = await pool.execute('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 10');
        res.json({ count: logs.length, logs });
    } catch (error) {
        res.json({ error: error.message });
    }
});

module.exports = router;