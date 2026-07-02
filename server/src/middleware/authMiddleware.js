import jwt from 'jsonwebtoken';
import asyncHandler from '../utils/asyncHandler.js';
import CustomError from '../utils/CustomError.js';
import User from '../models/User.js';

/**
 * Protect routes - Verifies JWT token and attaches user to the request object.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Get token from Authorization header or Cookies
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // 2. Check if token exists
  if (!token) {
    return next(
      new CustomError('Not authorized to access this route. Token is missing.', 401)
    );
  }

  // 3. Verify token signature
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 4. Check if user still exists in database
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(
      new CustomError('The user belonging to this token no longer exists.', 401)
    );
  }

  // 5. Grant access: attach user object to the request
  req.user = currentUser;
  next();
});

/**
 * Authorize roles - Limits access to specific user roles (e.g., admin).
 * 
 * @param {...string} roles - List of allowed roles
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    // req.user is set by the preceding protect middleware
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new CustomError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};
