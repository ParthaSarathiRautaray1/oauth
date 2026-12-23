import express from 'express';
import { prisma } from './db';

const app = express();
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, users: await prisma.user.count() });   // proves the database answers
});

app.listen(4000, () => console.log('API on http://localhost:4000'));
