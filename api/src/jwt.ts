import { SignJWT, jwtVerify } from 'jose';
import { env } from './env';

const secret = new TextEncoder().encode(env.JWT_SECRET);
const ALG = 'HS256';
const ISSUER = 'auth-lab'; // who made this token
const AUDIENCE = 'auth-lab-api'; // who may accept it

export const ACCESS_TOKEN_TTL = '15m';

// What requireAuth puts on req.user. Read from the token, no database needed.
export type AuthUser = { id: string; roles: string[] };

export function signAccessToken(user: AuthUser): Promise<string> {
  return new SignJWT({ roles: user.roles }) // real roles arrive at gate 06
    .setProtectedHeader({ alg: ALG, typ: 'JWT' })
    .setSubject(user.id) // sub: who the user is
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt() // iat: when it was issued
    .setExpirationTime(ACCESS_TOKEN_TTL) // exp: short, because a JWT can't be cancelled
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: [ALG], // never trust the "alg" written in the token
    issuer: ISSUER,
    audience: AUDIENCE,
  }); // also throws when exp has passed
  if (!payload.sub) throw new Error('Token has no subject');
  const roles = Array.isArray(payload.roles) ? payload.roles.filter((r) => typeof r === 'string') : [];
  return { id: payload.sub, roles };
}
