const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorMiddleware');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  department: user.department,
  role: user.role,
  createdAt: user.createdAt
});

/**
 * @desc    Register a new user account (always assigns 'user' role)
 * @route   POST /api/users/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, department } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, email, and password'
    });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists'
    });
  }

  const user = await User.create({
    name,
    email,
    password,
    department: department || 'General',
    role: 'user'
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: formatUser(user),
      token
    }
  });
});

/**
 * @desc    Authenticate user/admin and return JWT token
 * @route   POST /api/users/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password'
    });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: formatUser(user),
      token
    }
  });
});

/**
 * @desc    Get currently logged-in user's profile
 * @route   GET /api/users/profile
 * @access  Private (User / Admin)
 */
const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Profile fetched successfully',
    data: formatUser(req.user)
  });
});

/**
 * @desc    Update currently logged-in user's profile (name, department)
 * @route   PUT /api/users/profile
 * @access  Private (User / Admin)
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, department } = req.body;

  if (name !== undefined) req.user.name = name;
  if (department !== undefined) req.user.department = department;

  const updatedUser = await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: formatUser(updatedUser)
  });
});

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  updateProfile
};
