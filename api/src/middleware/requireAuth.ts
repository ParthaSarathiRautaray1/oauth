import type { RequestHandler } from 'express';
import { HttpError } from '../errors';
import { verifyAccessToken } from '../jwt';

const unauthorized = (code: string, message: string) => new HttpError(401, code, message);

// 401: "I don't know who you are"
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw unauthorized('TOKEN_MISSING', 'Send "Authorization: Bearer <token>"');
  }

  try {
    req.user = await verifyAccessToken(token); // no database query here
  } catch {
    throw unauthorized('TOKEN_INVALID', 'Token is invalid or has expired');
  }
  next();
};
