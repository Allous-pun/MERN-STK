// app.js - Application setup and routes
const express = require('express');
const cors = require('cors');
const mpesaRoutes = require('./routes/mpesaRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Base route
app.get('/', (req, res) => {
  res.json({ 
    message: 'M-Pesa STK Push Backend API',
    environment: process.env.NODE_ENV,
    mpesa_environment: process.env.MPESA_ENVIRONMENT,
    version: '1.0.0'
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({ 
    status: 'healthy',
    timestamp: new Date(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime()
  });
});

// Test route for M-Pesa
app.get('/api/mpesa/test', (req, res) => {
  res.json({
    message: 'M-Pesa API is working',
    environment: process.env.MPESA_ENVIRONMENT,
    businessShortCode: process.env.MPESA_BUSINESS_SHORTCODE
  });
});

// API Routes
app.use('/api/v1/mpesa', mpesaRoutes);

// 404 handler - FIXED
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} does not exist`,
    suggested_routes: [
      '/api/v1/mpesa/stk-push',
      '/api/v1/mpesa/transactions',
      '/api/health'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;