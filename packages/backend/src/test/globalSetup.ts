import { MongoMemoryServer } from 'mongodb-memory-server';

declare global {
  var __MONGO_SERVER__: MongoMemoryServer;
}

export default async function globalSetup() {
  const mongoServer = await MongoMemoryServer.create();
  globalThis.__MONGO_SERVER__ = mongoServer;
  process.env['MONGO_URI'] = mongoServer.getUri();
}
