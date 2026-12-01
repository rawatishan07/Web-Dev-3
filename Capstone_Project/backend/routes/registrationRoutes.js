const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getMyRegistrations,
  cancelMyRegistration,
  getAllRegistrations,
  updateRegistrationStatus,
  getAdminStats
} = require('../controllers/registrationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// User routes
router.post('/', protect, authorizeRoles('user'), registerForEvent);
router.get('/my-registrations', protect, authorizeRoles('user'), getMyRegistrations);
router.patch('/:id/cancel', protect, authorizeRoles('user'), cancelMyRegistration);

// Admin routes
router.get('/stats', protect, authorizeRoles('admin'), getAdminStats);
router.get('/', protect, authorizeRoles('admin'), getAllRegistrations);
router.patch('/:id/status', protect, authorizeRoles('admin'), updateRegistrationStatus);

module.exports = router;
