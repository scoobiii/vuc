# Gas-turbine evidence contract (GT-1)

This pack adds a fail-closed evidence envelope for natural-gas industrial gas-turbine
engineering artifacts. It is a metadata/provenance gate, **not** a turbine design,
safety approval, conformity assessment, or certification.

## Evidence states

- `PASS`: the stated check ran, its evidence is reproducible, and an independent
  review is explicitly recorded.
- `FAIL`: a check ran and failed.
- `UNVERIFIED`: missing data, synthetic fixture, unsupported solver, absent
  experiment, or incomplete review. Never promote this to PASS by inference.

Every record binds source URI, toolchain name/version, input/result SHA-256 and
limitations. A paper, repository, simulation, or CAD file is not itself a test
certificate.

## Disciplines and evidence matrix

| Discipline | Minimum evidence envelope |
|---|---|
| CAD | native model, STEP export, units, geometry checks, tolerance plan |
| CAE | solver/version, mesh, boundary conditions, convergence, residuals, uncertainty |
| CAM | stock/material, postprocessor, machine/controller, toolpath simulation, inspection |
| TEST | calibrated instruments, procedure revision, raw data, uncertainty, witness |
| MATERIALS | material specification, heat/lot traceability, temperature-dependent properties |
| INSTRUMENTATION | sensor calibration, range, sampling, uncertainty, time synchronization |

## Reference stack

- NASA pyturbo-aero: turbomachinery blade/flow-path research and examples.
- NASA turbo-design: radial-equilibrium turbomachinery design reference.
- OpenMDAO/pyCycle: thermodynamic cycle analysis and optimization.
- SU2 / OpenFOAM: CFD engines, each requiring independent mesh/solver verification.
- FreeCAD / CadQuery / Open CASCADE: geometry and exchange.
- Gmsh / meshio: mesh generation and interchange.

External tools are installed only in dedicated CI jobs. CI availability does not
validate a physical model or imply vendor/NASA endorsement.

## Standards register (verify edition and applicability before use)

ISO 2314; ASME PTC 22; ISO 3977; ISO 21789; ISO 11042. The project must record
edition, jurisdiction, contract applicability and licensed access. Do not copy
copyrighted normative text into this repository.

## Running the contract tests

```bash
python -m unittest discover -s tests/gas_turbine -v
```

The dedicated CI job measures 100% line coverage for the small GT-1 contract
module only. This is not a claim of 100% coverage for all VUC code or physical
validation of a turbine.
