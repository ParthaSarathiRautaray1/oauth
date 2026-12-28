import express from 'express';
import cookieParser from 'cookie-parser';
import { prisma } from './db';
import { errorHandler, notFound } from './middleware/errorHandler';
import { authRouter } from './routes/auth';

const app = express();
app.use(express.json());
// fills req.cookies so requireAuth can read the token
app.use(cookieParser()); 

app.use('/api/auth', authRouter);

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, users: await prisma.user.count() });   
});

app.use(notFound); 
app.use(errorHandler);

app.listen(4000, () => console.log('API on http://localhost:4000'));
