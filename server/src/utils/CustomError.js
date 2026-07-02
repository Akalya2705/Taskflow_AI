/**
 * Custom operational error class extending standard Error.
 * Allows throwing errors with explicit HTTP status codes.
 */
class CustomError extends Error {
  /**
   * @param {string} message - Error description
   * @param {number} statusCode - HTTP status code
   */
  constructor(message, statusCode) {
    super(message);
    
    this.statusCode = statusCode;
    // Set response success status: 4xx errors are 'fail', 5xx errors are 'error'
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    // Distinguish expected operational errors from programming bugs
    this.isOperational = true;

    // Capture stack trace excluding constructor call from trace
    Error.captureStackTrace(this, this.constructor);
  }
}

export default CustomError;
