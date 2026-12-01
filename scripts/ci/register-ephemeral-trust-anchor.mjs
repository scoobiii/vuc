#!/usr/bin/env node
/**
 * CI-only trust-store fixture for the live VUC proof smoke/load test.
 *
 * This is NOT a production trust bootstrap. It provisions the short-lived
 * workflow trust store from the test server's advertised ephemeral identity
 * so trusted load scenarios exercise the external-file lookup path after the untrusted-proof smoke has completed.
 * Production trust anchors must be provisioned out-of-band by an operator.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const fail = (message) => {
  console.error(`CI_TRUST_ANCHOR_SETUP_FAILED: ${message}`);
  process.exit(1);
};

if (process.env.CI !== 'true' || process.env.VUC_CI_ALLOW_EPHEMERAL_TRUST_ANCHOR !== '1') {
  fail('explicit CI-only opt-in is required');
}
if (process.env.NODE_ENV === 'production') {
  fail('ephemeral trust anchors are forbidden in production');
}

const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const outputPath = process.env.VUC_TRUST_STORE;
if (!outputPath) fail('VUC_TRUST_STORE must point to a workflow-temporary file');

const response = await fetch(`${baseUrl}/api/vortex/status`, { signal: AbortSignal.timeout(5000) });
if (!response.ok) fail(`status endpoint returned HTTP ${response.status}`);

const payload = await response.json();
const identity = payload?.identity;
if (
  typeof identity?.key_id !== 'string' ||
  identity.key_id !== 'key-vortex-2026-prod' ||
  identity.algorithm !== 'Ed25519' ||
  typeof identity.public_key !== 'string' ||
  !identity.public_key.includes('BEGIN PUBLIC KEY') ||
  !identity.public_key.includes('END PUBLIC KEY')
) {
  fail('server identity did not match the expected Ed25519 CI identity contract');
}

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, JSON.stringify({
  [identity.key_id]: identity.public_key,
}, null, 2) + '\n', { mode: 0o600 });

console.log(JSON.stringify({
  status: 'CI_EPHEMERAL_TRUST_ANCHOR_PROVISIONED',
  key_id: identity.key_id,
  algorithm: identity.algorithm,
  trust_store: outputPath,
  production_trust: false,
}, null, 2));
