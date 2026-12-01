/**
 * VUC formal-verification orchestrator.
 * Calls the installed Lean 4 and Z3 executables directly; no mocked solver path.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

type Run = { command: string; args: string[]; status: number; stdout: string; stderr: string };

function execute(command: string, args: string[]): Run {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 120_000, maxBuffer: 8 * 1024 * 1024 });
  if (result.error) throw new Error(`FORMAL_TOOL_EXECUTION_FAILED: ${command}: ${result.error.message}`);
  const status = result.status ?? 1;
  const record = { command, args, status, stdout: result.stdout || '', stderr: result.stderr || '' };
  if (status !== 0) throw new Error(`FORMAL_TOOL_NONZERO_EXIT: ${command} ${args.join(' ')}\n${record.stdout}\n${record.stderr}`);
  return record;
}

function sha256(file: string): string {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function main(): void {
  const root = process.cwd();
  const leanFiles = ['VUCFormal/FrotaAudit.lean', 'VUCFormal/GeometryPhotonics.lean'];
  const smtFile = 'proof/geometry-photonics/constraints.smt2';
  const outDir = resolve(root, 'artifacts/formal');
  mkdirSync(outDir, { recursive: true });

  const results: Run[] = [];
  results.push(execute('lean', ['--version']));
  for (const file of leanFiles) results.push(execute('lean', [file]));
  results.push(execute('z3', ['--version']));
  const z3 = execute('z3', [smtFile]);
  const answers = z3.stdout.trim().split(/\\s+/).filter(Boolean);
  if (answers.length !== 2 || answers.some((answer) => answer !== 'unsat')) {
    throw new Error(`Z3_EXPECTED_TWO_UNSAT_RESULTS: received ${JSON.stringify(answers)}`);
  }
  results.push(z3);

  const inputs = [...leanFiles, smtFile];
  const report = {
    schema: 'vuc.formal-verification.v1',
    status: 'PASS',
    tools: { lean4: results[0].stdout.trim(), z3: results[3].stdout.trim() },
    checks: results.map((r) => ({ command: r.command, args: r.args, exit_code: r.status, stdout: r.stdout, stderr: r.stderr })),
    inputs: inputs.map((file) => ({ path: file, sha256: sha256(file) })),
    commit: process.env.GITHUB_SHA || process.env.GIT_COMMIT || 'LOCAL_UNRESOLVED',
  };
  const reportPath = resolve(outDir, 'formal-verification.json');
  writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\\n');
  writeFileSync(resolve(outDir, 'formal-verification.sha256'), sha256(reportPath) + '  formal-verification.json\\n');
  console.log(JSON.stringify(report, null, 2));
}

try { main(); } catch (error) {
  console.error('VUC_FORMAL_VERIFICATION_FAIL', error);
  process.exitCode = 1;
}
