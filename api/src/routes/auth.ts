import { Router } from 'express';
import { prisma, publicUserSelect } from '../db';
import { Prisma } from '../generated/prisma/client';
import { randomUUID } from 'node:crypto';
import { AUTH_COOKIE, authCookieOptions } from '../cookie';
import { signToken } from '../jwt';
import { hashPassword, MAX_PASSWORD_BYTES, passwordBytes, verifyPassword } from '../password';
import {
  loginSchema,
  registerSchema,
  validateBody,
  type LoginInput,
  type RegisterInput,
} from '../validation';

export const authRouter = Router();


const DUMMY_HASH = hashPassword(randomUUID());



// POST /api/auth/register
authRouter.post('/register', validateBody(registerSchema), async (req, res) => {

  const { email, name, password } = req.body as RegisterInput;

  const passwordHash = await hashPassword(password);

  try {
    // inserting into user table through prisma
    const user = await prisma.user.create({
      data: { email, name, passwordHash },
      select: publicUserSelect,
    });
    res.status(201).json({ user });
  } catch (err) {
   
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      res.status(409).json({
        error: { code: 'EMAIL_TAKEN', message: 'An account with this email already exists' },
      });
      return;
    }
    throw err;
  }
});

// POST /api/auth/login
authRouter.post('/login', validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body as LoginInput;


  const found = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUserSelect, passwordHash: true },
  });

 
  const passwordOk = await verifyPassword(password, found?.passwordHash ?? (await DUMMY_HASH));


  const tooLong = passwordBytes(password) > MAX_PASSWORD_BYTES;

  if (!found || !passwordOk || tooLong) {

    res.status(401).json({
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
    });
    return;
  }

  // extract passwordhash from the found and sent to client
  const { passwordHash: _hash, ...user } = found; 

  
  const token = await signToken(user.id);
  res.cookie(AUTH_COOKIE, token, authCookieOptions);
  res.json({ user });
});
