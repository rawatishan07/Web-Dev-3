const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { asyncHandler } = require('../middleware/errorMiddleware');

/**
 * @desc    Get all events with optional search, category filter, and pagination
 * @route   GET /api/events
 * @access  Public
 */
const getEvents = asyncHandler(async (req, res) => {
  const { search, category, page = 1, limit = 12 } = req.query;

  const filter = {};
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { venue: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(limitNum),
    Event.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    message: 'Events fetched successfully',
    count: events.length,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
    data: events
  });
});

/**
 * @desc    Get a single event by ID
 * @route   GET /api/events/:id
 * @access  Public
 */
const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('createdBy', 'name email');

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found'
    });
  }

  res.status(200).json({
    success: true,
    message: 'Event fetched successfully',
    data: event
  });
});

/**
 * @desc    Create a new event
 * @route   POST /api/events
 * @access  Private (Admin only)
 */
const createEvent = asyncHandler(async (req, res) => {
  const { title, description, category, date, venue, totalSeats } = req.body;

  if (!title || !description || !date || !venue || !totalSeats) {
    return res.status(400).json({
      success: false,
      message: 'Please provide title, description, date, venue, and totalSeats'
    });
  }

  const event = await Event.create({
    title,
    description,
    category: category || 'Tech',
    date,
    venue,
    totalSeats: Number(totalSeats),
    availableSeats: Number(totalSeats),
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: event
  });
});

/**
 * @desc    Update an existing event
 * @route   PUT /api/events/:id
 * @access  Private (Admin only)
 */
const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found'
    });
  }

  const { title, description, category, date, venue, totalSeats } = req.body;

  if (totalSeats !== undefined) {
    const newTotal = Number(totalSeats);
    const bookedSeats = event.totalSeats - event.availableSeats;
    if (newTotal < bookedSeats) {
      return res.status(400).json({
        success: false,
        message: `Cannot reduce totalSeats below already booked seats (${bookedSeats})`
      });
    }
    event.totalSeats = newTotal;
    event.availableSeats = newTotal - bookedSeats;
  }

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (category !== undefined) event.category = category;
  if (date !== undefined) event.date = date;
  if (venue !== undefined) event.venue = venue;

  const updatedEvent = await event.save();

  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data: updatedEvent
  });
});

/**
 * @desc    Delete an event and its associated registrations
 * @route   DELETE /api/events/:id
 * @access  Private (Admin only)
 */
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found'
    });
  }

  await Registration.deleteMany({ event: event._id });
  await event.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Event and related registrations deleted successfully',
    data: { id: event._id }
  });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
