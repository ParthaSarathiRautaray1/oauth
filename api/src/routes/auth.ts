import { Router, type Response } from 'express';
import { randomUUID } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { prisma, publicUserSelect } from '../db';
import { HttpError } from '../errors';
import { Prisma } from '../generated/prisma/client';
import { signAccessToken } from '../jwt';
import { hashPassword, MAX_PASSWORD_BYTES, passwordBytes, verifyPassword } from '../password';
import {
  loginSchema,
  registerSchema,
  validateBody,
  type LoginInput,
  type RegisterInput,
} from '../validation';

export const authRouter = Router();

// Compared against when the email does not exist, so both cases take the same time
const DUMMY_HASH = hashPassword(randomUUID());


const limitLogin = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: 'draft-8', 
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new HttpError(429, 'TOO_MANY_ATTEMPTS', 'Too many attempts. Try again in 15 minutes.')),
});

type PublicUser ={ id: string; email: string; name: string; createdAt: Date };

// Both routes end here: the user, plus a signed pass for the next requests.
// The token goes in the body. React keeps it in memory and sends it as "Authorization: Bearer".
async function sendLogin(res: Response, user: PublicUser) {
  const roles: string[] = []; // real roles arrive at gate 06
  res.json({ user: { ...user, roles }, accessToken: await signAccessToken({ id: user.id, roles }) });
}

// POST /api/auth/register
authRouter.post('/register', limitLogin, validateBody(registerSchema), async (req, res) => {
  const { email, name, password } = req.body as RegisterInput;
  const passwordHash = await hashPassword(password);

  let user: PublicUser;
  try {
    // inserting into user table through prisma
    user = await prisma.user.create({
      data: { email, name, passwordHash },
      select: publicUserSelect,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new HttpError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
    }
    throw err; // anything else → errorHandler → 500
  }

  res.status(201);
  await sendLogin(res, user); // signing up also logs you in
});

// POST /api/auth/login
authRouter.post('/login', limitLogin, validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body as LoginInput;

  const found = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUserSelect, passwordHash: true },
  });

  const passwordOk = await verifyPassword(password, found?.passwordHash ?? (await DUMMY_HASH));
  const tooLong = passwordBytes(password) > MAX_PASSWORD_BYTES;

  if (!found || !passwordOk || tooLong) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  // take passwordHash out before anything goes to the client
  const { passwordHash: _hash, ...user } = found;
  await sendLogin(res, user);
});

// No /logout here any more: with a Bearer token, logging out means the browser forgets it.
// The server-side logout (cancelling a refresh token) arrives at gate 05.
