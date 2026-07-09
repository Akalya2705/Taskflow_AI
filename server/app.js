import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { sendResponse } from './src/utils/apiResponse.js';
import authRoutes from './src/routes/authRoutes.js';
import projectRoutes from './src/routes/projectRoutes.js';

const app = express();

// Middlewares
app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);

// Base Route
app.get('/health', (req, res) => {
  return sendResponse(res, 200, true, 'Server is running healthy');
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  return sendResponse(res, statusCode, false, message);
});

export default app;

