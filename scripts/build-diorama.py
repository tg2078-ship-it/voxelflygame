"""Export the air route's authored diorama landmarks as compact vertex-color GLBs."""
from itertools import product
from postcard_art import render
from postal_landmarks import LANDMARKS
import json
import math
from pathlib import Path
import struct

ROOT = Path(__file__).resolve().parents[1] / 'public' / 'models'
STONE = '#727c78'
DARK = '#293d42'
IVORY = '#d9ccb0'
TIMBER = '#5e4033'
TEAL = '#4d7779'
RUST = '#ad644a'


class Model:
    def __init__(self):
        self.parts = []

    def box(self, xyz, size, color, detail=False):
        self.parts.append((xyz, size, color, detail))

    def pilings(self, xs, zs, height, color):
        for x, z in product(xs, zs):
            self.box((x, height / 2, z), (.8, height, .8), color)

    def brick_strip(self, center, width, y, z, color):
        for i in range(int(width * 2)):
            self.box((center + i / 2 + .25 - width / 2, y + (i % 3) * .06, z), (.46, .16, .12), color, True)


def breakwater(m):
    for x, height, depth, c in [(-2.4, .65, 7, DARK), (-1.9, 1.2, 6, STONE), (-1.2, 1.75, 5, STONE), (.9, 2.05, 4.5, IVORY)]:
        m.box((x, height / 2, 0), (10 - abs(x), height, depth), c)
    for i, x in enumerate(range(-4, 5)):
        m.box((x, .48 + (i % 3) * .18, -2.9 + (i % 2) * .35), (1.15, .94, 1.25), [STONE, DARK, TEAL][i % 3], True)
    m.box((4.1, 3.1, .15), (.96, 2.1, .96), IVORY)
    m.box((4.1, 3.6, .15), (1.03, .48, 1.03), RUST)
    m.box((4.1, 4.25, .15), (1.18, .23, 1.18), DARK)
    m.box((4.1, 4.45, .15), (.60, .24, .60), '#edbb68')
    for x in (-3, -1, 1, 3):
        m.box((x, 2.25, -1.8), (.23, .42, .23), DARK, True)


def fishmarket(m):
    m.pilings((-4.5, 0, 4.5), (-2.7, 2.7), 1.3, TIMBER)
    m.box((0, 1.43, 0), (10.5, .3, 6.6), '#9c866a')
    m.pilings((-4.5, -.6, 3.9), (-2, 1.6), 4.2, TIMBER)
    m.box((0, 3.0, 1.65), (8.8, 2.7, .28), IVORY)
    for row in range(6):
        m.box((-.35, 4.2 + row * .27, 0), (10.4 - row * .15, .34, 6.1 - row * .90), TEAL if row % 3 else DARK)
    for i, x in enumerate((-3.2, -.4, 2.4, 4.2)):
        m.box((x, 1.89, -1.14), (1.58, .52, .9), RUST if i == 1 else IVORY)
        for lane in (-.32, .30):
            m.box((x + lane, 2.17, -1.14), (.36, .18, .60), ['#789b9c', '#caa46f'][i % 2], True)
    m.box((-.4, 3.47, -2.04), (3.6, .5, .20), DARK)
    for x in (-1.4, -.7, 0, .7):
        m.box((x, 3.46, -2.17), (.32, .22, .07), IVORY, True)


