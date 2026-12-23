import bcrypt from 'bcryptjs';


const COST = 12;


export const MAX_PASSWORD_BYTES = 72;

export function passwordBytes(password: string): number {
  return Buffer.byteLength(password, 'utf8');
}

// hash password => bcrypt.hash()
export async function hashPassword(password: string): Promise<string> {
  if (passwordBytes(password) > MAX_PASSWORD_BYTES) {
    throw new Error(`Password is longer than ${MAX_PASSWORD_BYTES} bytes`);
  }
  return bcrypt.hash(password, COST);
}

// verify the passowrd => bcrypt.compare()
export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}
