import mongoose from 'mongoose';
import { env } from '../config/env.js';

export async function connectDb(uri?: string): Promise<void> {
  const mongoUri = uri ?? env.MONGO_URI;
  await mongoose.connect(mongoUri);
  console.log(`[db] Connected to MongoDB at ${mongoUri}`);
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
  console.log('[db] Disconnected from MongoDB');
}
