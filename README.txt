# Hotel Reservation System

A secure full-stack hotel reservation system with role-based access control (User, Manager, Admin), multi-factor authentication (email OTP), real-time password strength validation, CAPTCHA verification, account lockout mechanism, password history (last 5 passwords prevented), password expiry enforcement (90 days), JWT session management, and comprehensive activity logging.

## Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React.js, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Security | bcrypt, JWT, Nodemailer |

## Features

### Security Features
- Password hashing with bcrypt (10 rounds)
- Real-time password strength meter (8+ chars, uppercase, lowercase, numbers, special characters)
- Password history (prevents reuse of last 5 passwords)
- Password expiry enforcement (90 days)
- Account lockout after 5 failed login attempts (30 minute lock)
- Email OTP verification for registration and login
- Text-based CAPTCHA with refresh functionality
- Role-based access control (User, Manager, Admin)
- JWT authentication with 24-hour expiry
- Rate limiting (100 requests per minute)
- Activity logging for audit trail

### Functional Features
- Browse and filter rooms by type, price, capacity
- Book rooms with date selection
- Admin dashboard with user management (role changes, activate/deactivate)
- Manager dashboard with room management (add, edit, delete)
- User dashboard with booking history
- NPR currency support

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v8 or higher)
- npm or yarn

### 1. Database Setup

Open MySQL Workbench and run the schema.sql file from the database folder:

```sql
SOURCE database/schema.sql;
This creates:

Database: hotel_reservation
Tables: users, otps, rooms, bookings, activity_logs
24 rooms with NPR prices (2000, 4500, 6500)
2. Backend Setup

bash
cd backend
npm install
Create a .env file with the configuration below.
Start the backend server:

bash
npm run dev
The backend will run on http://localhost:5002

3. Frontend Setup

Open a new terminal:

bash
cd frontend
npm install
npm start
The frontend will open at http://localhost:3000

Environment Variables

Create a .env file in the backend folder:

env
PORT=5002
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=hotel_reservation
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=24h
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
NODE_ENV=development
Admin Account

Insert admin user in MySQL Workbench:

sql
INSERT INTO users (username, email, password, role, verified, is_active) 
VALUES ('admin', 'admin@gmail.com', '$2b$10$Vc4kj664Bvqm9ROVJs6.lOpoyBuz4v..fYoCVrYDvvDfRiP2CwLOq', 'admin', TRUE, TRUE);
Login Credentials:

Email: admin@gmail.com
Password: Admin@123
Allowed Email Domains

The system only accepts registrations from these email domains:

gmail.com
yahoo.com
outlook.com
hotmail.com
ismt.edu.np
API Endpoints

Authentication

Method	Endpoint	Description
POST	/api/auth/register	Register new user
POST	/api/auth/verify-otp	Verify email OTP
POST	/api/auth/login	Login with OTP
POST	/api/auth/forgot-password	Request password reset
POST	/api/auth/reset-password	Reset password
POST	/api/auth/logout	Logout
POST	/api/auth/change-password	Change password
Rooms

Method	Endpoint	Description	Access
GET	/api/rooms	Get all rooms	Authenticated
GET	/api/rooms/stats	Get room statistics	Authenticated
GET	/api/rooms/:id	Get room by ID	Authenticated
POST	/api/rooms	Add new room	Admin/Manager
PUT	/api/rooms/:id	Update room	Admin/Manager
DELETE	/api/rooms/:id	Delete room	Admin/Manager
Bookings

Method	Endpoint	Description	Access
GET	/api/bookings/my-bookings	Get user's bookings	Authenticated
POST	/api/bookings	Create booking	Authenticated
DELETE	/api/bookings/:id	Cancel booking	Authenticated
GET	/api/bookings	Get all bookings	Admin/Manager
PUT	/api/bookings/:id/status	Update status	Admin/Manager
Admin

Method	Endpoint	Description	Access
GET	/api/admin/users	Get all users	Admin
PUT	/api/admin/users/:id/role	Update user role	Admin
PUT	/api/admin/users/:id/status	Update user status	Admin
GET	/api/admin/logs	Get activity logs	Admin
GET	/api/admin/statistics	Get system stats	Admin/Manager
Project Structure

text
hotel-reservation-system/
├── README.md
├── backend/
│   ├── src/
│   │   ├── config/         Database configuration
│   │   ├── controllers/    Request handlers
│   │   ├── middleware/     Auth, rate limiting
│   │   ├── models/         Database models
│   │   ├── routes/         API routes
│   │   ├── services/       Email service
│   │   ├── utils/          Password strength checker
│   │   └── app.js          Main app
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     React components
│   │   ├── pages/          Page components
│   │   ├── services/       API service
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
└── database/
    └── schema.sql