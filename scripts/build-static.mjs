import { indexEventAudio } from './index-event-audio.mjs';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

indexEventAudio();
const root = fileURLToPath(new URL('../', import.meta.url));
const client = path.join(root, 'dist/client');
const output = path.join(root, 'dist-static');
const base = process.env.AIRRUN_BASE_PATH || '/';
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) throw Error('AIRRUN_BASE_PATH must be a root or slash-delimited project path.');
// Reuse the validated hosting delivery: all 22 aircraft, 403 models and motions.
if (!existsSync(path.join(client, 'models/catalog.json'))) throw Error('Run npm run build before building the standalone site.');
const delivery = JSON.parse(readFileSync(path.join(client, 'models/catalog.json'), 'utf8'));
if (delivery.assets.length !== 403 || !delivery.delivery?.allCollisionModelsPreserved) throw Error('Missing validated model delivery.');
const traffic = JSON.parse(readFileSync(path.join(client, 'models/traffic-catalog.json'), 'utf8')).assets;
if (traffic.length !== 4 || traffic.some(model => !existsSync(path.join(client, model.exports.lod1)))) throw Error('Missing traffic delivery.');
const dioramas = JSON.parse(readFileSync(path.join(client, 'models/diorama-catalog.json'), 'utf8')).assets;
if (dioramas.length !== 24 || dioramas.some(model => [...Object.values(model.exports), model.proxy].some(url => !existsSync(path.join(client, url))))) {
    throw Error('Missing diorama model delivery.');
}
await build({
    configFile: false,
    root: path.join(root, 'standalone'),
    base,
    publicDir: false,
    plugins: [react()],
    resolve: { alias: { 'next/image': path.join(root, 'standalone/image.tsx') } },
    css: { postcss: { plugins: [] } },
    build: { outDir: output, emptyOutDir: true, target: 'es2022' },
});
for (const item of readdirSync(path.join(root, 'public'), { withFileTypes: true })) {
    const built = path.join(item.name==='audio' ? path.join(root,'public') : client, item.name);
    if (!existsSync(built)) throw Error('Missing public delivery: ' + item.name);
    cpSync(built, path.join(output, item.name), { recursive: true });
}
// Pages has enough space to keep the master meshes. The streaming catalogue
// keeps the smaller flight LODs, including its original collision bounds.
let galleryBytes = 0, galleryMasters = 0;
if (process.env.AIRRUN_ARCHIVE_DETAIL !== 'compact') {
    const source = JSON.parse(readFileSync(path.join(root, 'public/models/catalog.json'), 'utf8'));
    const masters = new Map(source.assets.map(asset => [asset.id, asset]));
    for (const asset of delivery.assets) {
        if (asset.sourceLods.lod0 !== 1) continue;
        const original = masters.get(asset.id);
        const file = original.exports.lod0;
        for (const field of ['textureHashesByLod', 'animationsByLod']) {
            if (JSON.stringify(original[field].lod0) !== JSON.stringify(asset[field].lod0))
                throw Error('Incompatible gallery ' + field + ' for ' + asset.id);
        }
        cpSync(path.join(root, 'public', file), path.join(output, file));
        asset.exhibit = { file, bounds: original.lodBounds.lod0 };
        galleryBytes += statSync(path.join(output, file)).size;
        galleryMasters++;
    }
    writeFileSync(path.join(output, 'models/catalog.json'), JSON.stringify(delivery));
}
writeFileSync(path.join(output, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/models/*\n  Cache-Control: public, max-age=3600\n/index.html\n  Cache-Control: no-cache\n');
const files = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
const all = files(output), largest = Math.max(...all.map(p => statSync(p).size));
if (all.length > 20000 || largest > 25 * 1024 * 1024) throw Error('Cloudflare Pages CLI limits exceeded.');
mkdirSync(path.join(root, 'docs/validation'), { recursive: true });
const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const report = { version: manifest.version, type: 'standalone-static', requiresServer: false, basePath: base, files: all.length, bytes: all.reduce((n,p)=>n+statSync(p).size,0), largestFileBytes: largest, models: delivery.assets.length, dioramaModels: dioramas.length, aircraft: delivery.delivery.highestNativeDetailAircraft, clips: delivery.delivery.clips, cloudflareWranglerLimitsPassed: true, dashboardDragDropSupported: all.length <= 1000 };
report.galleryMasters = galleryMasters;
report.galleryBytes = galleryBytes;
report.fullDetailModels = delivery.assets.filter(asset => asset.exhibit || asset.sourceLods.lod0 === 0).length + dioramas.length + traffic.length;
report.trafficModels = traffic.length;
if (report.bytes > 1_000_000_000) throw Error('GitHub Pages site limit exceeded.');
writeFileSync(path.join(root, 'docs/validation/static-delivery.json'), JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
