const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middleware/auth');

// User routes
router.post('/', authenticate, BookingController.createBooking);
router.get('/my-bookings', authenticate, BookingController.getMyBookings);
router.delete('/:id', authenticate, BookingController.cancelBooking);

// Manager/Admin routes
router.get('/', authenticate, authorize('manager', 'admin'), BookingController.getAllBookings);
router.put('/:id/status', authenticate, authorize('manager', 'admin'), BookingController.updateBookingStatus);

module.exports = router;