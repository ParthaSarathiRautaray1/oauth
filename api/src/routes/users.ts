import { Router } from 'express';
import { prisma, publicUserSelect } from '../db';
import { HttpError } from '../errors';
import { requireAuth } from '../middleware/requireAuth';

export const usersRouter = Router();
usersRouter.use(requireAuth); // every route below needs a valid Bearer token

// GET /api/me: the first protected route
usersRouter.get('/me', async (req, res) => {
  // requireAuth only proved WHO is calling. Fetching their profile is a normal data query.
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: publicUserSelect });
  if (!user) throw new HttpError(401, 'USER_GONE', 'This account no longer exists');
  res.json({ user: { ...user, roles: req.user!.roles } });
});
