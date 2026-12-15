"""Regional silhouettes for AIRRUN. Parts marked detail are removed from the far mesh."""
from itertools import product
from math import sin

INK = '#213447'
MILK = '#ffedcc'
RED = '#d74b39'
BLUE = '#386c86'
LIGHT = '#ffcb56'
COPPER = '#b95d3b'
WOOD = '#694536'
PINE = '#266753'
ICE = '#adf1fe'
SHALE = '#4b4854'


def mast(m, x, base, height, flag=RED, z=0):
    m.box((x, base + height/2, z), (.22, height, .22), INK)
    m.box((x+1.1, base+height-.53, z), (2, .96, .24), flag)
    m.box((x+2.4, base+height-.68, z), (.75, .6, .19), flag, True)


def lantern(m, y, w=3):
    m.box((0, y+.18, 0), (w+.9,.36,w+.9), INK)
    m.box((0, y+1.3, 0), (w,1.9,w), LIGHT)
    for x,z in product((-w/2,w/2), repeat=2):
        m.box((x,y+1.3,z), (.2,2,.2), COPPER, True)
    m.box((0,y+2.4,0), (w+.8,.4,w+.8), INK)


def beacon(m):
    m.box((0,.75,0), (9,1.5,9), SHALE)
    for i in range(6):
        w=6-.47*i
        m.box((0,3+i*3,0),(w,3,w),[MILK,RED][i%2])
        for side in [-1,1]:
            m.box((0,3+i*3,side*(w/2+.02)),(.86,1.25,.11),INK,True)
    m.box((0,19.7,0),(6,.4,6),INK)
    lantern(m,19.9,3.5)
    for i in range(4):
        m.box((0,22.75+i*.5,0),(4.3-i,.5,4.3-i), RED)
    mast(m,0,24.5,3,LIGHT)


def village_clock(m):
    m.box((0,.6,0),(9,1.2,8),SHALE)
    m.box((0,7.8,0),(6,13.2,6), '#d69765')
    for x,z in product((-3,3),repeat=2):
        m.box((x,8,z),(.39,14,.39),WOOD)
    m.box((0,10.4,0),(7.8,.7,7.8),WOOD)
    for side in [-1,1]:
        m.box((0,12.6,3.1*side),(3.4,3.4,.28),MILK)
        m.box((0,13.1,3.3*side),(.23,1.45,.21),INK,True)
        m.box((.55,12.5,3.3*side),(1.27,.22,.21),INK,True)
    for i in range(8):
        m.box((0,14.9+i,0),(8-i,1,8-i),PINE if i%2==0 else '#30514e')
    m.box((0,23,0),(.88,1.4,.88),LIGHT)


def terraces(m):
    for level in range(7):
        x=-1.3 if level%2 else 1.3
        h=2+level*4
        m.box((x,h,0),(9,4,8),BLUE if level%2 else '#396078')
        m.box((x,h+1.88,0),(11.5,.45,9.6),MILK)
        for side in [-1,1]:
            for dx in (-3,-1,1,3):
                m.box((x+dx,h,side*4.05),(1.55,1.8,.17), ICE if (level+dx)%3 else LIGHT, True)
        m.box((x-3,h+2.42,0),(3.3,.72,8),PINE,True)
    m.box((0,29,0),(4,2,5),INK)
    mast(m,1.5,30,4,ICE)


def ice_relay(m):
    for x in [-3.5,3.5]:
        m.box((x,1,0),(5,2,7),BLUE)
        m.box((x,6,0),(2.2,10,5), '#86abbe')
    m.box((0,11.5,0),(13,3,7),RED)
    m.box((0,13.25,0),(14,.5,8),MILK)
    for side in [-1,1]:
        m.box((0,11.75,3.54*side),(10,1,.18),INK)
    for y,w in enumerate([3,6,8,8,6,3]):
        m.box((0,14.25+y*1.5,0),(w,1.5,w),ICE if y%2 else '#e4f6fd')
    mast(m,-5.4,13.5,8,LIGHT)


def sun_temple(m):
    for i in range(7):
        m.box((0,.65+i*1.3,0),(19-i*2,1.3,16-i*1.65),['#c36a40','#eeae66'][i%2])
    for i in range(10):
        m.box((0,9.7+i*1.2,0),(4-i*.25,1.2,4-i*.25),'#ce8052' if i!=8 else INK)
    m.box((0,21.8,0),(1.75,1.4,1.75),LIGHT)
    for i in range(14):
        m.box((0,.35+i*.65,8-i*.42),(2.9,.7,1.1),MILK,True)


