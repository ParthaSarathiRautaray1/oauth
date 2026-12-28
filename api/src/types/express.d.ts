import type { AuthUser } from '../jwt';

export {};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
