const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the URI stored in the MONGO_URI environment variable.
 * Exits the process with an error code if the connection fails on startup so
 * misconfigurations are caught immediately.
 */
const connectDB = async (mongoUri) => {
  const uri = mongoUri || process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined. Please add it to server/.env.');
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

module.exports = connectDB;
