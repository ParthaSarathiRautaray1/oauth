import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';
import { env } from './env';

export const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: env.DATABASE_URL,
    // Prisma sends times in UTC without saying so. If PostgreSQL runs on India time,
    // every stored time would be 5:30 hours wrong. This makes both sides use UTC.
    options: '-c timezone=UTC',
  }),
});


export const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  createdAt: true,
} as const;
