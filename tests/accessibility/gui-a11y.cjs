const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;

(async () => {
  const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3000';
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    const response = await page.goto(baseURL, { waitUntil: 'networkidle', timeout: 30000 });
    if (!response || !response.ok()) throw new Error('GUI_HTTP_NOT_OK');
    const bodyText = (await page.locator('body').innerText()).trim();
    if (bodyText.length < 20) throw new Error('GUI_CONTENT_MISSING_OR_BLANK');
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    const violations = axe.violations.map(v => ({
      id: v.id, impact: v.impact, help: v.help,
      nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary }))
    }));
    const blocking = violations.filter(v => ['critical', 'serious'].includes(v.impact));
    await page.keyboard.press('Tab');
    const keyboard = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return { passed: false };
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { passed: rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none',
        tag: el.tagName, role: el.getAttribute('role'), label: el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') };
    });
    const report = { schema: 'vuc.gui-accessibility.v1', url: baseURL, timestamp: new Date().toISOString(),
      standard: 'WCAG 2.2 AA automated axe-core scan',
      axe: { violations, passes: axe.passes.length, incomplete: axe.incomplete.length },
      keyboardFirstTab: keyboard, pageErrors: errors };
    require('node:fs').mkdirSync('reports/accessibility', { recursive: true });
    require('node:fs').writeFileSync('reports/accessibility/gui-a11y.json', JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
    if (!keyboard.passed) throw new Error('KEYBOARD_FIRST_TAB_FAILED');
    if (blocking.length) throw new Error('WCAG_SERIOUS_OR_CRITICAL_VIOLATIONS: ' + blocking.length);
    if (errors.length) throw new Error('BROWSER_RUNTIME_ERRORS: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(error => { console.error('VUC_GUI_ACCESSIBILITY_FAIL', error); process.exitCode = 1; });