def lookout(m):
    for x,z in product([-3,3],repeat=2):
        m.box((x,8,z),(.75,16,.75),WOOD)
    for i in range(4):
        m.box((0,.2+i*4,0),(7,.44,7),COPPER)
        for j in range(5):
            for side in [-1,1]:
                m.box(((j-2)*1.2*(-1)**i,.7+i*4+j*.8,3*side),(1.5,.82,.34),WOOD,True)
    m.box((0,16,0),(10,.5,10),WOOD)
    m.box((0,18,0),(7.8,3.5,7.8), '#edac4c')
    m.box((0,18.4,0),(8,1.5,8), INK)
    m.box((0,20,0),(10,.65,10),PINE)
    mast(m,3,20.3,3)


def grain_lift(m):
    for x in [-5,0,5]:
        m.box((x,6,0),(4.7,12,6), '#be7843')
        m.box((x,12.35,0),(5,.7,6.3),INK)
        m.box((x,13.1,0),(3,.8,4),RED)
        for side in [-1,1]:
            for dx in (-1.64,-.7,.7,1.64):
                m.box((x+dx,6,3.05*side),(.19,11,.25), '#ecba72',True)
    m.box((0,10,3),(4.7,20,4),MILK)
    m.box((0,18,3),(5,1.4,4.15),RED)
    m.box((0,20,3),(6,.6,5),INK)


def pagoda(m):
    m.box((0,1,0),(13,2,12),'#a3aaa1')
    for i in range(3):
        w=9-i*2
        y=2+i*5
        m.box((0,y+1.5,0),(w,3,w),RED)
        for x,z in product((-w/2,w/2),repeat=2):
            m.box((x,y+1.4,z),(.75,3,.75),WOOD)
            m.box((x*1.42,y+3.8,z*1.42),(1.1,.8,1.1),INK,True)
        m.box((0,y+2.8,0),(w+3,.6,w+3),PINE)
        for j in range(3):
            m.box((0,y+3.4+j*.6,0),(w+4-j*2,.61,w+4-j*2),INK)
    m.box((0,18.4,0),(.85,3,.85),LIGHT)


def locklift(m):
    for x in (-5,5):
        m.box((x,5,0),(4,10,7),'#64727a')
        m.box((x,10.7,0),(4.3,1.4,7.3),BLUE)
        m.box((x,15,0),(1,7,1),INK)
    m.box((0,18.8,0),(12,.9,2), RED)
    for i in range(8):
        m.box((0,.6+i*1.2,0),(6,1.18,1.4), BLUE if i%2 else INK)
    for x in [-1.8,1.8]:
        m.box((x,14,0),(.22,8.6,.22),INK,True)
    mast(m,4,19.25,3.2,MILK)


def sky_bell(m):
    m.box((0,.75,0),(14,1.5,11),'#9b9184')
    for x,z in product((-4,4),(-2.8,2.8)):
        m.box((x,7,z),(1.1,11,1.1),RED)
    m.box((0,13,0),(11,1.4,9),PINE)
    for i in range(5):
        m.box((0,14.2+i,0),(15-2*i,1,12-2*i),INK)
    m.box((0,11,0),(.9,3.2,.9),WOOD)
    for i in range(6):
        m.box((0,9.7-i,0),(3+i*.55,1,3+i*.55),'#bb9247' if i%2 else LIGHT)
    for x in range(-5,6,2):
        m.box((x,12.35,4.3),(.4,.62,.5),MILK,True)


def prism(m):
    for i,x in enumerate([-5,-2.5,0,2.5,5]):
        h=[8,16,23,12,6][i]
        for j in range(3):
            m.box((x,(j+.5)*h/3,0),(2.6,h/3,4+i%2),['#446691','#559bc6','#89dcee'][j])
        # Rock skirts persist at every LOD. Only the sparkles, outermost
        # crystal tips and the thin strata are visual embellishments.
        for side in (-1,1):
            for j in range(4):
                step=(i*7+j*3+(side+1)*2)%5
                front=(2+.5*(i%2)+.516)*side
                height=h*(.18+.117*step)
                m.box((x+(j-1.5)*.61,height/2,front),(.72,height,1.237),'#588fce')
        m.box((x,h+.8,0),(1.7,1.6,3), ICE)
        m.box((x,h+1.8,0),(.8,.6,1.7),MILK,True)
        m.box((x-.7,h*.55,2.53),( .22,h*.6,.18),ICE,True)


