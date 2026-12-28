import type { RequestHandler } from 'express';
import { AUTH_COOKIE } from '../cookie';
import { prisma, publicUserSelect } from '../db';
import { HttpError } from '../errors';
import { verifyToken } from '../jwt';

const unauthorized = (message: string) => new HttpError(401, 'UNAUTHORIZED', message);


export const requireAuth: RequestHandler = async (req, _res, next) => {

  const token: unknown = req.cookies?.[AUTH_COOKIE];
  if (typeof token !== 'string' || token === '') {
    throw unauthorized('Not logged in');
  }

 
  let userId: string;
  try {
    ({ userId } = await verifyToken(token));
  } catch {
    throw unauthorized('Session is invalid or has expired');
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) {
    throw unauthorized('Session is invalid or has expired');
  }

  req.user = user;
  next();
};
