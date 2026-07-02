import { body, validationResult } from 'express-validator';
import CustomError from '../utils/CustomError.js';

/**
 * Reusable middleware helper to check validation results.
 * If errors are found, formats them and forwards to the global error middleware.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  // Format validation messages into a single, comma-separated string
  const extractedErrors = errors.array().map((err) => err.msg).join(', ');
  
  // Forward to our global error handling middleware as a 400 Bad Request
  return next(new CustomError(`Validation failed: ${extractedErrors}`, 400));
};

/**
 * Validation rules for user registration
 */
export const registerValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ max: 50 })
    .withMessage('Full name cannot exceed 50 characters'),
    
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
    
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
    
  validate // Triggers error response if validation fails
];

/**
 * Validation rules for user login
 */
export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
    
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
    
  validate // Triggers error response if validation fails
];
