import 'dotenv/config';
import { z } from 'zod';

// Crash at startup with a clear message, not at 2 a.m. with "undefined"
export const env = z.object({
  DATABASE_URL: z.string().min(1),
  APP_URL: z.url(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  GOOGLE_CLIENT_ID: z.string().default(''),
  GOOGLE_CLIENT_SECRET: z.string().default(''),
  NODE_ENV: z.string().default('development'),
}).parse(process.env);

export const isProd = env.NODE_ENV === 'production';
