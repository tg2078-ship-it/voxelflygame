// Optional art tool. npm run forge:gallery -- id1 id2 @coastal
// Requires local Playwright and Chromium. Releases use the committed WebPs.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'public');
const output = process.env.AIRRUN_PORTRAITS || path.join(source, 'atelier/portraits');
const width = Number(process.env.AIRRUN_PORTRAIT_WIDTH ?? 576);
if (width % 16 || width < 320 || width > 3840) throw Error('Portrait width must be a multiple of 16 (320–3840)');
const filter = new Set(process.argv.slice(2));
const bundle = await build({
    configFile: false,
    root,
    publicDir: false,
    logLevel: 'error',
    build: { write: false, target: 'es2022', rolldownOptions: { input: path.join(root, 'scripts/portrait-stage.mjs') } },
});
const scripts = new Map(),
    chunks = bundle.output.filter((file) => file.type === 'chunk');
for (const file of chunks) scripts.set('/' + file.fileName, file.code);
const entry = chunks.find((chunk) => chunk.isEntry).fileName;
const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost').pathname;
    if (url === '/') {
        res.setHeader('Content-Type', 'text/html');
        res.end('<link rel="icon" href="data:,"><script type="module" src="/' + entry + '"></script>');
    } else if (scripts.has(url)) {
        res.setHeader('Content-Type', 'text/javascript');
        res.end(scripts.get(url));
    } else if (
        /^\/(?:models|flight-fleet|atelier)\/[A-Za-z0-9_./-]+$/.test(url) &&
        !url.includes('..') &&
        fs.existsSync(path.join(source, url))
    ) {
        fs.createReadStream(path.join(source, url)).pipe(res);
    } else {
        res.writeHead(404);
        res.end();
    }
});
fs.mkdirSync(output, { recursive: true });
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
    const exe = process.env.AIRRUN_CHROMIUM || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
    browser = await chromium.launch({
        executablePath: exe,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
    });
    let page;
    const errors = [];
    async function open() {
        await page?.close();
        page = await browser.newPage();
        page.on('pageerror', (e) => {
            errors.push(e.message);
            console.error(e.message);
        });
        page.on('console', (msg) => {
            if (msg.type() === 'error') {
                errors.push(msg.text());
                console.error(msg.text());
            }
        });
        await page.goto('http://127.0.0.1:' + server.address().port + '/');
        await page.waitForFunction(() => !!window.registry, null, { timeout: 60000 });
    }
    await open();
    const models = await page.evaluate(() => window.registry);
    const batch = models.filter(({ id, category }) => !filter.size || filter.has(id) || filter.has('@' + category));
    if (models.length !== 431 || !batch.length) throw Error('Unexpected model count or invalid selection');
    let bytes = 0,
        count = 0;
    for (const { id } of batch) {
        // Reclaim context-specific browser memory during very large exports.
        if (count && count % 85 === 0) await open();
        const data = Buffer.from(await page.evaluate((args) => window.captureExhibit(...args), [id, width]), 'base64');
        if (errors.length || data.length < 500 || data.toString('ascii', 8, 12) !== 'WEBP') throw Error('Invalid render: ' + id);
        fs.writeFileSync(path.join(output, id + '.webp'), data);
        bytes += data.length;
        console.log(++count + '/' + batch.length, id, data.length);
    }
    console.log({ count, bytes });
} finally {
    await browser?.close();
    server.close();
}
