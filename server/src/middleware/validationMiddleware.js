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

// Task creation Validation
export const validateTask = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required'),
  body('status')
    .optional()
    .isIn(['Todo', 'In Progress', 'Done'])
    .withMessage('Status must be: Todo, In Progress, or Done'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be: Low, Medium, or High'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Due date must be a valid ISO date'),
  body('projectId')
    .notEmpty()
    .withMessage('Project ID is required')
    .isMongoId()
    .withMessage('Invalid Project ID format'),
  body('subtasks')
    .optional()
    .isArray()
    .withMessage('Subtasks must be an array'),
  validateResults
];

// Task update Validation
export const validateTaskUpdate = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty'),
  body('status')
    .optional()
    .isIn(['Todo', 'In Progress', 'Done'])
    .withMessage('Status must be: Todo, In Progress, or Done'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be: Low, Medium, or High'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .custom(val => {
      if (val === null || val === '') return true;
      if (isNaN(Date.parse(val))) {
        throw new Error('Due date must be a valid date');
      }
      return true;
    }),
  body('subtasks')
    .optional()
    .isArray()
    .withMessage('Subtasks must be an array'),
  validateResults
];

