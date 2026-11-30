# VUC Geometry and Photonics Verification

## Geometry verifier

`verifyTriangleMesh` checks finite vertex coordinates, valid triangle indices, repeated indices, non-degenerate triangle area, closed oriented 2-manifold edge incidence, and positive signed volume. It is a deterministic triangle-mesh integrity gate; it is not a boundary-representation (B-rep) CAD kernel, geometric-kernel tolerance proof, or manufacturability sign-off.

## Photonics verifier

`verifyPhotonicMzi` checks a balanced ideal Mach–Zehnder interferometer screening model: finite/positive input domain, nonnegative bar/cross outputs, passivity, and power conservation including insertion loss. It is not FDTD/FEM, eigenmode, thermal, RF, quantum-fidelity, or measured characterization.

## Evidence

Both reports return PASS/FAIL, individual checks, and a SHA-256 fingerprint over the deterministic input/result payload. SHA-256 is an integrity fingerprint, not an identity signature. Bind the report to a VUC execution proof and Ed25519 signer when used in governed workflows.

## Formal layer

Lean4 proves the algebraic contracts under stated assumptions. Z3 checks satisfiability/unsatisfiability of selected constraints. Neither formal tool automatically proves the TypeScript implementation correct; tests and implementation-to-spec refinement remain separate obligations.

## Integration order

1. VUC owns the independent verification contract and evidence schema.
2. OIX consumes the verifier through a versioned API/MCP capability.
3. ParametrIX consumes the same contract for CAD/CAE/CAM preflight and artifact gating.
4. Each integration must preserve source hashes, units, tolerances, solver metadata, and PASS/FAIL/UNKNOWN semantics.