def mill(m):
    m.box((-1.1, .65, .3), (6.8, 1.30, 5), STONE)
    m.box((-1.1, 2.25, .3), (6, 2.5, 4.5), IVORY)
    for i in range(7):
        m.box((-1.1, 3.55 + i * .26, .3), (7.2, .32, 5.5 - i * .68), TIMBER if i % 2 else RUST)
    m.box((-.35, 2, -2.01), (1.24, 2.45, .20), TIMBER)
    m.box((-2.65, 2.76, -2.02), (1.12, 1.15, .22), DARK)
    for x in (-3.03, -2.65, -2.27):
        m.box((x, 2.76, -2.15), (.11, 1.13, .10), TIMBER, True)
    for i in range(16):
        angle = i * math.tau / 16
        x, y = 3.3 + 1.5 * math.cos(angle), 1.88 + 1.5 * math.sin(angle)
        m.box((x, y, .95), (.70, .61, .63), TIMBER)
        m.box((x, y, 1.3), (.46, .40, .10), '#a67c59', True)
    m.box((3.3, 1.88, .96), (3.18, .33, .3), TIMBER)
    m.box((3.3, 1.88, .96), (.36, 3.15, .3), TIMBER)
    for x in (1.5, 5.2):
        m.box((x, .31, -.7), (.46, .62, 7.8), STONE)
    m.box((3.35, .13, -.7), (3.25, .22, 7.8), TEAL)


def canopy(m):
    m.box((0, .25, 0), (7.5, .5, 14), STONE)
    m.pilings((-2.15, 2.15), (-5.55, 0, 5.55), 4.8, DARK)
    for i in range(5):
        for side in (-1, 1):
            m.box((side * (.42 + i * .83), 5.28 - i * .24, 0), (.91, .31, 14.25), '#628b90' if i < 4 else DARK)
    for z in (-5.8, 0, 5.8):
        m.box((0, 4.85, z), (7, .28, .25), DARK)
        m.box((0, 3.9, z), (2.58, .4, .24), '#b89c67')
    for z in (-4, -1.4, 1.2, 4):
        m.box((2.8, .88, z), (.62, .25, 1.18), TIMBER, True)
        m.box((-3.42, .53, z), (.17, .06, 1.6), '#d9a55c', True)


def hanok(m):
    for x in (-4.2, 4.2):
        m.box((x, .25, 0), (4.3, .5, 1.2), STONE)
        m.box((x, 1.4, 0), (4.2, 1.8, .79), IVORY)
        for j in range(4):
            m.box((x, 2.4 + j * .16, 0), (4.45 - j * .11, .20, 1.55 - j * .32), DARK)
        for y in (.72, 1.02, 1.35):
            m.brick_strip(x, 4, y, -.42, '#9e9179')
    m.pilings((-1.85, 1.85), (-.48, .48), 4.32, RUST)
    m.box((0, .18, 0), (4.25, .35, 2.3), STONE)
    m.box((0, 3.85, 0), (4.5, .42, 1.63), TEAL)
    m.box((0, 3.59, 0), (3.4, .22, 1.45), TIMBER)
    for j in range(7):
        m.box((0, 4.02 + j * .22, 0), (5.6 - j * .17, .26, 4.4 - j * .56), DARK)
    for x in (-2.64, 2.64):
        for z in (-1.87, 1.87):
            m.box((x, 4.18, z), (.52, .30, .50), DARK)
    for x in (-1.5, -.75, 0, .75, 1.5):
        m.box((x, 3.83, -.85), (.26, .19, .10), '#9aa983', True)


def river_steps(m):
    for i in range(7):
        height = .36 * (i + 1)
        m.box((0, height / 2, -3 + i), (10.6, height, 1.04), IVORY if i % 3 == 0 else STONE)
        for x in (-5, 5):
            m.box((x, height + .19, -3 + i), (.48, .32, 1.22), DARK, True)
    for x in (-3.9, -1.95, 0, 1.95, 3.9):
        m.box((x, 2.91, 3), (.18, .82, .18), DARK)
    m.box((0, 3.31, 3), (8.1, .15, .15), DARK)
    m.box((0, 2.95, 3), (8.1, .10, .10), DARK, True)


