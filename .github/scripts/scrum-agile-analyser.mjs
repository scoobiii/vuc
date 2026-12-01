import fs from 'node:fs';

const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const pr = event.pull_request;
const report = { schema: 'vuc.scrum-agile-analysis.v1', timestamp: new Date().toISOString(),
  mode: pr ? (pr.draft ? 'draft-advisory' : 'ready-for-review-gate') : 'push',
  status: 'PASS', checks: [], recommendations: [] };

if (!pr) {
  report.checks.push({ id: 'pull-request-context', status: 'NOT_APPLICABLE' });
} else {
  const title = pr.title || '';
  const body = pr.body || '';
  const requirements = [
    ['problem', /problem|context|problema|contexto/i, 'Describe the problem and user impact.'],
    ['acceptance', /acceptance criteria|criteria of acceptance|critérios de aceite/i, 'Add testable acceptance criteria.'],
    ['tests', /test plan|tests|testes|plano de teste/i, 'List exact tests and expected results.'],
    ['accessibility', /accessibility|a11y|acessibilidade/i, 'State accessibility impact and evidence, or N/A with reason.'],
    ['risk', /risk|rollback|risco|reversão/i, 'Document risks and rollback/recovery plan.']
  ];
  report.checks.push({ id: 'conventional-title',
    status: /^(feat|fix|docs|test|build|ci|refactor|perf|chore|revert)(\([\w./-]+\))?: .{8,}$/.test(title) ? 'PASS' : 'WARN',
    detail: title });
  for (const [id, regex, recommendation] of requirements) {
    const passed = regex.test(body);
    report.checks.push({ id: 'pr-' + id, status: passed ? 'PASS' : 'WARN' });
    if (!passed) report.recommendations.push(recommendation);
  }
  const labels = (pr.labels || []).map(label => typeof label === 'string' ? label : label.name);
  report.checks.push({ id: 'ownership-label',
    status: labels.some(label => /^(area:|team:|owner:)/i.test(label)) ? 'PASS' : 'WARN', detail: labels });
  const warnings = report.checks.filter(check => check.status === 'WARN');
  if (pr.draft) report.recommendations.push('Draft PR: advisory only; resolve warnings before review.');
  else if (warnings.length) report.status = 'FAIL';
}
fs.mkdirSync('reports/agile', { recursive: true });
fs.writeFileSync('reports/agile/scrum-agile-analysis.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (report.status === 'FAIL') process.exitCode = 1;
