import 'dotenv/config';
import { app } from './app.js';
import { connectDb } from './db.js';

const port = Number(process.env.PORT ?? 3001);

async function start() {
  await connectDb();
  app.listen(port, () => {
    console.log(`Harinyaphach Coffee API running on http://localhost:${port}`);
  });
}

start();
