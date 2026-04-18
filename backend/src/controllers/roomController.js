const pool = require('../config/database');

class RoomController {
    static async getAllRooms(req, res) {
        try {
            let query = `
                SELECT r.*, 
                       CASE WHEN EXISTS (
                           SELECT 1 FROM bookings b 
                           WHERE b.room_id = r.id 
                           AND b.status IN ('confirmed')
                           AND b.check_out >= CURDATE()
                       ) THEN FALSE ELSE TRUE END as is_available
                FROM rooms r
                WHERE 1=1
            `;
            const params = [];
            
            if (req.query.type) {
                query += ` AND r.room_type = ?`;
                params.push(req.query.type);
            }
            
            if (req.query.min_price) {
                query += ` AND r.price_per_night >= ?`;
                params.push(parseFloat(req.query.min_price));
            }
            
            if (req.query.max_price) {
                query += ` AND r.price_per_night <= ?`;
                params.push(parseFloat(req.query.max_price));
            }
            
            if (req.query.capacity) {
                query += ` AND r.capacity >= ?`;
                params.push(parseInt(req.query.capacity));
            }
            
            query += ` ORDER BY r.room_number`;
            
            const [rooms] = await pool.execute(query, params);
            res.json(rooms);
        } catch (error) {
            console.error('Get rooms error:', error);
            res.status(500).json({ error: 'Failed to fetch rooms' });
        }
    }
    
    static async getAvailableRooms(req, res) {
        const { check_in, check_out, capacity, room_type } = req.query;
        
        try {
            let query = `
                SELECT r.* FROM rooms r
                WHERE r.id NOT IN (
                    SELECT room_id FROM bookings
                    WHERE status IN ('confirmed')
                    AND (
                        (check_in <= ? AND check_out >= ?) OR
                        (check_in <= ? AND check_out >= ?) OR
                        (check_in >= ? AND check_out <= ?)
                    )
                )
            `;
            
            let params = [check_out, check_in, check_out, check_in, check_in, check_out];
            
            if (capacity) {
                query += ` AND r.capacity >= ?`;
                params.push(parseInt(capacity));
            }
            
            if (room_type) {
                query += ` AND r.room_type = ?`;
                params.push(room_type);
            }
            
            query += ` ORDER BY r.room_number`;
            
            const [rooms] = await pool.execute(query, params);
            res.json(rooms);
        } catch (error) {
            console.error('Get available rooms error:', error);
            res.status(500).json({ error: 'Failed to fetch available rooms' });
        }
    }
    
    static async getRoomById(req, res) {
        try {
            const [rooms] = await pool.execute(
                `SELECT r.*, 
                        CASE WHEN EXISTS (
                            SELECT 1 FROM bookings b 
                            WHERE b.room_id = r.id 
                            AND b.status IN ('confirmed')
                            AND b.check_out >= CURDATE()
                        ) THEN FALSE ELSE TRUE END as is_available
                 FROM rooms r
                 WHERE r.id = ?`,
                [req.params.id]
            );
            
            if (rooms.length === 0) {
                return res.status(404).json({ error: 'Room not found' });
            }
            
            res.json(rooms[0]);
        } catch (error) {
            console.error('Get room error:', error);
            res.status(500).json({ error: 'Failed to fetch room' });
        }
    }
    
    static async createRoom(req, res) {
        const { room_number, room_type, price_per_night, capacity, description } = req.body;
        
        try {
            const [result] = await pool.execute(
                `INSERT INTO rooms (room_number, room_type, price_per_night, capacity, description)
                 VALUES (?, ?, ?, ?, ?)`,
                [room_number, room_type, price_per_night, capacity, description]
            );
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'room_created', `Room ${room_number} (${room_type}) added - Price: $${price_per_night}/night, Capacity: ${capacity}`, req.ip]
            );
            
            res.status(201).json({ 
                id: result.insertId,
                message: 'Room created successfully'
            });
        } catch (error) {
            console.error('Create room error:', error);
            res.status(500).json({ error: 'Failed to create room' });
        }
    }
    
    static async updateRoom(req, res) {
        const { id } = req.params;
        const { room_number, room_type, price_per_night, capacity, description } = req.body;
        
        try {
            const [oldRoom] = await pool.execute('SELECT * FROM rooms WHERE id = ?', [id]);
            
            await pool.execute(
                `UPDATE rooms 
                 SET room_number = ?, room_type = ?, price_per_night = ?, 
                     capacity = ?, description = ?
                 WHERE id = ?`,
                [room_number, room_type, price_per_night, capacity, description, id]
            );
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'room_updated', `Room ${oldRoom[0]?.room_number} updated`, req.ip]
            );
            
            res.json({ message: 'Room updated successfully' });
        } catch (error) {
            console.error('Update room error:', error);
            res.status(500).json({ error: 'Failed to update room' });
        }
    }
    
    static async deleteRoom(req, res) {
        try {
            const [room] = await pool.execute('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
            
            await pool.execute('DELETE FROM rooms WHERE id = ?', [req.params.id]);
            
            await pool.execute(
                `INSERT INTO activity_logs (user_id, action, details, ip_address)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, 'room_deleted', `Room ${room[0]?.room_number} (${room[0]?.room_type}) deleted`, req.ip]
            );
            
            res.json({ message: 'Room deleted successfully' });
        } catch (error) {
            console.error('Delete room error:', error);
            res.status(500).json({ error: 'Failed to delete room' });
        }
    }
    
    static async getRoomStats(req, res) {
        try {
            const [totalRooms] = await pool.execute('SELECT COUNT(*) as total FROM rooms');
            const total = totalRooms[0].total;
            
            const [bookedRooms] = await pool.execute(
                `SELECT COUNT(DISTINCT room_id) as booked FROM bookings 
                 WHERE status = 'confirmed' 
                 AND check_out >= CURDATE()`
            );
            const booked = bookedRooms[0].booked;
            const available = total - booked;
            const occupancyRate = total > 0 ? Math.round((booked / total) * 100) : 0;
            
            res.json({
                total: total,
                available: available,
                booked: booked,
                occupancyRate: occupancyRate
            });
        } catch (error) {
            console.error('Get room stats error:', error);
            res.status(500).json({ error: 'Failed to fetch room stats' });
        }
    }
}

module.exports = RoomController;