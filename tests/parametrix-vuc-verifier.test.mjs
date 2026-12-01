import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { verifyCertificate } from '../integrations/parametrix/verify-vuc-proof.mjs';

const hash = 'a'.repeat(64);
function fixture() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const fingerprint = createHash('sha256')
    .update(publicKey.export({ type: 'spki', format: 'der' }))
    .digest('hex');
  const certificate = {
    hash_input: hash,
    hash_output: 'b'.repeat(64),
    hash_processo: 'c'.repeat(64),
    public_key_pem: publicKeyPem,
    status: 'PASS',
  };
  const message = Buffer.from(
    `${certificate.hash_input}:${certificate.hash_output}:${certificate.hash_processo}`,
    'utf8'
  );
  certificate.assinatura_ed25519 = sign(null, message, privateKey).toString('base64url');
  return { certificate, fingerprint, privateKey };
}

test('accepts a valid Ed25519 certificate from the configured trust anchor', () => {
  const { certificate, fingerprint } = fixture();
  assert.equal(verifyCertificate(certificate, fingerprint).valid, true);
});

test('rejects a valid self-signed certificate when its key is not trusted', () => {
  const { certificate } = fixture();
  assert.deepEqual(
    verifyCertificate(certificate, 'd'.repeat(64)).errors,
    ['untrusted-public-key-fingerprint']
  );
});

test('rejects a signature after signed content is modified', () => {
  const { certificate, fingerprint } = fixture();
  certificate.hash_output = 'e'.repeat(64);
  assert.deepEqual(
    verifyCertificate(certificate, fingerprint).errors,
    ['invalid-ed25519-signature']
  );
});

test('rejects a certificate that does not declare PASS', () => {
  const { certificate, fingerprint } = fixture();
  certificate.status = 'UNVERIFIED';
  assert.ok(verifyCertificate(certificate, fingerprint).errors.includes('certificate-status-must-be-PASS'));
});

test('rejects malformed SHA-256 fields before cryptographic verification', () => {
  const { certificate, fingerprint } = fixture();
  certificate.hash_input = 'not-a-hash';
  assert.ok(verifyCertificate(certificate, fingerprint).errors.includes('invalid-hash_input'));
});

test('rejects missing trust configuration', () => {
  const { certificate } = fixture();
  assert.ok(verifyCertificate(certificate, undefined).errors.includes('trusted-public-key-fingerprint-required'));
});

test('rejects non-Ed25519 keys', () => {
  const { publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const { certificate, fingerprint } = fixture();
  certificate.public_key_pem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
  assert.ok(verifyCertificate(certificate, fingerprint).errors.includes('public-key-must-be-ed25519'));
});
