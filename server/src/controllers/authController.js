import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import CustomError from '../utils/CustomError.js';

/**
 * Sign JWT token and set cookie options
 * 
 * @param {Object} user - Mongoose user document
 * @param {number} statusCode - HTTP status code
 * @param {Object} res - Express response object
 * @param {string} message - Success response message
 */
const sendTokenResponse = (user, statusCode, res, message) => {
  // Create token payload containing only non-sensitive id
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });

  // Configure secure cookie parameters
  const cookieOptions = {
    expires: new Date(
      Date.now() + (parseInt(process.env.JWT_COOKIE_EXPIRE, 10) || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true, // Prevent JavaScript XSS access
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax' // Cross-site controls
  };

  // Safe user profile data (omit sensitive items)
  const userData = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions) // Set cookie for HTTP-only flows
    .json({
      success: true,
      message,
      data: {
        token, // Included for frontend clients using Authorization headers
        user: userData
      }
    });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res, next) => {
  const { fullName, email, password, role } = req.body;

  // Check if email already registered
  const userExists = await User.findOne({ email });
  if (userExists) {
    return next(new CustomError('An account with this email address already exists.', 400));
  }

  // Create user (pre-save hook will automatically hash the password)
  const user = await User.create({
    fullName,
    email,
    password,
    role
  });

  sendTokenResponse(user, 201, res, 'User registration completed successfully.');
});

/**
 * @desc    Log user in
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Explicitly select password field since schema excludes it by default
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    return next(new CustomError('Invalid credentials. Please verify your email and password.', 401));
  }

  // Verify plain-text password matches hashed password in DB
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new CustomError('Invalid credentials. Please verify your email and password.', 401));
  }

  sendTokenResponse(user, 200, res, 'User logged in successfully.');
});

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private (Requires protect middleware)
 */
export const getMe = asyncHandler(async (req, res, next) => {
  // req.user was attached to request by the protect middleware
  const user = {
    id: req.user._id,
    fullName: req.user.fullName,
    email: req.user.email,
    role: req.user.role,
    avatar: req.user.avatar,
    createdAt: req.user.createdAt
  };

  res.status(200).json({
    success: true,
    message: 'Authenticated user profile retrieved.',
    data: user
  });
});

/**
 * @desc    Log user out / Clear cookie session token
 * @route   POST /api/auth/logout
 * @access  Private (Requires protect middleware)
 */
export const logout = asyncHandler(async (req, res, next) => {
  // Clear cookie token by setting its value to 'none' and expiring it immediately
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 1000), // Expire in 1 second
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully.',
    data: null
  });
});
