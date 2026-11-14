import mongoose from 'mongoose';

/**
 * Cached Mongoose connection.
 *
 * The cache lives on `globalThis` so hot reloads in development and repeated
 * invocations of serverless functions reuse one connection pool instead of
 * opening a new one per request.
 */
interface ConnectionCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  __mongoose?: ConnectionCache;
};

const cache: ConnectionCache =
  globalWithMongoose.__mongoose ?? (globalWithMongoose.__mongoose = { conn: null, promise: null });

export default async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to .env.local (dev) or your host environment.');
  }

  cache.promise ??= mongoose.connect(uri, {
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
  });

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    // Allow the next call to retry instead of caching a rejected promise.
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}
