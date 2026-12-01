/**
 * VUC k6 runner — fail-closed execution of the official Grafana k6 binary.
 * No in-process simulation is permitted: absence of k6 is a hard failure.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

interface K6RunOptions {
  script: string;
  vus?: number;
  duration?: string;
  baseUrl?: string;
}

function resolveK6Binary(): string {
  const candidates = [
    path.resolve(process.cwd(), 'bin/k6'),
    ...((process.env.PATH || '').split(path.delimiter).filter(Boolean).map((dir) => path.join(dir, 'k6'))),
  ];
  for (const candidate of candidates) {
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch {
      // Continue searching; never replace a missing binary with a mock.
    }
  }
  throw new Error('OFFICIAL_K6_BINARY_NOT_FOUND: install Grafana k6; simulated execution is forbidden.');
}

export async function runK6Scenario(options: K6RunOptions): Promise<{ success: boolean; exitCode: number; output: string }> {
  const k6Bin = resolveK6Binary();
  const scriptPath = path.resolve(options.script);
  if (!fs.existsSync(scriptPath) || !fs.statSync(scriptPath).isFile()) {
    throw new Error(`K6_SCRIPT_NOT_FOUND: ${scriptPath}`);
  }

  const reportDir = path.resolve('reports/k6');
  fs.mkdirSync(reportDir, { recursive: true });
  const scenario = path.basename(scriptPath, '.js');
  const summaryPath = path.join(reportDir, `${scenario}-summary.json`);
  const env = {
    ...process.env,
    BASE_URL: options.baseUrl || process.env.BASE_URL || 'http://127.0.0.1:3000',
  };
  const args = ['run', '--summary-export', summaryPath];
  if (options.vus !== undefined) args.push('--vus', String(options.vus));
  if (options.duration) args.push('--duration', options.duration);
  args.push(scriptPath);

  console.log(`[k6] ${scenario}: ${k6Bin} ${args.join(' ')}`);
  return new Promise((resolve, reject) => {
    const proc = spawn(k6Bin, args, { env, stdio: 'inherit' });
    proc.once('error', reject);
    proc.once('close', (code) => {
      const exitCode = code ?? 1;
      const reportExists = fs.existsSync(summaryPath) && fs.statSync(summaryPath).size > 0;
      if (exitCode === 0 && !reportExists) {
        resolve({ success: false, exitCode: 1, output: `K6_SUMMARY_MISSING: ${summaryPath}` });
        return;
      }
      resolve({
        success: exitCode === 0,
        exitCode,
        output: reportExists ? summaryPath : `k6 exited ${exitCode}; no summary produced`,
      });
    });
  });
}

const SCENARIOS: Record<string, string> = {
  smoke: 'tests/k6/smoke.js',
  load: 'tests/k6/load.js',
  stress: 'tests/k6/stress.js',
  spike: 'tests/k6/spike.js',
  soak: 'tests/k6/soak.js',
  chaos: 'tests/k6/chaos.js',
  degradation: 'tests/k6/degradation.js',
  industry: 'tests/k6/industry_all_segments.js',
  'industry-all': 'tests/k6/industry_all_segments.js',
  'nginx-db': 'tests/k6/nginx_database_load_bench.js',
};

async function main(): Promise<void> {
  const target = process.argv[2] || 'all';
  const names = target === 'all'
    ? ['smoke', 'load', 'stress', 'spike', 'soak', 'chaos', 'degradation', 'industry-all', 'nginx-db']
    : [target];

  for (const name of names) {
    const script = SCENARIOS[name];
    if (!script) throw new Error(`UNKNOWN_K6_SCENARIO: ${name}; available: ${Object.keys(SCENARIOS).join(', ')}`);
    const result = await runK6Scenario({ script });
    if (!result.success) {
      console.error(`K6_SCENARIO_FAILED: ${name}; ${result.output}`);
      process.exitCode = result.exitCode;
      return;
    }
    console.log(`K6_SCENARIO_PASS: ${name}; evidence=${result.output}`);
  }
  console.log(`K6_SUITE_PASS: ${names.length} real k6 scenarios executed; summaries in reports/k6/.`);
}

if (process.argv[1] && /k6-runner\.(ts|js)$/.test(process.argv[1])) {
  main().catch((error: unknown) => {
    console.error('K6_SUITE_FAIL:', error);
    process.exitCode = 1;
  });
}
