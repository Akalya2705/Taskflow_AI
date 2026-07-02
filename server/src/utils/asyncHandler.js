/**
 * HOF (Higher-Order Function) to wrap asynchronous Express route handlers.
 * Catches any rejected promises and forwards them to the global error middleware.
 *
 * @param {Function} fn - Asynchronous Express middleware/controller function
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;
