# MPPO integration — vuc

**Status:** proposed BU addendum to the MEX Group MPPO operating model; not evidence of implementation or certification.

## Unit scope
Independent assurance: VUC defines evidence schemas, provenance requirements, reproducibility checks, verifier policy and result semantics. It may reject incomplete evidence but does not own the tested process, generate the underlying result or approve executor work. A model assertion is not evidence. Bind source URI, timestamps, input/output hashes, toolchain, test command, raw result, verifier identity/version, policy version and signature. PASS only when all mandatory checks meet policy; FAIL for failed/contradictory evidence; UNVERIFIED for missing, stale or non-reproducible evidence. VUC does not issue ISO certificates.

## Accountability and team model
The BU general manager owns unit outcomes, budget, operational risks and service levels. Each material process has a named process owner. Each agent/system has a business sponsor, technical owner, version, risk tier, data scope and suspension owner. MPPO sets common workforce/process/integration standards; the BU owns execution and technical decisions. Agent personas are not employees or credentialed professionals.

## Interaction and system records
Capture event/execution ID, UTC timestamp, legal entity, BU, process/version/owner, human/agent actor and version, initiator, counterparty reference, channel/direction, purpose, data classification, action/tool, approval/approver, outcome, exception, correlation ID and evidence URI/hash. Use ERP, CRM, HRIS, BPM, DMS and BI as their respective systems of record; VUC independently verifies linked evidence. Apply LGPD, least privilege, retention and entity/tenant segregation. Do not log secrets or unnecessary sensitive content.

## Autonomy and independent assurance
Low-risk reversible tasks may run within allowlisted scope. Human approval is mandatory for legal commitments, material external representations, payments beyond delegated limits, employment decisions, regulated/safety-critical engineering releases, destructive production actions and certifications. No agent validates its own output. VUC statuses: PASS / FAIL / UNVERIFIED; missing or non-reproducible evidence is UNVERIFIED. Event logs and hashes alone do not establish truth or certification.

## Standards and external providers
MPPO coordinates applicability/gap assessment; independent competent bodies certify management systems. Candidate standards must be scoped to the actual legal entity, site, service and contract; this repository does not claim certification. TMF Group may be evaluated for entity administration, accounting/tax and payroll: FEL-1 market sounding, FEL-2 limited onboarding with first entities, FEL-3 payroll when staff exist, FEL-4 international entity support after approved expansion. MEX retains ownership of operating processes, agent architecture, controls, data and decisions.