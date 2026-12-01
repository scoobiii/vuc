import assert from 'node:assert/strict';
import { verifyPhotonicMzi, verifyTriangleMesh } from '../src/vortex/geometry-photonics-verifier.js';

const tetrahedron = {
  vertices: [
    { x: 0, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: 0, z: 1 },
  ],
  triangles: [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]] as Array<[number, number, number]>,
};

function test(name: string, fn: () => void): void {
  fn();
  console.log('PASS ' + name);
}

test('closed oriented tetrahedron passes and hashes deterministically', () => {
  const a = verifyTriangleMesh(tetrahedron);
  const b = verifyTriangleMesh(tetrahedron);
  assert.equal(a.status, 'PASS');
  assert.equal(a.signedVolume, 1 / 6);
  assert.equal(a.evidenceSha256, b.evidenceSha256);
  assert.ok(a.checks.every((c) => c.passed));
});

test('empty and undersized mesh fail minimum size and manifold gates', () => {
  const r = verifyTriangleMesh({ vertices: [], triangles: [] });
  assert.equal(r.status, 'FAIL');
  assert.ok(r.errors.includes('at-least-four-vertices-required'));
  assert.ok(r.errors.includes('at-least-four-triangles-required'));
});

test('non-finite coordinates and invalid indices fail closed', () => {
  const bad = { vertices: [...tetrahedron.vertices, { x: Number.NaN, y: 0, z: 0 }], triangles: [[0, 1, 9], [0, 2, 1], [0, 1, 3], [0, 3, 2]] as Array<[number, number, number]> };
  const r = verifyTriangleMesh(bad);
  assert.equal(r.status, 'FAIL');
  assert.ok(r.errors.some((e) => e.includes('non-finite')));
  assert.ok(r.errors.some((e) => e.includes('invalid-index')));
});

test('repeated indices, degenerate triangles and open boundaries fail', () => {
  const r = verifyTriangleMesh({
    vertices: tetrahedron.vertices,
    triangles: [[0, 0, 1], [0, 1, 2], [0, 2, 3], [1, 2, 3]],
  });
  assert.equal(r.status, 'FAIL');
  assert.ok(r.errors.some((e) => e.includes('repeats-vertex')));
  assert.ok(r.errors.some((e) => e.includes('not-oriented-two-manifold')));
});

test('zero area, inverted orientation and invalid epsilon fail', () => {
  const flat = { vertices: [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }], triangles: [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]] as Array<[number, number, number]> };
  assert.equal(verifyTriangleMesh(flat).status, 'FAIL');
  assert.equal(verifyTriangleMesh({ ...tetrahedron, triangles: tetrahedron.triangles.map(([a,b,c]) => [a,c,b]) }).status, 'FAIL');
  assert.equal(verifyTriangleMesh(tetrahedron, 0).status, 'FAIL');
});

test('balanced MZI conserves power and routes at zero and half-wave voltage', () => {
  const base = { wavelengthNm: 1550, inputPowerMw: 1, driveVoltage: 0, halfWaveVoltage: 4, insertionLossDb: 0 };
  const bar = verifyPhotonicMzi(base);
  const cross = verifyPhotonicMzi({ ...base, driveVoltage: 4 });
  assert.equal(bar.status, 'PASS');
  assert.equal(cross.status, 'PASS');
  assert.ok(bar.barPowerMw > bar.crossPowerMw);
  assert.ok(cross.crossPowerMw > cross.barPowerMw);
  assert.ok(bar.checks.every((c) => c.passed));
});

test('zero insertion loss is valid and conserves all input power', () => {
  const r = verifyPhotonicMzi({ wavelengthNm: 1550, inputPowerMw: 1, driveVoltage: 0, halfWaveVoltage: 4, insertionLossDb: 0 });
  assert.equal(r.status, 'PASS');
  assert.equal(r.lostPowerMw, 0);
  assert.equal(r.barPowerMw + r.crossPowerMw, 1);
});

test('lossy MZI remains passive and records dissipated optical power', () => {
  const r = verifyPhotonicMzi({ wavelengthNm: 1310, inputPowerMw: 2, driveVoltage: 2, halfWaveVoltage: 4, insertionLossDb: 3 });
  assert.equal(r.status, 'PASS');
  assert.ok(r.lostPowerMw > 0);
  assert.ok(r.barPowerMw + r.crossPowerMw < 2);
});

test('invalid photonic inputs fail closed and still produce evidence fingerprint', () => {
  const r = verifyPhotonicMzi({ wavelengthNm: Number.NaN, inputPowerMw: -1, driveVoltage: Infinity, halfWaveVoltage: 0, insertionLossDb: -2 });
  assert.equal(r.status, 'FAIL');
  assert.ok(r.errors.length > 0);
  assert.match(r.evidenceSha256, /^[a-f0-9]{64}$/);
  assert.ok(r.checks.some((c) => !c.passed));
});
