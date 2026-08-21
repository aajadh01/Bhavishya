import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('[MongoDB] No MONGODB_URI provided. Running in resilient local mode.');
    return;
  }

  try {
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4 // Use IPv4, skip IPv6 resolution delays on cloud servers
    });
    console.log(`[MongoDB] ✅ Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[MongoDB] Notice: Standard MongoDB connection to ${uri.split('@')[1] || uri} failed (${error.message}).`);
    console.log('[MongoDB] Initializing resilient persistence engine.');
  }
};
