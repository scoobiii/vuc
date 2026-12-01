#!/usr/bin/env node
import { createHash, createPublicKey, verify as verifySignature } from 'node:crypto';
import { readFileSync } from 'node:fs';

const SHA256 = /^[a-f0-9]{64}$/;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

export function verifyCertificate(document, trustedFingerprint) {
  const errors = [];
  if (!document || typeof document !== 'object' || Array.isArray(document)) {
    return { valid: false, errors: ['certificate-must-be-an-object'] };
  }

  const cert = document.certificate ?? document;
  if (!cert || typeof cert !== 'object' || Array.isArray(cert)) {
    return { valid: false, errors: ['certificate-must-be-an-object'] };
  }

  for (const field of ['hash_input', 'hash_output', 'hash_processo']) {
    if (typeof cert[field] !== 'string' || !SHA256.test(cert[field])) {
      errors.push(`invalid-${field}`);
    }
  }
  if (typeof cert.public_key_pem !== 'string' || !cert.public_key_pem.trim()) {
    errors.push('public-key-required');
  }
  if (typeof cert.assinatura_ed25519 !== 'string' || !BASE64URL.test(cert.assinatura_ed25519)) {
    errors.push('invalid-ed25519-signature-encoding');
  }
  if (cert.status !== 'PASS') errors.push('certificate-status-must-be-PASS');
  if (typeof trustedFingerprint !== 'string' || !SHA256.test(trustedFingerprint)) {
    errors.push('trusted-public-key-fingerprint-required');
  }
  if (errors.length) return { valid: false, errors };

  try {
    const publicKey = createPublicKey(cert.public_key_pem);
    if (publicKey.asymmetricKeyType !== 'ed25519') {
      return { valid: false, errors: ['public-key-must-be-ed25519'] };
    }

    const der = publicKey.export({ type: 'spki', format: 'der' });
    const fingerprint = createHash('sha256').update(der).digest('hex');
    if (fingerprint !== trustedFingerprint) {
      return { valid: false, errors: ['untrusted-public-key-fingerprint'] };
    }

    const signature = Buffer.from(cert.assinatura_ed25519, 'base64url');
    if (signature.toString('base64url') !== cert.assinatura_ed25519) {
      return { valid: false, errors: ['non-canonical-signature-encoding'] };
    }

    const message = Buffer.from(
      `${cert.hash_input}:${cert.hash_output}:${cert.hash_processo}`,
      'utf8'
    );
    const valid = verifySignature(null, message, publicKey, signature);
    return valid
      ? { valid: true, errors: [], fingerprint, vuc_id: cert.vuc_id ?? null, status: cert.status }
      : { valid: false, errors: ['invalid-ed25519-signature'] };
  } catch {
    return { valid: false, errors: ['malformed-public-key-or-certificate'] };
  }
}

function main() {
  const [file] = process.argv.slice(2);
  const trustedFingerprint = process.env.VUC_TRUSTED_PUBLIC_KEY_SHA256;
  if (!file) {
    console.error('Usage: VUC_TRUSTED_PUBLIC_KEY_SHA256=<sha256-spki> node verify-vuc-proof.mjs <proof.json>');
    process.exitCode = 2;
    return;
  }

  let document;
  try {
    document = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    console.error(JSON.stringify({ valid: false, errors: ['proof-file-unreadable-or-invalid-json'] }));
    process.exitCode = 1;
    return;
  }

  const result = verifyCertificate(document, trustedFingerprint);
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
