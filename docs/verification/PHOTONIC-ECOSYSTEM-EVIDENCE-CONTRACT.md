# VUC Evidence Contract — Photonic Computer and Ecosystem

**Status:** verification policy and evidence requirements; not a product certification.  
**Owner:** VUC — independent verification and evidence integrity.  
**Policy:** fail-closed; ZERO MOCK / ZERO FAKE.

## 1. Verification boundary

VUC verifies claims and artifacts submitted by ParametrIX, OIX, HIX and external engineering processes. It does not design the product, select photonic materials, operate devices or approve a foundry process. A producer's PASS string is never sufficient evidence.

Scope covers the portable host computer; isolated PIC and all enumerated optical devices/gates; optical/electrical conversion and interconnect; chargers, power supplies, batteries, BMS and docks; external optical modules, fibers, connectors and transceivers; calibration, test, service and manufacturing fixtures; software, firmware, drivers, runtime and integration behavior.

## 2. Required claim record

Each claim carries immutable claim ID/revision; system/component configuration ID and hardware revision; requirement ID and acceptance threshold with units; method/procedure revision and tool/instrument identity; input/output artifact hashes; execution environment, software/tool versions and timestamp; operator/authority identity where applicable; evidence class and provenance; result (PASS, FAIL, INCONCLUSIVE, NOT_RUN or BLOCKED); limitations, uncertainty and deviations.

Missing mandatory fields or unverifiable evidence cannot produce PASS.

## 3. Evidence classes

- DESIGN: controlled source, CAD, schematic, layout or interface definition.
- ANALYTICAL: hand calculation or analytical model with assumptions.
- SIMULATION: solver output with version, mesh/model, boundary conditions and convergence data.
- SYNTHETIC_TEST_FIXTURE: generated data used only to test software plumbing.
- MEASUREMENT: physical sample and instrument data with calibration, uncertainty and test conditions.
- INDEPENDENT_REPRODUCTION: independent execution using identified inputs and procedure.
- PROCESS_APPROVAL: signed approval by the actual manufacturing/process authority.
- PRODUCT_QUALIFICATION: product-level qualification evidence within stated scope.

Evidence classes are not interchangeable. SYNTHETIC_TEST_FIXTURE can never satisfy a physical measurement requirement.

## 4. Component-specific gates

### PIC and optical gates
Verify geometry/topology, port definitions, material stack, wavelength/power/bandwidth envelope, optical loss/crosstalk, modulation/detection behavior, thermal/RF interactions and gate-level truth/transfer behavior as appropriate. Gate composition additionally requires cascadability, fan-out, restoration/noise margin and accumulated loss/timing evidence.

A Boolean truth table or mathematical proof under ideal assumptions does not prove a fabricated gate.

### Electrical and power
Verify rails, current limits, protection, charger protocol, battery/BMS behavior, power integrity, thermal rise, standby/peak consumption and full-system wall power. Charger compatibility requires tests against identified charger/cable/device configurations.

### External accessories and optical ecosystem
Verify identity/revision, ratings, interface compatibility, optical/electrical link budget, environmental limits, calibration status and service procedure for each supported charger, adapter, dock, transceiver, fiber assembly, fixture and peripheral.

### System performance
TOP500-class performance claims require reproducible HPL/LINPACK runs, correctness/residual checks, declared configuration/software, repeated results, independent review and full-system wall-power measurements. Photonic GOPS/TOPS, baud rate or energy/op from a paper are not substitutes.

## 5. Manufacturing gate

CAM release remains BLOCKED until exact PDK/process revision, layer map, design rules, DRC/LVS or equivalent checks, material stack, process traveler, process-owner approval, inspection plan and metrology acceptance are recorded. A paper, generic process description or simulation is not foundry authorization.

## 6. Cryptographic integrity and limits

SHA-256 binds artifact bytes to a digest. Ed25519 can bind a declared signer to a signed payload when trust roots and key custody are independently controlled. Neither hash nor signature proves physical truth, instrument calibration, operator competence, measurement accuracy or foundry approval.

## 7. Fail-closed status model

NOT_RUN, BLOCKED, INCONCLUSIVE, FAIL and PASS remain distinct. Missing/stale evidence, unknown device identity, invalid signature, mismatched configuration or unapproved synthetic data cannot be promoted to PASS.

A VUC PASS applies only to the exact claim, artifact hashes, configuration, procedure and acceptance criteria evaluated. It is not blanket product certification.

## 8. Current implementation boundary

The existing VUC photonic verifier covers the analytic MZI invariants implemented and tested. It does not currently verify a complete fabricated PIC, all optical gates, a photonic foundry flow, charger/BMS, full computer integration, TOP500 performance or product qualification. Those require separate verifiers, physical evidence and explicit acceptance gates.
