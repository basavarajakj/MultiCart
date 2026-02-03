import mongoose from 'mongoose';

// Reads MongoDB connection string from environment
const mongodbURL = process.env.MONGODB_URL;

// Fails fast if DB URL is not configured
if (!mongodbURL) {
  throw new Error('Mongo database connection failed');
}

// Global cache to reuse connection across hot reloads
let cached = global.mongoose;

// Initializes cache if it doesn't exist
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Creates or reuses a single MongoDB connection
const connectDb = async () => {
  // Returns existing connection if already established
  if (cached.conn) {
    return cached.conn;
  }

  // Creates connection promise only once
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongodbURL)
      .then((conn) => conn.connection);
  }

  try {
    const connect = await cached.promise;
    return connect;
  } catch (err) {
    // Logs connection errors
    console.log(err);
  }
};

export default connectDb;
