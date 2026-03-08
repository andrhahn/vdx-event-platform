import mongoose from 'mongoose';

beforeAll(async () => {
  const uri = process.env['MONGO_URI'];
  if (!uri) throw new Error('MONGO_URI not set');
  await mongoose.connect(uri);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key]?.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
});
