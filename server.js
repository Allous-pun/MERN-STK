// server.js - Server startup and database connection
const mongoose = require('mongoose');
require('dotenv').config();

const app = require('./app');

// Database connection with Atlas
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Atlas connected successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🔗 Host: ${mongoose.connection.host}`);
    console.log(`📂 Collections: ${(await mongoose.connection.db.listCollections().toArray()).length}`);
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('⚠️  Troubleshooting steps:');
    console.log('   1. Check if your IP is whitelisted in MongoDB Atlas');
    console.log('   2. Verify your connection string in .env');
    console.log('   3. Ensure network allows connections to MongoDB');
    
    if (err.message.includes('bad auth')) {
      console.log('🔑 Authentication failed - check username/password');
    } else if (err.message.includes('ENOTFOUND')) {
      console.log('🌐 Network error - check your internet connection');
    } else if (err.message.includes('timed out')) {
      console.log('⏱️  Connection timeout - check firewall settings');
    }
    process.exit(1);
  }
};

// Connection events
mongoose.connection.on('connected', () => {
  console.log('📡 MongoDB connection established');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected');
});

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  try {
    // Close server
    server.close(() => {
      console.log('✅ HTTP server closed');
    });
    
    // Close database connection
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    
    console.log('👋 Shutdown complete');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  try {
    // Connect to database first
    await connectDB();
    
    // Start server
    const PORT = process.env.PORT || 5000;
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
      console.log(`💳 M-Pesa Mode: ${process.env.MPESA_ENVIRONMENT || 'sandbox'}`);
      console.log(`📡 API Base URL: http://localhost:${PORT}`);
    });

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
    return server;
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

// Start the application
startServer();