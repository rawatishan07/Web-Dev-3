const express = require('express');
const { getAllUsers, getAllNotes } = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Only authenticated users with role "admin" can access these routes
router.use(verifyToken, authorizeRoles('admin'));

router.get('/users', getAllUsers);
router.get('/notes', getAllNotes);

module.exports = router;
