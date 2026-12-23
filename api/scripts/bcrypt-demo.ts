// Run: npx tsx scripts/bcrypt-demo.ts
import bcrypt from 'bcryptjs';
import { createHash } from 'node:crypto';
import { hashPassword, verifyPassword } from '../src/password';

const password = 'correct horse battery staple';

console.log('\n1) Why not store it plainly (or with a fast hash)?');
// SHA-256 is built to be FAST: a GPU tries billions of guesses per second.
// And the same input always gives the same output, so a leaked table shows who shares a password.
const sha = createHash('sha256').update(password).digest('hex');
console.log('   sha256, run 1:', sha);
console.log('   sha256, run 2:', createHash('sha256').update(password).digest('hex'), '<- identical');

console.log('\n2) Salt: same password, two hashes');
const h1 = await hashPassword(password);
const h2 = await hashPassword(password);
console.log('   ', h1);
console.log('   ', h2, '<- different, because each one has its own random salt');
console.log('    breakdown: $2b$ = algorithm | 12$ = cost | next 22 chars = salt | last 31 = hash');
console.log('    salt of h1:', h1.slice(7, 29));

console.log('\n3) Cost factor: every +1 doubles the work');
for (const cost of [8, 10, 12, 13]) {
  const t = performance.now();
  await bcrypt.hash(password, cost);
  console.log(`    cost ${cost} (${2 ** cost} rounds): ${(performance.now() - t).toFixed(0)} ms`);
}

console.log('\n4) hash and compare');
console.log('    right password :', await verifyPassword(password, h1));
console.log('    wrong password :', await verifyPassword('Correct horse battery staple', h1));

console.log('\n5) The 72-byte limit');
const base = 'a'.repeat(72);
const longHash = await bcrypt.hash(base + 'SECRET-PART-1', 10);
console.log('    hashed: 72 a\'s + "SECRET-PART-1"');
console.log('    login with 72 a\'s + "totally-different":', await bcrypt.compare(base + 'totally-different', longHash), '<- accepted!');
console.log('    bcrypt.truncates(that password):', bcrypt.truncates(base + 'SECRET-PART-1'));
console.log('    "é".length =', 'é'.length, 'char, but', Buffer.byteLength('é'), 'bytes, so the limit is in BYTES');
try {
  await hashPassword(base + 'x');
} catch (e) {
  console.log('    our hashPassword() refuses it:', (e as Error).message);
}
console.log();