def observatory(m):
    m.pilings((-2.7, 2.7), (-1.75, 1.75), 1.25, DARK)
    for i in range(5):
        m.box((0, 1.4 + .52 * i, .15), (7.6 - .37 * abs(2 - i), .56, 4.7 - .35 * abs(2 - i)), IVORY if i != 1 else '#bd7248')
    for x in (-2.15, -1.06, 1.08, 2.15):
        m.box((x, 2.62, -2.23), (.84, .73, .22), DARK)
        m.box((x, 2.67, -2.36), (.62, .50, .05), '#87b3bb', True)
    m.box((-.6, 4.02, .9), (.25, 1.38, .25), DARK)
    m.box((-.6, 4.72, .9), (2.1, .18, .78), TEAL)
    m.box((-.6, 4.94, .98), (1.55, .28, .63), '#88aabb')
    for i in range(5):
        m.box((0, .18 + .15 * i, -4.15 + i * .35), (1.7, .36 + .30 * i, .43), STONE)


def trestle(m):
    m.box((0, 8.05, 0), (18.1, .65, 3.65), TIMBER)
    for x in (-8.4, -4.9, 0, 4.9, 8.4):
        m.box((x, .55, 0), (1.7, 1.1, 3.6), STONE)
        for z in (-1.27, 1.27):
            m.box((x, 4.45, z), (.74, 6.8, .77), RUST)
        for y in (2.43, 5.08, 6.91):
            m.box((x, y, 0), (1.05, .35, 3.2), TIMBER)
    for mid in (-6.5, -2.5, 2.5, 6.5):
        for z in (-1.31, 1.31):
            for step in range(7):
                for side in (-1, 1):
                    m.box((mid + side * (step - 3) * .47, 2.57 + .70 * step, z), (.61, .82, .41), RUST, True)
            m.box((mid, 5.08, z), (4.43, .36, .45), TIMBER)
    for z in (-.65, .65):
        m.box((0, 8.51, z), (18.16, .14, .18), DARK)
    for x in range(-8, 9):
        m.box((x, 8.39, 0), (.44, .18, 2.1), '#98775b', True)


MODELS = [
    ('diorama_breakwater', '계단형 방파제', 'coastal', breakwater),
    ('diorama_fishmarket', '어시장 하역장', 'coastal', fishmarket),
    ('diorama_mill', '산촌 수로 제분소', 'village', mill),
    ('diorama_canopy', '철도역 캐노피', 'city', canopy),
    ('diorama_hanok', '한옥 담장과 협문', 'korean_landmarks', hanok),
    ('diorama_river_steps', '한강 수변 계단', 'korean_landmarks', river_steps),
    ('diorama_observatory', '빙하 관측소', 'snow_ice', observatory),
    ('diorama_trestle', '협곡 철교', 'desert_canyon', trestle),
]

FACES = [((1, 0, 0), (1, 3, 7, 5)), ((-1, 0, 0), (0, 4, 6, 2)),
         ((0, 1, 0), (2, 6, 7, 3)), ((0, -1, 0), (0, 1, 5, 4)),
         ((0, 0, 1), (4, 5, 7, 6)), ((0, 0, -1), (0, 2, 3, 1))]


def linear(value):
    value /= 255
    return value / 12.92 if value < .04045 else ((value + .055) / 1.055) ** 2.4


