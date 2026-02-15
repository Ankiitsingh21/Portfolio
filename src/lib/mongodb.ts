import dns from "dns";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const MONGODB_URI = process.env.MONGODB_URI!;

interface Cached {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const g = globalThis as unknown as { mongoose: Cached };

if (!g.mongoose) {
  g.mongoose = { conn: null, promise: null };
}

export default async function dbConnect() {
  if (g.mongoose.conn) return g.mongoose.conn;

  if (!g.mongoose.promise) {
    g.mongoose.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  g.mongoose.conn = await g.mongoose.promise;
  return g.mongoose.conn;
}
