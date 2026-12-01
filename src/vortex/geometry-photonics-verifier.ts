import { createHash } from 'node:crypto';

export interface Point3 { x: number; y: number; z: number }
export interface TriangleMesh {
  vertices: Point3[];
  triangles: Array<[number, number, number]>;
}
export interface GeometryCheck {
  id: string;
  passed: boolean;
  measured: number;
  limit: string;
}
export interface GeometryReport {
  status: 'PASS' | 'FAIL';
  checks: GeometryCheck[];
  errors: string[];
  signedVolume: number;
  evidenceSha256: string;
}
export interface PhotonicMziInput {
  wavelengthNm: number;
  inputPowerMw: number;
  driveVoltage: number;
  halfWaveVoltage: number;
  insertionLossDb: number;
}
export interface PhotonicReport {
  status: 'PASS' | 'FAIL';
  errors: string[];
  checks: GeometryCheck[];
  barPowerMw: number;
  crossPowerMw: number;
  lostPowerMw: number;
  phaseRadians: number;
  evidenceSha256: string;
}

const finite = (n: number): boolean => Number.isFinite(n);
const distanceSquared = (a: Point3, b: Point3): number =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
const cross = (a: Point3, b: Point3, c: Point3): Point3 => ({
  x: (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y),
  y: (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z),
  z: (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x),
});
const dot = (a: Point3, b: Point3): number => a.x * b.x + a.y * b.y + a.z * b.z;
const crossVectors = (a: Point3, b: Point3): Point3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

