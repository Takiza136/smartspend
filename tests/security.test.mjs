import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from '../lib/security.mjs';

test('hashPassword and verifyPassword use salted PBKDF2-SHA256 and reject invalid passwords', async () => {
  const hashA = await hashPassword('RahasiaAman123!');
  const hashB = await hashPassword('RahasiaAman123!');

  assert.notEqual(hashA, hashB, 'Same password must generate unique salted hashes');
  assert.match(hashA, /^pbkdf2_sha256\$100000\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
  assert.equal(await verifyPassword('RahasiaAman123!', hashA), true);
  assert.equal(await verifyPassword('SalahPassword!', hashA), false);

  await assert.rejects(() => hashPassword('short'), /minimal 8 karakter/i);
});

test('generateSessionToken and hashSessionToken produce high-entropy deterministic SHA-256 digests', async () => {
  const token1 = generateSessionToken();
  const token2 = generateSessionToken();

  assert.notEqual(token1, token2);
  assert.ok(token1.length >= 40);

  const digestA = await hashSessionToken(token1);
  const digestB = await hashSessionToken(token1);
  assert.equal(digestA, digestB);
  assert.match(digestA, /^[0-9a-f]{64}$/);
});
