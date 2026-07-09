import { body, validationResult } from 'express-validator';
import { sendResponse } from '../utils/apiResponse.js';

// Helper to check validation results
const validateResults = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMsg = errors.array().map(err => err.msg).join(', ');
    return sendResponse(res, 400, false, errorMsg, { errors: errors.array() });
  }
  next();
};

// User Registration Validation
export const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please include a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  validateResults
];

// User Login Validation
export const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please include a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validateResults
];

// Project creation/update Validation
export const validateProject = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Project title is required')
    .isLength({ min: 3 })
    .withMessage('Project title must be at least 3 characters long'),
  body('description')
    .optional()
    .trim(),
  validateResults
];
