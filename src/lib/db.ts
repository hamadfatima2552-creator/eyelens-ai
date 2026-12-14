import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis._mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis._mongooseCache = cached;

function getCleanMongoUri(): string {
  const raw = process.env.MONGODB_URI ?? "";
  return raw.trim().replace(/^["']|["']$/g, "");
}

export function isMongoConfigured(): boolean {
  const uri = getCleanMongoUri();
  if (!uri) return false;
  if (uri.includes("<username>") || uri.includes("<password>") || uri.includes("<cluster")) {
    return false;
  }
  return true;
}

export async function connectDB(): Promise<typeof mongoose> {
  const uri = getCleanMongoUri();
  if (!uri || !isMongoConfigured()) {
    throw new Error(
      "MONGODB_URI is not configured. Please set a valid MongoDB Atlas connection string."
    );
  }

  if (cached.conn && cached.conn.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      dbName: "eyelens",
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    throw err;
  }

  return cached.conn;
}