function fingerprint(payload: unknown): string {
  return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

/** Checks triangle-mesh topology and basic geometric validity; not a CAD-kernel B-rep proof. */
export function verifyTriangleMesh(mesh: TriangleMesh, epsilon = 1e-10): GeometryReport {
  const errors: string[] = [];
  const vertices = Array.isArray(mesh?.vertices) ? mesh.vertices : [];
  const triangles = Array.isArray(mesh?.triangles) ? mesh.triangles : [];
  if (vertices.length < 4) errors.push('at-least-four-vertices-required');
  if (triangles.length < 4) errors.push('at-least-four-triangles-required');
  if (!finite(epsilon) || epsilon <= 0) errors.push('epsilon-must-be-finite-and-positive');

  let finiteVertices = true;
  for (let i = 0; i < vertices.length; i++) {
    const p = vertices[i];
    if (!p || !finite(p.x) || !finite(p.y) || !finite(p.z)) {
      finiteVertices = false;
      errors.push('vertex-' + i + '-has-non-finite-coordinate');
    }
  }

  const edges = new Map<string, { count: number; direction: number }>();
  let validIndices = true;
  let nonDegenerate = true;
  let sixVolume = 0;
  const tol = finite(epsilon) && epsilon > 0 ? epsilon : 1e-10;

  for (let i = 0; i < triangles.length; i++) {
    const tri = triangles[i];
    if (!Array.isArray(tri) || tri.length !== 3 || !tri.every((v) => Number.isInteger(v) && v >= 0 && v < vertices.length)) {
      validIndices = false;
      errors.push('triangle-' + i + '-has-invalid-index');
      continue;
    }
    const [a, b, c] = tri;
    if (a === b || b === c || c === a) {
      nonDegenerate = false;
      errors.push('triangle-' + i + '-repeats-vertex-index');
      continue;
    }
    const pa = vertices[a], pb = vertices[b], pc = vertices[c];
    if (![pa, pb, pc].every((p) => p && finite(p.x) && finite(p.y) && finite(p.z))) {
      validIndices = false;
      continue;
    }
    const normal = cross(pa, pb, pc);
    if (dot(normal, normal) <= tol * tol) {
      nonDegenerate = false;
      errors.push('triangle-' + i + '-is-degenerate');
    }
    sixVolume += dot(pa, crossVectors(pb, pc));

    for (const [from, to] of [[a, b], [b, c], [c, a]] as Array<[number, number]>) {
      const low = Math.min(from, to), high = Math.max(from, to);
      const key = low + ':' + high;
      const entry = edges.get(key) ?? { count: 0, direction: 0 };
      entry.count++;
      entry.direction += from === low ? 1 : -1;
      edges.set(key, entry);
    }
  }

  let closedManifold = edges.size > 0;
  for (const [edge, entry] of edges) {
    if (entry.count !== 2 || entry.direction !== 0) {
      closedManifold = false;
      errors.push('edge-' + edge + '-is-not-oriented-two-manifold');
    }
  }
  const signedVolume = sixVolume / 6;
  const positiveVolume = finite(signedVolume) && signedVolume > tol;
  if (!positiveVolume) errors.push('mesh-must-have-positive-nonzero-signed-volume');

  const checks = [
    { id: 'valid-epsilon', passed: finite(epsilon) && epsilon > 0, measured: epsilon, limit: 'epsilon finite and > 0' },
    { id: 'minimum-mesh-size', passed: vertices.length >= 4 && triangles.length >= 4, measured: vertices.length + triangles.length, limit: '>= 8 total vertices+triangles; each >= 4' },
    { id: 'finite-coordinates', passed: finiteVertices, measured: vertices.filter((p) => p && finite(p.x) && finite(p.y) && finite(p.z)).length, limit: 'all coordinates finite' },
    { id: 'valid-indices', passed: validIndices, measured: triangles.length, limit: 'all indices reference existing vertices' },
    { id: 'non-degenerate-faces', passed: nonDegenerate, measured: triangles.length, limit: 'all triangle areas > epsilon' },
    { id: 'closed-oriented-manifold', passed: closedManifold, measured: edges.size, limit: 'each undirected edge occurs twice with opposite direction' },
    { id: 'positive-volume', passed: positiveVolume, measured: signedVolume, limit: 'signed volume > epsilon' },
  ];
  const payload = { vertices, triangles, epsilon, errors, checks, signedVolume };
  return {
    status: checks.every((c) => c.passed) ? 'PASS' : 'FAIL',
    checks, errors, signedVolume,
    evidenceSha256: fingerprint(payload),
  };
}

/** Ideal balanced MZI screening validator; does not replace FDTD/FEM or measured characterization. */
export function verifyPhotonicMzi(input: PhotonicMziInput): PhotonicReport {
  const validInput = [
    input?.wavelengthNm, input?.inputPowerMw, input?.halfWaveVoltage,
  ].every((v) => finite(v) && v > 0) && finite(input?.insertionLossDb) && input.insertionLossDb >= 0 && finite(input?.driveVoltage);
  const errors: string[] = [];
  if (!validInput) errors.push('invalid-or-non-finite-photonic-input');
  const safeVpi = validInput ? input.halfWaveVoltage : 1;
  const safePower = validInput ? input.inputPowerMw : 0;
  const safeLoss = validInput ? 10 ** (-input.insertionLossDb / 10) : 0;
  const phaseRadians = validInput ? Math.PI * input.driveVoltage / safeVpi : 0;
  const barPowerMw = safePower * safeLoss * Math.cos(phaseRadians / 2) ** 2;
  const crossPowerMw = safePower * safeLoss * Math.sin(phaseRadians / 2) ** 2;
  const lostPowerMw = safePower - barPowerMw - crossPowerMw;
  const powerTolerance = Math.max(1e-10, safePower * 1e-9);
  const checks = [
    { id: 'input-domain', passed: validInput, measured: errors.length, limit: 'all inputs finite; wavelength, power and Vpi positive; insertion loss finite and >= 0' },
    { id: 'nonnegative-port-power', passed: barPowerMw >= -powerTolerance && crossPowerMw >= -powerTolerance, measured: Math.min(barPowerMw, crossPowerMw), limit: 'bar and cross power >= 0' },
    { id: 'passive-output', passed: barPowerMw + crossPowerMw <= safePower + powerTolerance, measured: barPowerMw + crossPowerMw, limit: 'Pbar + Pcross <= Pin' },
    { id: 'power-conservation-with-loss', passed: Math.abs(barPowerMw + crossPowerMw + lostPowerMw - safePower) <= powerTolerance && lostPowerMw >= -powerTolerance, measured: barPowerMw + crossPowerMw + lostPowerMw, limit: 'Pbar + Pcross + Ploss = Pin' },
  ];
  const payload = { input, errors, checks, barPowerMw, crossPowerMw, lostPowerMw, phaseRadians };
  return {
    status: checks.every((c) => c.passed) ? 'PASS' : 'FAIL',
    errors, checks, barPowerMw, crossPowerMw, lostPowerMw, phaseRadians,
    evidenceSha256: fingerprint(payload),
  };
}
