import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface MongooseConnection {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isConnecting: boolean;
}

// Global cache for the mongoose connection
let cached: MongooseConnection = (global as any).__mongooseConnection || {
  conn: null,
  promise: null,
  isConnecting: false,
};

if (process.env.NODE_ENV === 'development') {
  (global as any).__mongooseConnection = cached;
}

async function connectDB(): Promise<typeof mongoose> {
  // If already connected, return the existing connection
  if (cached.conn) {
    return cached.conn;
  }

  // If already connecting, wait for the connection to be established
  if (cached.isConnecting) {
    if (cached.promise) {
      cached.conn = await cached.promise;
      return cached.conn;
    }
  }

  // Set isConnecting flag to prevent parallel connection attempts
  cached.isConnecting = true;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Limit the number of connections in the pool
      serverSelectionTimeoutMS: 5000, // Timeout for server selection
      connectTimeoutMS: 10000, // Timeout for initial connection
    };

    cached.promise = mongoose.connect(MONGODB_URI as string, opts);
  }
  
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.isConnecting = false;
    throw e;
  }
  
  cached.isConnecting = false;
  return cached.conn;
}

export default connectDB; 