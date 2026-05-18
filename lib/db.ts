import mongoose from "mongoose";

declare global {
  var mongooseCache: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!global.mongooseCache) {
  global.mongooseCache = { conn: null, promise: null };
}

export async function connectToDatabase() {
  const cache = global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });

  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI. Add it to your environment before calling database-backed routes.");
  }

  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10
    });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
