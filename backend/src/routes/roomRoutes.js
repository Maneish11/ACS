const express = require('express');
const router = express.Router();
const RoomController = require('../controllers/roomController');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes (authenticated users can view rooms)
router.get('/', authenticate, RoomController.getAllRooms);
router.get('/available', authenticate, RoomController.getAvailableRooms);
router.get('/stats', authenticate, RoomController.getRoomStats);
router.get('/:id', authenticate, RoomController.getRoomById);

// Admin and Manager only routes (room management)
router.post('/', authenticate, authorize('admin', 'manager'), RoomController.createRoom);
router.put('/:id', authenticate, authorize('admin', 'manager'), RoomController.updateRoom);
router.delete('/:id', authenticate, authorize('admin', 'manager'), RoomController.deleteRoom);

module.exports = router;