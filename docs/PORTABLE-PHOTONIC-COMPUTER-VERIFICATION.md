# Portable photonic-computer verification and benchmark evidence contract

**Status:** proposed verification matrix; not a claim that the handheld system exists or has been benchmarked. Consumers: ParametrIX, OIX and HIX.

## 1. Verification boundary

VUC verifies explicit assertions against supplied data and declared models. It does not convert a paper citation, CAD drawing, simulation or agent statement into physical truth.

Each evidence record identifies requirement/claim ID; source class (MEASURED, SIMULATED, ANALYTICAL, DECLARED, LITERATURE or MISSING); input/output hashes and artifact references; units, coordinate frame and uncertainty; tool/solver version, configuration and commit SHA; calibration/instrument metadata for measurements; timestamp, executor and signature/trust chain.

Verdicts: PASS, FAIL, UNVERIFIED, INDETERMINATE or SIMULATED. Synthetic fixtures cannot be relabelled as measurements.

## 2. Verification domains

| Domain | Candidate checks | A PASS does not mean |
|---|---|---|
| CAD geometry | finite coordinates, topology, dimensions, clearances, units, tolerance envelopes | foundry DRC or physical manufacturability |
| Photonic circuit | MZI passivity, power balance, transfer function, coupler constraints | measured insertion loss or solver accuracy |
| Waveguide/resonator | mode convergence, effective index, FSR/Q extraction, coupling regime, loss units | real device performance without measured data |
| RF/electrode | impedance, S-parameters, bandwidth, velocity matching | package signal integrity if parasitics omitted |
| Thermal | steady/transient temperature, drift, thermal resistance | safe portable operation without full power boundary |
| Power | laser wall-plug, drivers, ADC/DAC, detectors, memory, host and cooling | whole-device efficiency if loads are omitted |
| Package | tolerance stack, alignment, expansion, vibration, enclosure clearances | reliability certification |
| CAM/process | PDK revision, layer map, DRC deck, traveler completeness | foundry approval absent process-owner sign-off |
| Benchmark | version, workload, precision, correctness, sustained throughput and wall power | TOP500 position absent valid HPL result and accepted submission |
| Portability | dimensions, mass, battery runtime, thermal steady state | handheld suitability absent agreed requirements |

## 3. Scientific quantities and unit discipline

For ring round-trip length L and group index ng, first-order frequency spacing is FSRν ≈ c/(ng L). A measured/fit resonator record preserves spectrum, fitting method, axis, uncertainty and model.

For the usual independent intrinsic and coupling loss model: 1/Qloaded = 1/Qintrinsic + 1/Qcoupling. Do not infer intrinsic Q from loaded Q without a justified coupling model and sufficient observables. Keep dB/m, dB/cm, Np/m, optical power, RF power and electrical wall power dimensionally distinct.

## 4. TOP500-oriented evidence bundle

TOP500 uses measured HPL/LINPACK performance. Photonic MAC/s, baud rate, bandwidth, theoretical FLOPS or isolated-kernel results are not HPL scores.

Required evidence: HPL source/version/configuration/problem size/precision; raw output, achieved result and residual/correctness checks; system inventory and dataflow; wall-power measurement covering laser, RF/electrical drivers, converters, detectors, memory, host, regulators and cooling; sustained power, energy/run, temperature and utilization traces; dimensions, mass, battery runtime and thermal steady state; calibration, uncertainty, reproducibility package and independent reviewer; exact accepted benchmark/ranking evidence before claiming official TOP500 position.

Application-specific acceleration results are separate records with workload and precision identified. A convolution/ray-tracing speedup is not a general-purpose supercomputer comparison.

## 5. Reference-to-check mapping

- Mazzi & Barbosa 2023, organic-resist TFLN waveguides/rings, DOI 10.1109/OMN/SBFotonIOPC58971: process provenance and missing-data checks. Full IEEE text not verified; no numeric process thresholds attributed.
- Younesi et al. 2025, wafer-scale LNOI, DOI 10.1364/OME.540146: loss units, process provenance and variability.
- Zhang et al. 2021, vertical LN/SiN coupling, DOI 10.3390/mi12030235; Li et al. 2022 transfer printing, DOI 10.1364/OME.474200: hybrid stack/alignment evidence.
- Shi et al. 2024, EBL/annealing, DOI 10.1016/j.optmat.2024.115049; Zhuang et al. 2023 wet-etched rings, DOI 10.1002/adma.202208113: process and resonator evidence.
- TFLN tensor core 2024, DOI 10.1038/s41467-024-53261-x; TFLN EO compute 2025, DOI 10.1038/s41467-025-62635-8; TFLN convolution 2025, DOI 10.1002/lpor.202401583; TFLN ray tracing 2025, DOI 10.1038/s41467-025-61234-x: workload and energy boundary.
- Heterogeneous integration review 2024, DOI 10.1002/lpor.202400649; micro-transfer printing review 2026, DOI 10.1002/nap2.70042: process/stack traceability.

Canonical bibliography: [OIX photonic-computing catalog](https://github.com/scoobiii/oix/blob/main/docs/research/TFLN-REFERENCE-CATALOG.md).

## 6. Grant records are context, not proof

The supplied Dimensions grants are a research-investment map only. They are not benchmark results, technical proof, endorsement or evidence of feasibility. Resolve duplicate records and verify funding against funder award pages before downstream use.

## 7. Fail-closed acceptance

Missing PDK, calibration, units, solver convergence or source evidence => UNVERIFIED. Contradictory/insufficient observations => INDETERMINATE. Violated invariant => FAIL. Simulated outputs remain SIMULATED. SHA-256 establishes content integrity only; signer identity/authorization require a separate signature and trust anchor. CI PASS certifies only checks actually run on the recorded commit, not a physical device or TOP500 result.
