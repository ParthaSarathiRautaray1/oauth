import type { CookieOptions } from 'express';
import { isProd } from './env';
import { TOKEN_TTL_SECONDS } from './jwt';

export const AUTH_COOKIE = 'token';

export const authCookieOptions: CookieOptions = {
  httpOnly: true, 
  secure: isProd, 
  sameSite: 'lax', 
  path: '/',
  maxAge: TOKEN_TTL_SECONDS * 1000, 
};
