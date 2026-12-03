const express = require('express');
const {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

// All /api/notes routes require a valid JWT
router.use(verifyToken);

router.post('/', createNote);
router.get('/', getMyNotes);
router.get('/:id', getNoteById);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

module.exports = router;
