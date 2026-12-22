// Optional WebGL regression. Run node scripts/check-bloom.mjs with Playwright
// and Chromium installed. Uses real RGBA16F buffers, not a JS shader mock.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { build } from 'vite';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const bundle = await build({
    configFile: false, publicDir: false, logLevel: 'error',
    build: { write: false, target: 'es2022', lib: { entry: 'tests/bloom-stage.mjs', formats: ['iife'], name: 'BloomTest' } }
});
const browser = await chromium.launch({
    executablePath: process.env.AIRRUN_CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addScriptTag({ content: [bundle].flat()[0].output.find(c => c.isEntry).code });
    const results = await page.evaluate(() => window.bloomResults);
    assert.deepEqual(errors, []);
    assert.equal(results.length, 6);
    for (const result of results) {
        assert.equal(result.glError, 0);
        assert.ok(result.min > 50, JSON.stringify(result));
        assert.ok(result.max > 235, 'Valid highlights must still render');
    }
    console.table(results);
} finally {
    await browser.close();
}
