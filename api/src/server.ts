import express from 'express';
import { prisma } from './db';
import { authRouter } from './routes/auth';

const app = express();
app.use(express.json());

app.use('/api/auth', authRouter);

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, users: await prisma.user.count() });   
});

app.listen(4000, () => console.log('API on http://localhost:4000'));
