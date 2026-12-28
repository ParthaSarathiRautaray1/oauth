import { SignJWT, jwtVerify } from 'jose';
import { env } from './env';


const secret = new TextEncoder().encode(env.JWT_SECRET);
const ALG = 'HS256';

export const TOKEN_TTL_SECONDS = 60 * 60; // 1 hour


export async function signToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: ALG, typ: 'JWT' })
    .setSubject(userId) // sub: who the user is
    .setIssuedAt() // iat: when it was issued
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`) 
    .sign(secret);
}


export async function verifyToken(token: string): Promise<{ userId: string }> {
  const { payload } = await jwtVerify(token, secret, { algorithms: [ALG] });
  if (!payload.sub) throw new Error('Token has no subject');
  return { userId: payload.sub };
}
