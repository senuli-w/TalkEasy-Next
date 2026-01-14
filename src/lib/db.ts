import mongoose from 'mongoose';
import { getEnv } from '@/lib/env';

declare global {
  var __mongooseConn: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

const cached = globalThis.__mongooseConn ?? { conn: null, promise: null };
globalThis.__mongooseConn = cached;

export async function dbConnect() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const { MONGODB_URI } = getEnv();
    cached.promise = mongoose
      .connect(MONGODB_URI, { dbName: 'talkeasy' })
      .then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
