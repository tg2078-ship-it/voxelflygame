// Supplementary voxel traffic. Supplied 150-model exports remain unchanged.
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mkdir, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
class Reader {
    result;
    onloadend;
    readAsArrayBuffer(blob) {
        void blob.arrayBuffer().then((v) => {
            this.result = v;
            this.onloadend?.();
        });
    }
}
globalThis.FileReader = Reader;
const mat = new T.MeshStandardMaterial({ name: 'traffic_paint', vertexColors: true, roughness: 0.48, metalness: 0.22 });
const glass = new T.MeshStandardMaterial({ name: 'traffic_glass', vertexColors: true, roughness: 0.18, metalness: 0.55 });
const rubber = new T.MeshStandardMaterial({ name: 'traffic_rubber', vertexColors: true, roughness: 0.92 });
const light = new T.MeshStandardMaterial({ name: 'traffic_light', color: '#ffe3ad', emissive: '#ffe3ad', emissiveIntensity: 2 });
function box(parent, x, y, z, w, h, d, color, material = mat) {
    const g = new T.BoxGeometry(w, h, d),
        c = new T.Color(color),
        colors = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) {
        colors[i] = c.r;
        colors[i + 1] = c.g;
        colors[i + 2] = c.b;
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const mesh = new T.Mesh(g, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
}
function consolidate(root) {
    root.updateMatrixWorld(true);
    const nodes = [];
    root.traverse((n) => {
        if (n instanceof T.Group) nodes.push(n);
    });
    for (const node of nodes) {
        const children = node.children.filter((n) => n instanceof T.Mesh);
        const groups = new Map();
        for (const m of children) {
            const g = m.geometry.clone().applyMatrix4(m.matrix);
            const gs = groups.get(m.material) ?? [];
            gs.push(g);
            groups.set(m.material, gs);
            m.removeFromParent();
            m.geometry.dispose();
        }
        for (const [material, gs] of groups) {
            const geometry = mergeGeometries(gs, false);
            if (geometry) node.add(new T.Mesh(geometry, material));
            for (const g of gs) g.dispose();
        }
    }
}
function wheel(root, x, y, z, r = 0.34) {
    const pivot = new T.Group();
    pivot.name = 'wheel_' + root.children.length;
    pivot.position.set(x, y, z);
    root.add(pivot);
    box(pivot, 0, 0, 0, 0.2, r * 1.75, r * 1.75, '#182631', rubber);
    box(pivot, 0, 0, 0, 0.23, r * 0.8, r * 0.8, '#91a4ae');
    return pivot;
}
function car(lod) {
    const root = new T.Group();
    root.name = 'road_car';
    box(root, 0, 0.66, 0, 1.8, 0.55, 4.2, '#396c91');
    box(root, 0, 0.85, -1.62, 1.8, 0.24, 0.98, '#4c88ae');
    box(root, 0, 0.85, 1.53, 1.8, 0.21, 1.1, '#2f5273');
    box(root, 0, 1.08, 0.13, 1.55, 0.5, 1.95, '#8faeb9', glass);
    box(root, 0, 1.4, 0.23, 1.5, 0.17, 1.7, '#d8e1dd');
    box(root, 0, 0.57, -2.16, 1.75, 0.2, 0.18, '#82929a');
    box(root, 0, 0.58, 2.15, 1.75, 0.18, 0.17, '#52636e');
    for (const x of [-0.62, 0.62]) {
        box(root, x, 0.83, -2.11, 0.4, 0.19, 0.12, '#ffe5b5', light);
        box(root, x, 0.82, 2.11, 0.45, 0.18, 0.12, '#d25a47');
    }
    for (const x of [-0.88, 0.88]) for (const z of [-1.35, 1.35]) wheel(root, x, 0.4, z);
    if (lod === 1) {
        for (const x of [-0.8, 0.8]) {
            box(root, x, 1.13, -0.89, 0.28, 0.11, 0.28, '#344958');
            box(root, x, 0.9, 0.04, 0.1, 0.07, 0.24, '#d5d9d1');
            box(root, x, 0.9, 0.83, 0.1, 0.07, 0.24, '#d5d9d1');
        }
        for (let i = 0; i < 7; i++) box(root, -0.54 + i * 0.18, 0.58, -2.26, 0.09, 0.16, 0.035, '#172b39');
        for (const z of [-0.3, 0.67]) for (const x of [-0.46, 0.46]) box(root, x, 1.02, z, 0.49, 0.35, 0.44, '#273641');
        box(root, 0, 0.63, 2.25, 0.5, 0.18, 0.02, '#e3d5b9');
    }
    return root;
}
function train(lod) {
    const root = new T.Group();
    root.name = 'city_train';
    for (let car = 0; car < 3; car++) {
        const z = (car - 1) * 12.8;
        box(root, 0, 1.67, z, 3.0, 2.35, 12, '#dbe0dc');
        box(root, 0, 0.95, z, 3.04, 0.32, 12.1, '#468896');
        box(root, 0, 2.2, z, 3.05, 0.66, 10.7, '#44677c', glass);
        box(root, 0, 3.0, z, 3.1, 0.3, 11.8, '#718492');
        for (let n = 0; n < 8; n++)
            for (const x of [-1.54, 1.54]) box(root, x, 2.17, z - 4.8 + n * 1.3, 0.07, 0.72, 0.105, '#b8c9ca');
        for (const x of [-1.2, 1.2]) for (const end of [-3.8, 3.8]) wheel(root, x, 0.49, z + end, 0.42);
        if (lod === 1) {
            for (const n of [-3.8, 3.8]) {
                box(root, 0, 3.23, z + n, 2.15, 0.23, 1.2, '#596975');
                for (let slot = 0; slot < 5; slot++) box(root, -0.84 + slot * 0.42, 3.36, z + n, 0.19, 0.025, 1.05, '#263e4b');
            }
            for (const x of [-1.56, 1.56])
                for (const end of [-3.6, 3.6]) {
                    box(root, x, 1.72, z + end, 0.07, 1.6, 0.78, '#8fa9b0');
                    box(root, x, 1.91, z + end, 0.09, 0.52, 0.62, '#294b61', glass);
                }
        }
    }
    box(root, 0, 1.98, -18.1, 2.8, 1.0, 0.1, '#345b70', glass);
    for (const x of [-0.94, 0.94]) box(root, x, 1.24, -18.23, 0.38, 0.28, 0.12, '#ffe4a4', light);
    for (const z of [-6.4, 6.4]) box(root, 0, 1.12, z, 1.8, 1.45, 0.73, '#3e4e5b');
    return root;
}
// Flying in a shallow staggered wedge. The leading bird carries a red
// postman's neckerchief in the detailed model. Each row is metres, roll,
// yaw, body scale. The order also controls the delay in the wingbeat.
const gulls = [
    [0, 0, -2.4, 0, 0, 1],
    [-1.61, 0.62, -1.126, -0.138, 0.067, 0.93],
    [1.784, -0.503, -0.69, 0.111, -0.092, 0.97],
    [-2.881, 0.123, 0.62, 0.181, 0.127, 0.87],
    [3.022, 0.243, 1.056, -0.191, -0.13, 0.884],
    [-1.269, -0.652, 1.798, 0.126, 0.083, 0.779],
    [0.572, 0.969, 2.153, -0.058, -0.046, 0.856],
];
function flock(lod) {
    const root = new T.Group();
    root.name = 'bird_flock';
    const fine = lod === 1;
    for (const [i, [x, y, z, bank, yaw, scale]] of gulls.entries()) {
        const bird = new T.Group();
        bird.name = 'gull_' + i;
        bird.position.set(x, y, z);
        bird.rotation.set(0, yaw, bank);
        bird.scale.setScalar(scale);
        root.add(bird);
        const white = '#fff4d9',
            dark = '#192b3c',
            wingTip = i === 5 ? '#714c40' : '#314765';
        const mantle = ['#7393a7', '#8a9eaf', '#a8bcc3', '#507887', '#567991', '#b79877', '#7e9aab'][i];
        const beak = i === 5 ? '#ce8259' : '#ffaa34';
        // Narrow keel, stepped throat, eyes under the brow and a forked tail.
        box(bird, 0, 0.008, 0.033, 0.361, 0.299, 0.844, white);
        box(bird, 0, 0.122, 0.079, 0.352, 0.119, 0.713, mantle);
        box(bird, 0, 0.208, -0.373, 0.342, 0.324, 0.404, white);
        box(bird, 0, 0.179, -0.646, 0.178, 0.112, 0.246, beak);
        if (fine) {
            box(bird, 0, -0.129, 0.026, 0.248, 0.122, 0.599, '#cedadc');
            box(bird, 0, 0.362, -0.387, 0.253, 0.085, 0.291, i === 3 ? mantle : white);
            box(bird, 0, 0.121, -0.598, 0.141, 0.068, 0.179, '#ee7430');
            box(bird, 0, 0.143, -0.759, 0.155, 0.087, 0.059, '#db4820');
            box(bird, 0, 0.041, 0.492, 0.263, 0.116, 0.282, '#abc1cd');
        }
        for (const side of [-1, 1]) {
            box(bird, side * 0.167, 0.252, -0.494, 0.075, 0.082, 0.089, dark);
            box(bird, side * 0.14, 0.057, 0.572, 0.237, 0.066, 0.304, mantle).rotation.y = side * 0.206;
            if (fine) {
                box(bird, side * 0.205, 0.275, -0.514, 0.016, 0.025, 0.028, white);
                box(bird, side * 0.167, 0.061, 0.711, 0.227, 0.072, 0.123, wingTip).rotation.y = side * 0.206;
                box(bird, side * 0.109, -0.089, 0.438, 0.066, 0.052, 0.195, beak);
                box(bird, side * 0.127, -0.116, 0.536, 0.094, 0.052, 0.101, '#ef7536');
            }
            const wing = new T.Group();
            wing.name = 'wing_' + i + '_' + side;
            wing.position.set(side * 0.151, 0.094, -0.067);
            bird.add(wing);
            box(wing, side * 0.192, 0.034, 0.035, 0.418, 0.155, 0.55, mantle).rotation.z = side * 0.168;
            box(wing, side * 0.517, 0.066, 0.033, 0.37, 0.122, 0.468, mantle);
            box(wing, side * 0.785, 0.038, 0.111, 0.334, 0.088, 0.398, wingTip).rotation.y = -side * 0.269;
            box(wing, side * 0.975, -0.008, 0.226, 0.213, 0.074, 0.268, wingTip);
            if (fine) {
                box(wing, side * 0.469, 0.082, -0.208, 0.376, 0.099, 0.077, white);
                for (let j = 0; j < 6; j++) {
                    const tip = j > 2;
                    const span = 0.306 + j * 0.132;
                    const trailing = 0.311 + Math.max(j - 2, 0) * 0.045;
                    box(
                        wing,
                        span * side,
                        0.007 - j * 0.01,
                        trailing,
                        0.136,
                        0.062,
                        tip ? 0.341 : 0.216,
                        tip ? wingTip : '#ccdddc'
                    ).rotation.y = side * 0.176;
                    if (tip)
                        box(wing, (span + 0.017) * side, 0.008 - j * 0.01, trailing + 0.152, 0.107, 0.07, 0.09, white).rotation.y =
                            side * 0.176;
                }
            }
        }
        // Bake the seven rigid bodies into a single draw while retaining
        // fourteen independent wing pivots in their local frames.
        for (const child of [...bird.children]) if (child.isMesh) root.attach(child);
    }
    return root;
}
function track(lod) {
    const root = new T.Group();
    root.name = 'rail_track';
    const fine = lod === 1;
    // 12 m section. Half-pitch at both ends, continuous rails and conduit.
    box(root, 0, 0.021, 0, 3.16, 0.088, 12, '#424d54');
    for (const side of [-1, 1]) {
        const x = side * 0.9;
        box(root, x, 0.251, 0, 0.093, 0.199, 12, '#754730');
        box(root, x, 0.34, 0, 0.166, 0.074, 12, '#bac9cc');
        box(root, x, 0.154, 0, 0.28, 0.078, 12, '#515967');
        box(root, 1.49 * side, 0.083, 0, 0.119, 0.105, 12, '#202f3c');
        if (fine) box(root, 1.49 * side, 0.127, 0, 0.058, 0.057, 12, '#b47839');
    }
    for (let i = 0; i < 16; i++) {
        const z = -6 + (i + 0.5) * 0.75;
        box(root, 0, 0.056, z, 2.731, 0.148, 0.266, ['#80684e', '#876549', '#715641', '#684f45'][i % 4]);
        if (fine) {
            for (let j = 0; j < 9; j++) {
                const x = (j - 4) * 0.339;
                const r = (7 * i + j * 13) % 11;
                box(
                    root,
                    x,
                    0.069,
                    z + (i === 15 ? -0.33 : 0.33),
                    0.273 + 0.006 * r,
                    0.029 + r * 0.004,
                    0.271 + r * 0.008,
                    ['#5b656e', '#696e78', '#404f54', '#535660', '#7f7870'][r % 5]
                ).rotation.y = Math.sin(j * 19 + i * 7) * 0.196;
            }
            for (const s of [-1, 1]) {
                box(root, 0.9 * s, 0.139, z, 0.613, 0.062, 0.214, '#374351');
                box(root, 1.482 * s, 0.146, z, 0.192, 0.084, 0.105, '#708387');
                for (const pad of [-1, 1]) box(root, (0.9 + 0.209 * pad) * s, 0.186, z, 0.096, 0.107, 0.099, '#a6aba7');
            }
        }
    }
    return root;
}
function rotationTrack(name, axis, times, angles) {
    const values = [];
    for (const angle of angles) values.push(...new T.Quaternion().setFromAxisAngle(axis, angle).toArray());
    return new T.QuaternionKeyframeTrack(name + '.quaternion', times, values);
}
function clips(root) {
    const result = [];
    root.traverse((n) => {
        if (n.name.startsWith('wheel_'))
            result.push(
                new T.AnimationClip(n.name + '_spin', 1, [
                    rotationTrack(
                        n.name,
                        new T.Vector3(1, 0, 0),
                        [0, 0.25, 0.5, 0.75, 1],
                        [0, -Math.PI / 2, -Math.PI, -Math.PI * 1.5, -Math.PI * 2]
                    ),
                ])
            );
        if (n.name.startsWith('wing_')) {
            const [, index, hand] = n.name.split('_').map(Number);
            // Match both wings. Slightly different rates and a longer glide stop
            // the whole flock snapping to the same pose every few seconds.
            const duration = 0.79 + ((index * 3) % 7) * 0.053;
            const beats = 24;
            const times = [],
                angles = [];
            for (let i = 0; i <= beats; i++) {
                const phase = (i / beats - index * 0.107) * Math.PI * 2;
                const crest = Math.sin(phase);
                times.push(i * duration);
                angles.push(hand * ((0.468 + 0.019 * (index % 3)) * crest + 0.103 * Math.sin(2 * phase - 0.738) + 0.104));
            }
            result.push(
                new T.AnimationClip(n.name + '_flap', duration, [rotationTrack(n.name, new T.Vector3(0, 0, 1), times, angles)])
            );
        }
    });
    return result;
}
const assets = [];
for (const [id, factory, title] of [
    ['road_car', car, 'Voxel road car'],
    ['city_train', train, 'Voxel commuter train'],
    ['bird_flock', flock, 'Voxel gull flock'],
    ['rail_track', track, 'Voxel railway track'],
]) {
    const directory = 'public/models/traffic/' + id;
    await mkdir(directory, { recursive: true });
    let meta;
    for (const lod of [1, 2]) {
        const root = factory(lod);
        root.updateMatrixWorld(true);
        const bounds = new T.Box3().setFromObject(root),
            size = bounds.getSize(new T.Vector3()),
            animations = clips(root);
        consolidate(root);
        const glb = await new GLTFExporter().parseAsync(root, { binary: true, animations });
        await writeFile(directory + '/' + id + '_lod' + lod + '.glb.gz', gzipSync(Buffer.from(glb), { level: 9 }));
        if (lod === 1)
            meta = {
                id,
                title,
                category: 'traffic',
                exports: {
                    lod1: '/models/traffic/' + id + '/' + id + '_lod1.glb.gz',
                    lod2: '/models/traffic/' + id + '/' + id + '_lod2.glb.gz',
                },
                bounds: { min: bounds.min.toArray(), max: bounds.max.toArray(), size: size.toArray() },
                sockets: {},
                animations: animations.map((a) => ({
                    name: a.name,
                    duration: a.duration,
                    autoplay: true,
                    targets: a.tracks.map((t) => t.name.split('.')[0]),
                })),
                moving: animations.length > 0,
                clearances: [],
                proxy: '/models/proxies/' + id + '.json',
            };
    }
    if (id === 'bird_flock') {
        meta.bounds.min[1] -= 0.86;
        meta.bounds.max[1] += 0.86;
        meta.bounds.size[1] += 1.72;
    }
    const c = meta.bounds.min.map((v, i) => (v + meta.bounds.max[i]) / 2);
    const proxy = {
        schema: 1,
        id,
        sourceBoxes: 1,
        sourceDynamicBoxes: 0,
        static: [{ c, s: meta.bounds.size, zone: id === 'bird_flock' ? 'minor' : 'body' }],
        dynamic: [],
        clearances: [],
        coverage: { staticVolume: 1, method: 'hand-authored traffic hull' },
    };
    if (id === 'bird_flock') {
        const bodies = gulls.map(([x, y, z, bank, yaw, scale]) => ({
            c: [x, y + 0.06 * scale, z],
            s: [0.52 * scale, 0.467 * scale, 1.163 * scale],
            zone: 'minor',
        }));
        proxy.sourceBoxes = bodies.length;
        proxy.static = bodies;
        proxy.coverage.method = 'individual gull bodies, excludes wings';
    }
    await writeFile('public/models/proxies/' + id + '.json', JSON.stringify(proxy));
    assets.push(meta);
}
await writeFile(
    'public/models/traffic-catalog.json',
    JSON.stringify({ schema: 1, encoding: 'gzip', units: 'm', up: '+Y', forward: '-Z', assets })
);
console.log('Created four supplementary voxel traffic models.');
