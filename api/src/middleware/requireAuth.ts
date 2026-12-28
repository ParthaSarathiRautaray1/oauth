import type { RequestHandler } from 'express';
import { AUTH_COOKIE } from '../cookie';
import { prisma, publicUserSelect } from '../db';
import { verifyToken } from '../jwt';

function unauthorized(res: Parameters<RequestHandler>[1], message: string) {
  res.status(401).json({ error: { code: 'UNAUTHORIZED', message } });
}


export const requireAuth: RequestHandler = async (req, res, next) => {

  const token: unknown = req.cookies?.[AUTH_COOKIE];
  if (typeof token !== 'string' || token === '') {
    unauthorized(res, 'Not logged in');
    return;
  }

 
  let userId: string;
  try {
    ({ userId } = await verifyToken(token));
  } catch {
    unauthorized(res, 'Session is invalid or has expired');
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) {
    unauthorized(res, 'Session is invalid or has expired');
    return;
  }

  req.user = user;
  next();
};
