"""Orthographic travel prints made from the actual regional building plans."""
from itertools import product
from random import Random

PALETTES = {
    'coast': ('2085ab','b3ebdf','196789'), 'village':('e0835c','ffd39c','626e63'),
    'city':('364085','ffae89','474b79'), 'ice':('1d3255','51b5c9','3c6b96'),
    'desert':('eb8056','ffd58e','a44e3f'), 'forest':('25746b','c5dd96','305749'),
    'farm':('67a6b0','fff1b3','bd7838'), 'korea':('687cb5','f3bfaf','585473'),
    'river':('32879f','f3dda5','366788'), 'landmark':('754d7f','f8bb74','823e55'),
    'aurora':('162352','51e7b8','257b99'), 'volcano':('4b3047','ff8a52','702e3b'),
    'waterfall':('246880','b5e9c7','1e5c6c'),
}


def tint(color, amount):
    return '#' + ''.join(f'{min(255,round(int(color[i:i+2],16)*amount)):02x}' for i in (1,3,5))


def project(vertex):
    x,y,z = vertex
    return .82*x-.56*z, .23*x+.34*z-y


def render(folder, theme, parts):
    folder.mkdir(exist_ok=True,parents=True)
    rng = Random(theme)
    sky, light, dark = PALETTES[theme]
    art = [f'<svg viewBox="0 0 540 330" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#{sky}"/><stop offset="1" stop-color="#{light}"/></linearGradient></defs>',
           '<path fill="url(#s)" d="M0 0H540V330H0Z"/><circle fill="#ffebae" cx="376" cy="114" r="61"/>']
    for _ in range(44):
        art.append(f'<rect fill="#fff8db" x="{rng.randrange(540)}" y="{rng.randrange(159)}" width="2" height="2" opacity=".7"/>')
    for _ in range(11):
        art.append(f'<path fill="#fff5d4" opacity=".44" d="M{rng.randrange(510)} {rng.randrange(36,182)}h22v-5h12v-4h22v9h34v4h-90Z"/>')
    for level in range(3):
        path='M-4 330'
        for x in range(-4,550,12):
            y=168+level*30+int(44*(1-abs(x-270)/270))+rng.randrange(29)
            path+=f'V{y}h12'
        art.append(f'<path fill="#{dark}" opacity="{.35+level*.27:.2f}" d="{path}V330Z"/>')
    for _ in range(73):
        art.append(f'<path stroke="#{light}" opacity=".55" d="M{rng.randrange(540)} {rng.randrange(250,330)}h{rng.randrange(2,35)}"/>')
    boxes = []
    for xyz,size,color,_ in parts:
        v=[project([n+side*w*.5 for n,w,side in zip(xyz,size,signs)]) for signs in product((-1,1),repeat=3)]
        boxes.append((xyz[0]*.56+xyz[1]*.44+xyz[2]*.82, v, color))
    xs,ys = zip(*(p for _,pts,_ in boxes for p in pts))
    scale=min(285/(max(xs)-min(xs)),254/(max(ys)-min(ys)))
    cx,cy=270-scale*(min(xs)+max(xs))*.5,298-scale*max(ys)
    art.append(f'<ellipse cx="270" cy="284" rx="121" ry="16" fill="#142c40" opacity=".32"/>')
    for _,points,color in sorted(boxes):
        for face,tone in [([4,5,7,6],.68),([1,3,7,5],1),([2,6,7,3],1.19)]:
            path=' '.join(f'{cx+points[i][0]*scale:.1f},{cy+points[i][1]*scale:.1f}' for i in face)
            art.append(f'<polygon fill="{tint(color,tone)}" points="{path}"/>')
    (folder/f'{theme}.svg').write_text('\n'.join(art+['</svg>'])+'\n')
