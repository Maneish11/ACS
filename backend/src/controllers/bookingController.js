const pool = require('../config/database');

class BookingController {
    static async createBooking(req, res) {
        const { room_id, check_in, check_out } = req.body;
        const user_id = req.user.id;
        
        try {
            const [room] = await pool.execute(
                'SELECT * FROM rooms WHERE id = ? AND is_available = TRUE',
                [room_id]
            );
            
            if (room.length === 0) {
                return res.status(404).json({ error: 'Room not available' });
            }
            
            const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
            const total_price = room[0].price_per_night * nights;
            
            const [conflicts] = await pool.execute(
                `SELECT * FROM bookings 
                 WHERE room_id = ? 
                 AND status IN ('pending', 'confirmed')
                 AND (
                     (check_in <= ? AND check_out >= ?) OR
                     (check_in <= ? AND check_out >= ?) OR
                     (check_in >= ? AND check_out <= ?)
                 )`,
                [room_id, check_out, check_in, check_out, check_in, check_in, check_out]
            );
            
            if (conflicts.length > 0) {
                return res.status(409).json({ error: 'Room already booked for these dates' });
            }
            
            const [result] = await pool.execute(
                `INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price)
                 VALUES (?, ?, ?, ?, ?)`,
                [user_id, room_id, check_in, check_out, total_price]
            );
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [user_id, 'booking_created', `User booked Room ${room[0].room_number} from ${check_in} to ${check_out} - Total: $${total_price}`, req.ip]
            );
            
            res.status(201).json({ 
                id: result.insertId,
                message: 'Booking created successfully',
                total_price
            });
        } catch (error) {
            console.error('Create booking error:', error);
            res.status(500).json({ error: 'Failed to create booking' });
        }
    }
    
    static async getMyBookings(req, res) {
        try {
            const [bookings] = await pool.execute(
                `SELECT b.*, r.room_number, r.room_type, r.price_per_night
                 FROM bookings b
                 JOIN rooms r ON b.room_id = r.id
                 WHERE b.user_id = ?
                 ORDER BY b.created_at DESC`,
                [req.user.id]
            );
            
            res.json(bookings);
        } catch (error) {
            console.error('Get bookings error:', error);
            res.status(500).json({ error: 'Failed to fetch bookings' });
        }
    }
    
    static async getAllBookings(req, res) {
        try {
            const [bookings] = await pool.execute(
                `SELECT b.*, r.room_number, r.room_type, u.username, u.email
                 FROM bookings b
                 JOIN rooms r ON b.room_id = r.id
                 JOIN users u ON b.user_id = u.id
                 ORDER BY b.created_at DESC`
            );
            
            res.json(bookings);
        } catch (error) {
            console.error('Get all bookings error:', error);
            res.status(500).json({ error: 'Failed to fetch bookings' });
        }
    }
    
    static async updateBookingStatus(req, res) {
        const { id } = req.params;
        const { status } = req.body;
        
        try {
            const [booking] = await pool.execute(
                'SELECT b.*, r.room_number, u.username FROM bookings b JOIN rooms r ON b.room_id = r.id JOIN users u ON b.user_id = u.id WHERE b.id = ?',
                [id]
            );
            
            await pool.execute(
                'UPDATE bookings SET status = ? WHERE id = ?',
                [status, id]
            );
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'booking_status_updated', `Booking #${id} for Room ${booking[0]?.room_number} (Guest: ${booking[0]?.username}) status changed to ${status}`, req.ip]
            );
            
            res.json({ message: 'Booking status updated successfully' });
        } catch (error) {
            console.error('Update booking error:', error);
            res.status(500).json({ error: 'Failed to update booking' });
        }
    }
    
    static async cancelBooking(req, res) {
        const { id } = req.params;
        
        try {
            const [booking] = await pool.execute(
                'SELECT b.*, r.room_number FROM bookings b JOIN rooms r ON b.room_id = r.id WHERE b.id = ? AND b.user_id = ?',
                [id, req.user.id]
            );
            
            await pool.execute(
                'UPDATE bookings SET status = ? WHERE id = ? AND user_id = ?',
                ['cancelled', id, req.user.id]
            );
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'booking_cancelled', `User cancelled booking #${id} for Room ${booking[0]?.room_number}`, req.ip]
            );
            
            res.json({ message: 'Booking cancelled successfully' });
        } catch (error) {
            console.error('Cancel booking error:', error);
            res.status(500).json({ error: 'Failed to cancel booking' });
        }
    }
    
    static async getBookingStats(req, res) {
        try {
            const [stats] = await pool.execute(
                `SELECT 
                    COUNT(*) as total_bookings,
                    SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
                 FROM bookings`
            );
            res.json(stats[0]);
        } catch (error) {
            console.error('Get booking stats error:', error);
            res.status(500).json({ error: 'Failed to fetch booking stats' });
        }
    }
}

module.exports = BookingController;