def lava(m):
    for i,x in enumerate([-6,-3,0,3,6]):
        h=[8,14,23,17,11][i]
        m.box((x,h/2,0),(3.3,h,6),'#362f40')
        m.box((x,h*.72,0),(3.4,.7,6.1), '#e04e25')
        for side in [-1,1]:
            m.box((x-.31,h*.59,3.03*side),(.6,h*.82,.22), '#ff8228')
            m.box((x-.31,h*.69,3.17*side),(.23,h*.38,.11),LIGHT,True)
            for j in range(4):
                y=h*(.196+j*.219)
                column=x+sin(i*2+j*1.521)*.518
                front=side*(3.996+.198*sin(j*1.21))
                m.box((column,y,front*.912),(.819,h*.232,1.917),'#3c2633')
                height=h*(.18+.117*((i*7+j*3+(side+1)*2)%5))
                m.box((x+(j-1.5)*.732,height/2,3.266*side),(.694,height,1.119),'#352330')
        m.box((x,h+.4,0),(3.35,.8,6.12),COPPER)
        for side in (-1,1):
            m.box((x+1.21*side,h+.906,0),(.687,1.401,6.02),'#302335')


def cascade(m):
    for i,x in enumerate([-6,-3,0,3,6]):
        h=[22,18,19,18,25][i]
        m.box((x,h/2,0),(3.2,h,6), '#45616b')
        m.box((x,h+.5,0),(3.25,1,6.1),PINE)
        if i not in [0,4]:
            for side in (-1,1):
                z=-3.346 if side<0 else 3.599
                m.box((x,h/2,z+.163*side),(3,h,1.76),'#49b4c6')
                m.box((x-.65,h/2,z+.998*side),(.9,h,.18),ICE,True)
                m.box((x,.65,z+.947*side),(3,1.3,3.257),MILK)
        else:
            for side in (-1,1):
                m.box((x,h-.484,3.044*side),(3.18,1.879,1.633),PINE)
                for j in range(4):
                    height=h*(.18+.117*((i*7+j*3+(side+1)*2)%5))
                    m.box((x+(j-1.5)*.732,height/2,3.277*side),(.691,height,1.137),'#425966')


def postoffice(m, wall, roof):
    m.box((0,.5,0),(12,1,9),INK)
    m.box((0,3.65,0),(10,5.3,7),wall)
    for i in range(5):
        m.box((0,6.6+i*.7,0),(12,.7,9-i*1.7),roof)
    for side in [-1,1]:
        m.box((0,3.1,3.58*side),(1.95,4.2,.26),INK)
        for x in [-3.2,3.2]:
            m.box((x,3.7,3.58*side),(2.1,2.3,.25),LIGHT)
            m.box((x,3.7,3.77*side),(.26,2.3,.18),INK,True)
        for i in range(8):
            m.box((i*1.3-4.55,5.7,3.7*side),(1.3,.6,.43),[MILK,RED,MILK,BLUE][i%4],True)
    mast(m,-3,10.1,4,RED)


LANDMARKS = [
    ('beacon','진홍 등대','coast',beacon),
    ('clock','열세 시 시계탑','village',village_clock),
    ('terraces','공중 정원 빌딩','city',terraces),
    ('relay','극지 관측 레이돔','ice',ice_relay),
    ('obelisk','태양 계단','desert',sun_temple),
    ('lookout','숲지기 망루','forest',lookout),
    ('grain','황금 곡물 승강기','farm',grain_lift),
    ('pagoda','단청 삼층 누각','korea',pagoda),
    ('lock','쌍탑 수문','river',locklift),
    ('bell','바람 종각','landmark',sky_bell),
    ('prism','오로라 수정 군락','aurora',prism),
    ('basalt','용암 주상절리','volcano',lava),
    ('falls','푸른 물보라 절벽','waterfall',cascade),
    ('mailport','해안 우편국','coast',lambda m: postoffice(m,MILK,BLUE)),
    ('mailpine','산골 우편국','forest',lambda m: postoffice(m,WOOD,PINE)),
    ('mailice','설원 우편국','ice',lambda m: postoffice(m,BLUE,RED)),
]
