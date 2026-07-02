import CustomError from '../utils/CustomError.js';

/**
 * Handle Mongoose invalid ObjectId cast errors (e.g., malformed IDs)
 */
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new CustomError(message, 400);
};

/**
 * Handle Mongoose duplicate fields (e.g., registering an email that already exists)
 */
const handleDuplicateFieldsDB = (err) => {
  // Extract the duplicate value from the error message using regex
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)?.[0] || 'Unknown value';
  const message = `Duplicate field value: ${value}. Please use another value.`;
  return new CustomError(message, 400);
};

/**
 * Handle Mongoose schema validation failures
 */
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join(' ')}`;
  return new CustomError(message, 400);
};

/**
 * Handle invalid JSON Web Token signatures
 */
const handleJWTError = () => {
  return new CustomError('Invalid security token. Please log in again.', 401);
};

/**
 * Handle expired JSON Web Tokens
 */
const handleJWTExpiredError = () => {
  return new CustomError('Your security token has expired. Please log in again.', 401);
};

/**
 * Send detailed error details in development mode
 */
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    stack: err.stack,
    error: err,
    data: null,
  });
};

/**
 * Send safe, clean messages in production mode
 */
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
    });
  } else {
    // Programming or other unknown error: don't leak details
    console.error('INTERNAL BUG / ERROR 💥:', err);
    
    res.status(500).json({
      success: false,
      message: 'Something went wrong on the server.',
      data: null,
    });
  }
};

/**
 * Global Express Error Handling Middleware
 */
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = Object.assign(err);
    error.message = err.message;

    // Categorize standard external framework database/token exceptions
    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = handleJWTError();
    if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();

    sendErrorProd(error, res);
  }
};

export default globalErrorHandler;
