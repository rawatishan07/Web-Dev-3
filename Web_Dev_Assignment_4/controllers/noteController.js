const mongoose = require('mongoose');
const Note = require('../models/Note');
const appEvents = require('../events/appEvents');

/**
 * Shared helper to validate ObjectId, check existence, and enforce owner-or-admin access.
 */
const findAccessibleNote = async (noteId, user, res) => {
  if (!mongoose.isValidObjectId(noteId)) {
    res.status(400).json({ message: 'Invalid note ID' });
    return null;
  }

  const note = await Note.findById(noteId);
  if (!note) {
    res.status(404).json({ message: 'Note not found' });
    return null;
  }

  const isOwner = note.owner.toString() === user.id;
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403).json({ message: 'Access denied: you do not own this note' });
    return null;
  }

  return note;
};

const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({
      title: title.trim(),
      content: content.trim(),
      owner: req.user.id,
    });

    appEvents.emit('note:created', {
      title: note.title,
      owner: req.user.username,
    });

    return res.status(201).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create note', error: error.message });
  }
};

const getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch notes', error: error.message });
  }
};

const getNoteById = async (req, res) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user, res);
    if (!note) return;
    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch note', error: error.message });
  }
};

const updateNote = async (req, res) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user, res);
    if (!note) return;

    const { title, content } = req.body;
    if (title !== undefined) note.title = title.trim();
    if (content !== undefined) note.content = content.trim();

    if (!note.title || !note.content) {
      return res.status(400).json({ message: 'Title and content cannot be empty' });
    }

    const updatedNote = await note.save();

    appEvents.emit('note:updated', {
      id: updatedNote._id.toString(),
      owner: req.user.username,
    });

    return res.status(200).json(updatedNote);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update note', error: error.message });
  }
};

const deleteNote = async (req, res) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user, res);
    if (!note) return;

    await note.deleteOne();

    appEvents.emit('note:deleted', {
      id: req.params.id,
      owner: req.user.username,
    });

    return res.status(200).json({ message: 'Note deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete note', error: error.message });
  }
};

module.exports = {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
