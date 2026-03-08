import { createApp } from './app.js';
import { connectDb } from './db/connect.js';
import { seedQuestions } from './db/seed.js';
import { env } from './config/env.js';

async function main() {
  await connectDb();
  await seedQuestions();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`[server] Listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
