const User = require('../models/User');
const Note = require('../models/Note');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find()
      .populate('owner', 'username email role')
      .sort({ createdAt: -1 });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch all notes', error: error.message });
  }
};

module.exports = { getAllUsers, getAllNotes };
