const pool = require('../config/database');
const User = require('../models/User');

class AdminController {
    static async getAllUsers(req, res) {
        try {
            const users = await User.getAllUsers();
            res.json(users);
        } catch (error) {
            console.error('Get users error:', error);
            res.status(500).json({ error: 'Failed to fetch users' });
        }
    }
    
    static async updateUserRole(req, res) {
        const { id } = req.params;
        const { role } = req.body;
        
        try {
            const [user] = await pool.execute('SELECT username, email, role FROM users WHERE id = ?', [id]);
            const oldRole = user[0]?.role;
            
            const success = await User.updateRole(id, role);
            
            if (!success) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'role_updated', `User ${user[0]?.username} (${user[0]?.email}) role changed from ${oldRole} to ${role}`, req.ip]
            );
            
            res.json({ 
                message: 'User role updated successfully',
                requiresReLogin: req.user.id == id
            });
        } catch (error) {
            console.error('Update role error:', error);
            res.status(500).json({ error: 'Failed to update user role' });
        }
    }
    
    static async updateUserStatus(req, res) {
        const { id } = req.params;
        const { is_active } = req.body;
        
        try {
            const [user] = await pool.execute('SELECT username, email FROM users WHERE id = ?', [id]);
            
            await pool.execute(
                'UPDATE users SET is_active = ? WHERE id = ?',
                [is_active, id]
            );
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'status_updated', `User ${user[0]?.username} (${user[0]?.email}) ${is_active ? 'activated' : 'deactivated'}`, req.ip]
            );
            
            res.json({ message: 'User status updated successfully' });
        } catch (error) {
            console.error('Update status error:', error);
            res.status(500).json({ error: 'Failed to update user status' });
        }
    }
    
    static async getActivityLogs(req, res) {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;
    
    try {
        // Get total count
        const [total] = await pool.execute('SELECT COUNT(*) as count FROM activity_logs');
        console.log('Total logs in database:', total[0].count);
        
        // Get logs with user info - use string concatenation for LIMIT and OFFSET
        const query = `
            SELECT l.*, u.username, u.email
            FROM activity_logs l
            LEFT JOIN users u ON l.user_id = u.id
            ORDER BY l.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
        `;
        
        const [logs] = await pool.execute(query);
        
        console.log('Logs fetched:', logs.length);
        
        res.json({
            logs: logs || [],
            total: total[0].count,
            limit: limit,
            offset: offset
        });
    } catch (error) {
        console.error('Get logs error:', error);
        res.status(500).json({ error: error.message, logs: [], total: 0 });
    }
}
    
    static async getSystemStatistics(req, res) {
        try {
            const [userStats] = await pool.execute(
                `SELECT 
                    COUNT(*) as total_users,
                    SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as regular_users,
                    SUM(CASE WHEN role = 'manager' THEN 1 ELSE 0 END) as managers,
                    SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
                    SUM(CASE WHEN verified = TRUE THEN 1 ELSE 0 END) as verified_users
                 FROM users`
            );
            
            const [bookingStats] = await pool.execute(
                `SELECT 
                    COUNT(*) as total_bookings,
                    SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
                    COALESCE(SUM(total_price), 0) as total_revenue
                 FROM bookings`
            );
            
            const [totalRooms] = await pool.execute('SELECT COUNT(*) as total FROM rooms');
            const [bookedRooms] = await pool.execute(
                `SELECT COUNT(DISTINCT room_id) as booked FROM bookings 
                 WHERE status = 'confirmed' 
                 AND check_out >= CURDATE()`
            );
            
            const total = totalRooms[0].total;
            const booked = bookedRooms[0].booked;
            const available = total - booked;
            
            res.json({
                users: userStats[0],
                bookings: bookingStats[0],
                rooms: {
                    total_rooms: total,
                    available_rooms: available,
                    booked_rooms: booked
                }
            });
        } catch (error) {
            console.error('Get statistics error:', error);
            res.status(500).json({ error: 'Failed to fetch statistics' });
        }
    }
}

module.exports = AdminController;