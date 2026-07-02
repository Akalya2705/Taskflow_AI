import dotenv from 'dotenv';
// Load environment variables immediately before importing anything else
dotenv.config();

import app from './app.js';
import connectDB from './src/config/db.js';

// Handle uncaught synchronous exceptions (e.g., undefined variable references)
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

// Connect to Database
connectDB();

// Start Server listening
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections (e.g., failed async calls without catch block)
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down gracefully...');
  console.error(err.name, err.message, err.stack);
  // Close server first, then exit process to allow ongoing requests to finish
  server.close(() => {
    process.exit(1);
  });
});
