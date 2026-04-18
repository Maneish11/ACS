const pool = require('../config/database');
const bcrypt = require('bcrypt');

class User {
    static async create(userData) {
        const { username, email, password, role = 'user' } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password, role, password_changed_at) VALUES (?, ?, ?, ?, NOW())',
            [username, email, hashedPassword, role]
        );
        
        return result.insertId;
    }
    
    static async findByEmail(email) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0];
    }
    
    static async findById(id) {
        const [rows] = await pool.execute(
            'SELECT id, username, email, role, verified, is_active, login_attempts, locked_until, password_history, password_changed_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0];
    }
    
    static async updateLoginAttempts(email, attempts, lockUntil = null) {
        await pool.execute(
            'UPDATE users SET login_attempts = ?, locked_until = ? WHERE email = ?',
            [attempts, lockUntil, email]
        );
    }
    
    static async resetLoginAttempts(email) {
        await pool.execute(
            'UPDATE users SET login_attempts = 0, locked_until = NULL WHERE email = ?',
            [email]
        );
    }
    
    static async updatePassword(email, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        const [user] = await pool.execute(
            'SELECT password, password_history FROM users WHERE email = ?',
            [email]
        );
        
        let passwordHistory = user[0].password_history ? JSON.parse(user[0].password_history) : [];
        
        if (user[0].password) {
            passwordHistory.push(user[0].password);
        }
        
        if (passwordHistory.length > 5) {
            passwordHistory = passwordHistory.slice(-5);
        }
        
        await pool.execute(
            'UPDATE users SET password = ?, password_history = ?, password_changed_at = NOW() WHERE email = ?',
            [hashedPassword, JSON.stringify(passwordHistory), email]
        );
    }
    
    static async checkPasswordHistory(email, newPassword) {
        try {
            const [user] = await pool.execute(
                'SELECT password, password_history FROM users WHERE email = ?',
                [email]
            );
            
            if (!user[0]) return true;
            
            if (user[0].password) {
                const isCurrentPassword = await bcrypt.compare(newPassword, user[0].password);
                if (isCurrentPassword) return false;
            }
            
            let passwordHistory = user[0].password_history ? JSON.parse(user[0].password_history) : [];
            
            for (const oldHash of passwordHistory) {
                if (oldHash) {
                    const isMatch = await bcrypt.compare(newPassword, oldHash);
                    if (isMatch) return false;
                }
            }
            
            return true;
        } catch (error) {
            console.error('Error checking password history:', error);
            return true;
        }
    }
    
    static async needsPasswordChange(userId) {
        const [rows] = await pool.execute(
            'SELECT password_changed_at FROM users WHERE id = ?',
            [userId]
        );
        
        if (!rows[0] || !rows[0].password_changed_at) {
            return false;
        }
        
        const passwordChangedAt = new Date(rows[0].password_changed_at);
        const now = new Date();
        const daysSinceChange = (now - passwordChangedAt) / (1000 * 60 * 60 * 24);
        
        return daysSinceChange > 0.0007; 
    }
    
    static async updateRole(userId, role) {
        const [result] = await pool.execute(
            'UPDATE users SET role = ? WHERE id = ?',
            [role, userId]
        );
        return result.affectedRows > 0;
    }
    
    static async getAllUsers() {
        const [rows] = await pool.execute(
            'SELECT id, username, email, role, verified, is_active, created_at, password_changed_at FROM users'
        );
        return rows;
    }
    
    static async verifyUser(userId) {
        await pool.execute(
            'UPDATE users SET verified = TRUE WHERE id = ?',
            [userId]
        );
    }
}

module.exports = User;