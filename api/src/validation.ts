import type { RequestHandler } from 'express';
import { z } from 'zod';
import { HttpError } from './errors';
import { MAX_PASSWORD_BYTES, passwordBytes } from './password';


const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address').max(254, 'Email is too long'));

export const registerSchema = z.object({
  email,
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(80, "Name must be at most 80 characters"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")

    .refine(
      (p) => passwordBytes(p) <= MAX_PASSWORD_BYTES,
      "Password is too long",
    ),
});


export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;


export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'Invalid input', z.flattenError(result.error).fieldErrors));
      return;
    }
    req.body = result.data;
    next();
  };
}
