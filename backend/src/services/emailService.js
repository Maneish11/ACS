const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    
    async sendOTP(email, otp, type = 'registration') {
        const subject = type === 'registration' ? 'Verify Your Email' : 'Login Verification Code';
        const text = `Your OTP for ${type} is: ${otp}. This code expires in 10 minutes.`;
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Hotel Reservation System</h2>
                <h3>${subject}</h3>
                <p>Your verification code is:</p>
                <h1 style="font-size: 32px; letter-spacing: 5px; background: #f4f4f4; padding: 10px; text-align: center;">
                    ${otp}
                </h1>
                <p>This code will expire in 10 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
                <hr>
                <small>This is an automated message, please do not reply.</small>
            </div>
        `;
        
        await this.transporter.sendMail({
            from: `"Hotel Reservation System" <${process.env.EMAIL_USER}>`,
            to: email,
            subject,
            text,
            html
        });
    }
    
    async sendAccountLockedNotification(email, unlockTime) {
        const html = `
            <div style="font-family: Arial, sans-serif;">
                <h2>Account Locked</h2>
                <p>Your account has been locked due to multiple failed login attempts.</p>
                <p>Your account will be unlocked at: ${unlockTime}</p>
                <p>If this wasn't you, please contact support immediately.</p>
            </div>
        `;
        
        await this.transporter.sendMail({
            from: `"Hotel Reservation System" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Account Security Alert',
            html
        });
    }
}

module.exports = new EmailService();