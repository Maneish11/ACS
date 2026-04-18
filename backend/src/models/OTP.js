const pool = require('../config/database');

class OTP {
    static async create(userId, otp, type) {
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
        
        await pool.execute(
            'INSERT INTO otps (user_id, otp, type, expires_at) VALUES (?, ?, ?, ?)',
            [userId, otp, type, expiresAt]
        );
        
        return true;
    }
    
    static async verify(userId, otp, type) {
        const [rows] = await pool.execute(
            `SELECT * FROM otps 
             WHERE user_id = ? AND otp = ? AND type = ? 
             AND used = FALSE AND expires_at > NOW()`,
            [userId, otp, type]
        );
        
        if (rows.length > 0) {
            await pool.execute(
                'UPDATE otps SET used = TRUE WHERE id = ?',
                [rows[0].id]
            );
            return true;
        }
        
        return false;
    }
    
    static async cleanup() {
        await pool.execute(
            'DELETE FROM otps WHERE expires_at < NOW() OR used = TRUE'
        );
    }
}

module.exports = OTP;