def export(parts, path):
    positions, normals, colors, indices = [], [], [], []
    for xyz, size, color, _ in parts:
        corners = [tuple(xyz[i] + size[i] * signed[i] / 2 for i in range(3))
                   for signed in ((-1, -1, -1), (1, -1, -1), (-1, 1, -1), (1, 1, -1),
                                  (-1, -1, 1), (1, -1, 1), (-1, 1, 1), (1, 1, 1))]
        rgb = tuple(linear(int(color[i:i + 2], 16)) for i in (1, 3, 5))
        for normal, face in FACES:
            offset = len(positions)
            positions.extend(corners[i] for i in face)
            normals.extend([normal] * 4)
            colors.extend([rgb] * 4)
            indices.extend(offset + i for i in (0, 1, 2, 0, 2, 3))
    lo = [round(min(p[i] for p in positions), 5) for i in range(3)]
    hi = [round(max(p[i] for p in positions), 5) for i in range(3)]
    bounds = {'min': lo, 'max': hi, 'size': [round(b - a, 5) for a, b in zip(lo, hi)]}
    buffers = [b''.join(struct.pack('<3f', *v) for v in values) for values in (positions, normals, colors)]
    buffers.append(struct.pack(f'<{len(indices)}H', *indices))
    views, offset = [], 0
    for index, block in enumerate(buffers):
        views.append({'buffer': 0, 'byteOffset': offset, 'byteLength': len(block), 'target': 34963 if index == 3 else 34962})
        offset += len(block)
    accessors = [{'bufferView': i, 'componentType': 5126, 'count': len(positions), 'type': 'VEC3'} for i in range(3)]
    accessors[0].update(min=lo, max=hi)
    accessors.append({'bufferView': 3, 'componentType': 5123, 'count': len(indices), 'type': 'SCALAR'})
    data = {'asset': {'version': '2.0', 'generator': 'VOXEL AIRRUN'}, 'scene': 0,
            'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}],
            'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'COLOR_0': 2}, 'indices': 3, 'material': 0}]}],
            'materials': [{'pbrMetallicRoughness': {'metallicFactor': .02, 'roughnessFactor': .88}}],
            'buffers': [{'byteLength': offset}], 'bufferViews': views, 'accessors': accessors}
    js = json.dumps(data, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    binary = b''.join(buffers)
    path.write_bytes(struct.pack('<4sIIII', b'glTF', 2, 28 + len(js) + len(binary), len(js), 0x4E4F534A) + js
                     + struct.pack('<II', len(binary), 0x004E4942) + binary)
    return bounds, {'draws': 1, 'triangles': len(indices) // 3}


def main():
    target = ROOT / 'diorama'
    target.mkdir(parents=True, exist_ok=True)
    assets = []
    region = {'diorama_'+key: theme for key, _, theme, _ in LANDMARKS}
    groups = dict(zip('coast village city ice desert forest farm korea river landmark aurora volcano waterfall'.split(),
                      'coastal village city snow_ice desert_canyon forest_mountain_lake farm korean_landmarks forest_mountain_lake korean_landmarks snow_ice special special'.split()))
    regional = [('diorama_'+key, title, groups[theme], sculpt) for key, title, theme, sculpt in LANDMARKS]
    for name, title, category, sculpt in MODELS + regional:
        model = Model()
        sculpt(model)
        if name in region and not name.startswith('diorama_mail'):
            render(ROOT.parent / 'dispatch' / 'post', region[name], model.parts)
        exports, bounds, costs = {}, {}, {}
        for lod, parts in ((0, model.parts), (1, [part for part in model.parts if not part[3]])):
            key = f'lod{lod}'
            path = target / f'{name}_{key}.glb'
            bounds[key], costs[key] = export(parts, path)
            exports[key] = f'/models/diorama/{path.name}'
        for level in ('lod2', 'lod3'):
            exports[level], bounds[level], costs[level] = exports['lod1'], bounds['lod1'], costs['lod1']
        proxy = target / f'{name}.json'
        solids = [{'c': xyz, 's': size} for xyz, size, _, detail in model.parts if not detail]
        proxy.write_text(json.dumps({'schema': 1, 'id': name, 'static': solids, 'dynamic': [],
                                     'clearances': [], 'coverage': {'staticVolume': 1, 'method': 'authored boxes'}}, separators=(',', ':')) + '\n')
        assets.append({'id': name, 'title': title, 'category': category, 'exports': exports,
                       'proxy': f'/models/diorama/{proxy.name}', 'clearances': [],
                       'sourceLods': {'lod0': 0, 'lod1': 1, 'lod2': 1, 'lod3': 1}, 'bounds': bounds['lod0'],
                       'lodBounds': bounds, 'renderCosts': costs, 'sockets': {}, 'animations': [], 'moving': False})
        if name in region:
            assets[-1]['region'] = region[name]
    (ROOT / 'diorama-catalog.json').write_text(json.dumps({'assets': assets}, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
