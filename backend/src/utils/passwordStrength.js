class PasswordStrengthChecker {
    static checkStrength(password, username = '') {
        const checks = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            numbers: /[0-9]/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
            common: !this.isCommonPassword(password),
            noUsername: username ? !password.toLowerCase().includes(username.toLowerCase()) : true,
            noSequential: !this.hasSequentialNumbers(password),
            noRepeated: !this.hasRepeatedChars(password)
        };
        
        const score = Object.values(checks).filter(Boolean).length;
        
        let strength = 'weak';
        let message = [];
        
        if (score <= 3) {
            strength = 'weak';
            message = ['Password is too weak. Please improve security.'];
        } else if (score <= 5) {
            strength = 'medium';
            message = ['Password strength could be improved.'];
        } else {
            strength = 'strong';
            message = ['Password strength is strong!'];
        }
        
        if (!checks.noUsername) message.push('Password should not contain your username');
        if (!checks.noSequential) message.push('Avoid sequential numbers like 123456');
        if (!checks.noRepeated) message.push('Avoid repeated characters like aaaaaa');
        if (!checks.length) message.push('Password must be at least 8 characters long');
        if (!checks.uppercase) message.push('Add uppercase letters');
        if (!checks.lowercase) message.push('Add lowercase letters');
        if (!checks.numbers) message.push('Add numbers');
        if (!checks.special) message.push('Add special characters');
        if (!checks.common) message.push('Avoid common passwords');
        
        return {
            strength,
            score,
            checks,
            message: message.join('. ')
        };
    }
    
    static isCommonPassword(password) {
        const commonPasswords = [
            'password123', 'admin123', '12345678', 'qwerty123',
            'abc123456', 'password', 'admin', '123456789',
            'password@123', 'admin@123', 'user@123', 'welcome123',
            'test123', 'letmein', 'passw0rd', 'hello123'
        ];
        return commonPasswords.includes(password.toLowerCase());
    }
    
    static hasSequentialNumbers(password) {
        const sequential = ['12345678', '1234567', '123456', '012345', '987654', '876543'];
        return sequential.some(seq => password.includes(seq));
    }
    
    static hasRepeatedChars(password) {
        return /(.)\1{4,}/.test(password); // 5 or more same characters in a row
    }
}

module.exports = PasswordStrengthChecker;