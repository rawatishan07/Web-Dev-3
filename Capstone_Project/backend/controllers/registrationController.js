const crypto = require('crypto');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorMiddleware');

const generateTicketCode = () => {
  return `EVT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
};

/**
 * @desc    Register logged-in user for an event (books 1 seat)
 * @route   POST /api/registrations
 * @access  Private (User)
 */
const registerForEvent = asyncHandler(async (req, res) => {
  const { eventId, notes } = req.body;

  if (!eventId) {
    return res.status(400).json({
      success: false,
      message: 'eventId is required'
    });
  }

  const existing = await Registration.findOne({
    user: req.user._id,
    event: eventId
  });

  if (existing && existing.status !== 'Cancelled') {
    return res.status(409).json({
      success: false,
      message: 'You are already registered for this event'
    });
  }

  // Atomically reserve a seat only if availableSeats > 0
  const event = await Event.findOneAndUpdate(
    { _id: eventId, availableSeats: { $gt: 0 } },
    { $inc: { availableSeats: -1 } },
    { new: true }
  );

  if (!event) {
    const eventExists = await Event.exists({ _id: eventId });
    return res.status(eventExists ? 400 : 404).json({
      success: false,
      message: eventExists ? 'No seats available for this event' : 'Event not found'
    });
  }

  let registration;
  try {
    if (existing && existing.status === 'Cancelled') {
      existing.status = 'Confirmed';
      existing.ticketCode = generateTicketCode();
      existing.notes = notes || '';
      registration = await existing.save();
    } else {
      registration = await Registration.create({
        user: req.user._id,
        event: eventId,
        ticketCode: generateTicketCode(),
        status: 'Confirmed',
        notes: notes || ''
      });
    }
  } catch (err) {
    // Roll back seat decrement if registration write fails
    await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: 1 } });
    throw err;
  }

  await registration.populate('event', 'title category date venue');

  res.status(201).json({
    success: true,
    message: 'Registered for event successfully',
    data: registration
  });
});

/**
 * @desc    Get all registrations belonging to the logged-in user
 * @route   GET /api/registrations/my-registrations
 * @access  Private (User)
 */
const getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ user: req.user._id })
    .populate('event', 'title category date venue availableSeats totalSeats')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Your registrations fetched successfully',
    count: registrations.length,
    data: registrations
  });
});

/**
 * @desc    Cancel logged-in user's own registration and release 1 seat
 * @route   PATCH /api/registrations/:id/cancel
 * @access  Private (User)
 */
const cancelMyRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!registration) {
    return res.status(404).json({
      success: false,
      message: 'Registration not found'
    });
  }

  if (registration.status === 'Cancelled') {
    return res.status(400).json({
      success: false,
      message: 'Registration is already cancelled'
    });
  }

  if (registration.status === 'Attended') {
    return res.status(400).json({
      success: false,
      message: 'Cannot cancel a registration already marked as Attended'
    });
  }

  registration.status = 'Cancelled';
  await registration.save();

  await Event.findByIdAndUpdate(registration.event, { $inc: { availableSeats: 1 } });

  res.status(200).json({
    success: true,
    message: 'Registration cancelled and seat released',
    data: registration
  });
});

/**
 * @desc    Get all registrations across all events (with optional filters)
 * @route   GET /api/registrations
 * @access  Private (Admin only)
 */
const getAllRegistrations = asyncHandler(async (req, res) => {
  const { eventId, status } = req.query;
  const filter = {};

  if (eventId) filter.event = eventId;
  if (status && status !== 'All') filter.status = status;

  const registrations = await Registration.find(filter)
    .populate('user', 'name email department')
    .populate('event', 'title category date venue')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'All registrations fetched successfully',
    count: registrations.length,
    data: registrations
  });
});

/**
 * @desc    Update a registration's status (Confirmed / Attended / Cancelled)
 * @route   PATCH /api/registrations/:id/status
 * @access  Private (Admin only)
 */
const updateRegistrationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ['Confirmed', 'Attended', 'Cancelled'];

  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${allowedStatuses.join(', ')}`
    });
  }

  const registration = await Registration.findById(req.params.id);
  if (!registration) {
    return res.status(404).json({
      success: false,
      message: 'Registration not found'
    });
  }

  const prevStatus = registration.status;
  if (prevStatus === status) {
    return res.status(200).json({
      success: true,
      message: `Registration is already ${status}`,
      data: registration
    });
  }

  // Adjust event seat count if transitioning to or from Cancelled
  if (prevStatus !== 'Cancelled' && status === 'Cancelled') {
    await Event.findByIdAndUpdate(registration.event, { $inc: { availableSeats: 1 } });
  } else if (prevStatus === 'Cancelled' && status !== 'Cancelled') {
    const reserved = await Event.findOneAndUpdate(
      { _id: registration.event, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } }
    );
    if (!reserved) {
      return res.status(400).json({
        success: false,
        message: 'Cannot re-confirm registration: no seats remaining'
      });
    }
  }

  registration.status = status;
  await registration.save();
  await registration.populate('user', 'name email department');
  await registration.populate('event', 'title category date venue');

  res.status(200).json({
    success: true,
    message: 'Registration status updated successfully',
    data: registration
  });
});

/**
 * @desc    Get summary statistics for the Admin dashboard
 * @route   GET /api/registrations/stats
 * @access  Private (Admin only)
 */
const getAdminStats = asyncHandler(async (req, res) => {
  const [totalEvents, totalUsers, totalRegistrations, confirmedCount, attendedCount, cancelledCount] =
    await Promise.all([
      Event.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Registration.countDocuments(),
      Registration.countDocuments({ status: 'Confirmed' }),
      Registration.countDocuments({ status: 'Attended' }),
      Registration.countDocuments({ status: 'Cancelled' })
    ]);

  res.status(200).json({
    success: true,
    message: 'Admin stats fetched successfully',
    data: {
      totalEvents,
      totalUsers,
      totalRegistrations,
      confirmedCount,
      attendedCount,
      cancelledCount
    }
  });
});

module.exports = {
  registerForEvent,
  getMyRegistrations,
  cancelMyRegistration,
  getAllRegistrations,
  updateRegistrationStatus,
  getAdminStats
};
