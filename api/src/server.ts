import express from 'express';
import cookieParser from 'cookie-parser';
import { prisma } from './db';
import { errorHandler, notFound } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { usersRouter } from './routes/users';

const app = express();
app.use(express.json());
// Not used by auth right now. Gate 05 reads the refresh token cookie with it.
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, users: await prisma.user.count() });
});

app.use('/api/auth', authRouter);
app.use('/api', usersRouter); // after /api/auth, and after /api/health: everything in it needs a token

app.use(notFound);
app.use(errorHandler);

app.listen(4000, () => console.log('API on http://localhost:4000'));
