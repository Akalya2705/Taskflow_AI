import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import CustomError from './src/utils/CustomError.js';
import globalErrorHandler from './src/middleware/errorMiddleware.js';
import authRoutes from './src/routes/authRoutes.js';

const app = express();

// 1. GLOBAL MIDDLEWARES

// Enable CORS with secure options (crucial for cookie sharing later)
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true, // Allow cookies to be sent with requests
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser, reading data from body into req.body. Limit body sizes for security.
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser middleware (needed to parse HTTP-only auth cookies)
app.use(cookieParser());

// 2. HEALTH CHECK ROUTE
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TaskFlow AI API is running healthy',
    data: {
      uptime: process.uptime(),
      timestamp: new Date()
    }
  });
});

// 3. API ROUTES
app.use('/api/auth', authRoutes);

// 4. UNHANDLED ROUTES HANDLER
// If a request hits this point, it means no router handled it
app.all('*', (req, res, next) => {
  next(new CustomError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// 4. CENTRAL ERROR HANDLING MIDDLEWARE
app.use(globalErrorHandler);

export default app;
