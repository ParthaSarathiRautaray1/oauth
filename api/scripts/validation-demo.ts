// Run: npx tsx scripts/validation-demo.ts
import express from 'express';
import { loginSchema, registerSchema, validateBody } from '../src/validation';

function show(label: string, schema: typeof registerSchema | typeof loginSchema, body: unknown) {
  const r = schema.safeParse(body);
  console.log(`\n${label}`);
  console.log('   in :', JSON.stringify(body));
  console.log('   out:', r.success ? JSON.stringify(r.data) : JSON.stringify(r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)));
}

console.log('=== the schemas on their own ===');
show('1) good input, messy email', registerSchema, { email: '  John@Gmail.COM ', name: '  John  ', password: 'secret123' });
show('2) bad email, empty name, short password', registerSchema, { email: 'john@', name: '   ', password: 'abc' });
show('3) password 30 Hindi characters (90 bytes)', registerSchema, { email: 'a@b.co', name: 'A', password: 'न'.repeat(30) });
show('4) extra field is dropped', registerSchema, { email: 'a@b.co', name: 'A', password: 'secret123', isAdmin: true });
show('5) wrong types', registerSchema, { email: 42, name: null });
show('6) login: short password is fine, empty is not', loginSchema, { email: 'A@B.co', password: '' });

console.log('\n=== the middleware inside a real Express app ===');
const app = express();
app.use(express.json());
app.post('/test', validateBody(registerSchema), (req, res) => res.json({ routeSaw: req.body }));
const server = app.listen(0);
const port = (server.address() as { port: number }).port;

for (const body of [
  { email: ' Mixed@Case.com ', name: 'Ravi', password: 'secret123' },
  { email: 'nope', password: '1' },
]) {
  const res = await fetch(`http://localhost:${port}/test`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log(`\n   POST ${JSON.stringify(body)}\n   -> ${res.status}`, JSON.stringify(await res.json()));
}
server.close();
