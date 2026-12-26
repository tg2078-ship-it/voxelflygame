import { gateHold } from './turn-clearance';
import { courseGeography } from './course-geography';
import { districtLayout, regionalSites } from './district-layout';
import { featureAt } from './field-course';
import { FIELD, ROUTE } from './tuning';
import type { ThemeId, Placement, RoutePoint, Encounter, Pickup, ItemKind, AssetMeta } from './types';
import { encounterFamily, scenicDistrict } from './environment-palette';
import { isWatercraft } from './model-kind';
import { rng, mix, clamp, hash } from './data';
import { groundAt, WATER_LEVEL, isWaterLandscape, deckSurfaceY } from './world-ground';
import { transformBox, sweepAABB } from './collision';
import { AIRSPACE } from './graphics';
export type Action = 'arch' | 'bridge' | 'wall' | 'slalom' | 'over' | 'under' | 'crane' | 'mover' | 'tunnel' | 'roof' | 'spire' | 'cross';
export interface Pattern {
    id: string;
    theme: ThemeId;
    variant: number;
    name: string;
    en: string;
    steps: [
        Action,
        number,
        number
    ][];
    spacing: number;
    generation?: import('./encounter-director').ProceduralGeneration;
}
// Each row authors a different route, action order and vertical rhythm in metres.
// Mirror and decoration variation are deliberately not counted as another pattern.
type Row = [
    string,
    string,
    string,
    number,
    number,
    number,
    number,
    number,
    number,
    number?
];
const rows: Record<string, Row[]> = {
    coast: [
        ['방파제', 'BREAKWATER', 'wall,over,slalom', 32, 25, -25, 32, 26, 18, 240], ['연안 교량', 'COASTAL VIADUCT', 'bridge,spire,under', -26, 18, 30, 36, -18, 24, 250], ['선박 행렬', 'CONVOY', 'mover,slalom,arch', 24, 22, -32, 28, 20, 33, 230], ['크레인 부두', 'CRANE QUAY', 'crane,under,over', -30, 28, 18, 16, 28, 38, 260], ['절벽 굴곡', 'CLIFF CURVE', 'arch,wall,spire', 32, 30, -28, 38, 24, 24, 220], ['등대 곶', 'LIGHTHOUSE POINT', 'spire,bridge,wall', -24, 34, 26, 19, -32, 29, 240], ['항만 진입', 'HARBOUR APPROACH', 'wall,cross,arch', 30, 23, -20, 35, 28, 24, 240], ['해변 리조트', 'BEACH RESORT', 'roof,over,under', -28, 25, 22, 40, -18, 22, 250], ['이동 화물선', 'MOVING FREIGHT', 'mover,crane,slalom', 24, 24, -28, 32, 26, 20, 235], ['복층 교량', 'DOUBLE DECK', 'under,bridge,over', -26, 17, 28, 35, -20, 48, 255], ['해식 암주', 'SEA STACKS', 'spire,arch,wall', 30, 24, -28, 40, 32, 30, 230], ['항구 출구', 'HARBOUR EXIT', 'crane,cross,tunnel', -30, 30, 24, 21, -26, 33, 245]
    ],
    village: [
        ['지붕의 높이', 'ROOFTOP RHYTHM', 'roof,over,arch', 28, 26, -22, 40, 30, 22], ['풍차 골목', 'WINDMILL LANE', 'mover,wall,bridge', -28, 25, 30, 32, -24, 19], ['시장 회랑', 'MARKET ARCADE', 'arch,under,roof', 30, 23, -28, 18, 20, 35], ['종탑의 그림자', 'BELL TOWER', 'spire,slalom,wall', -30, 35, 22, 26, -24, 24], ['물레방아 강변', 'MILL RIVER', 'bridge,mover,over', 26, 18, -28, 28, 30, 42], ['석벽 사이', 'STONE LANES', 'wall,arch,under', -28, 25, 28, 31, -20, 19], ['교회 언덕', 'CHURCH HILL', 'over,spire,roof', 30, 42, -26, 34, 28, 26], ['구불구불 농로', 'WINDING ROAD', 'slalom,cross,wall', -28, 24, 30, 26, -32, 34], ['광장 뒤 상승', 'PLAZA CLIMB', 'under,over,arch', 26, 18, -20, 44, 28, 32], ['지붕 다리', 'ROOF BRIDGES', 'bridge,roof,tunnel', -28, 24, 26, 35, -24, 25], ['숲 마을 경계', 'WOODLAND EDGE', 'spire,wall,slalom', 30, 32, -32, 23, 24, 30], ['황혼의 마을', 'VILLAGE DEPARTURE', 'roof,mover,arch', -30, 28, 24, 23, -26, 38]
    ],
    city: [
        ['빌딩 S자', 'SKYLINE S', 'wall,slalom,wall', 30, 32, -30, 35, 25, 28, 215], ['공중 회랑', 'SKYBRIDGE', 'bridge,under,over', -30, 26, 22, 20, -26, 46, 235], ['건설 지구', 'CONSTRUCTION ZONE', 'crane,wall,cross', 30, 36, -26, 26, 22, 42, 225], ['중앙역 진입', 'CENTRAL STATION', 'roof,mover,arch', -28, 25, 30, 23, -24, 34, 245], ['드론 항로', 'DRONE AIRWAY', 'mover,cross,wall', 26, 38, -30, 27, 30, 32, 230], ['공장 지붕', 'FACTORY ROOFS', 'over,under,spire', -28, 43, 28, 23, -24, 36, 235], ['고가도로', 'ELEVATED ROAD', 'under,bridge,cross', 30, 18, -26, 30, 24, 24, 250], ['옥상 착륙장', 'HELIPAD RUN', 'roof,wall,over', -28, 36, 28, 30, -22, 48, 225], ['전력 지구', 'POWER DISTRICT', 'spire,cross,under', 28, 31, -30, 38, 24, 22, 235], ['유리 협곡', 'GLASS CANYON', 'slalom,tunnel,wall', -32, 30, 28, 40, -30, 26, 220], ['간판 아래', 'NEON CORRIDOR', 'under,wall,mover', 28, 22, -26, 33, 30, 26, 240], ['도시 출구', 'METRO EXIT', 'crane,over,arch', -30, 35, 26, 45, -28, 27, 230]
    ],
    ice: [
        ['빙벽의 균열', 'GLACIER CRACK', 'wall,tunnel,spire', 30, 28, -26, 36, 24, 25], ['푸른 얼음문', 'BLUE ICE GATE', 'arch,under,wall', -28, 24, 28, 18, -30, 34], ['빙하 교량', 'FROZEN SPAN', 'bridge,spire,over', 28, 18, -30, 31, 26, 42], ['설송의 숲', 'SNOW FIRS', 'slalom,wall,arch', -30, 24, 28, 32, -26, 26], ['빙주 행렬', 'ICE NEEDLES', 'spire,cross,spire', 30, 34, -28, 25, 26, 40], ['극지 연구소', 'POLAR OUTPOST', 'roof,mover,under', -26, 27, 28, 20, -22, 18], ['빙하 동굴', 'ICE CAVE', 'tunnel,arch,over', 28, 26, -28, 34, 24, 44], ['쇄빙선 항로', 'ICEBREAKER LINE', 'mover,bridge,wall', -30, 25, 26, 18, -28, 32], ['차가운 능선', 'COLD RIDGE', 'over,wall,spire', 28, 42, -30, 33, 26, 28], ['눈보라 회랑', 'WHITE PASS', 'wall,under,arch', -28, 32, 30, 19, -24, 27], ['케이블 계곡', 'CABLE VALLEY', 'cross,bridge,mover', 30, 36, -26, 22, 28, 28], ['빙해 출구', 'ICE SEA EXIT', 'spire,tunnel,slalom', -30, 28, 28, 35, -26, 24]
    ],
    desert: [
        ['붉은 협곡', 'RED CANYON', 'wall,spire,tunnel', 28, 28, -28, 40, 26, 32, 230], ['자연 아치', 'NATURAL ARCH', 'arch,over,wall', -30, 26, 26, 43, -28, 30], ['모래 능선', 'SAND RIDGE', 'over,slalom,spire', 30, 44, -28, 30, 24, 38], ['철도 다리', 'RAIL TRESTLE', 'bridge,cross,mover', -28, 20, 28, 33, -24, 26], ['오아시스 회전', 'OASIS TURN', 'slalom,wall,roof', 28, 24, -30, 34, 26, 27], ['메사의 문', 'MESA GATE', 'tunnel,spire,arch', -30, 30, 26, 38, -28, 26], ['층리의 길', 'STRATA LINE', 'wall,over,under', 30, 32, -28, 44, 24, 20], ['광산 컨베이어', 'MINE CONVEYOR', 'crane,under,cross', -28, 33, 28, 19, -24, 30], ['사막 관측소', 'DESERT OBSERVATORY', 'roof,spire,wall', 28, 28, -30, 40, 24, 31], ['기름 펌프 지대', 'PUMP FIELD', 'mover,wall,over', -30, 24, 28, 32, -26, 44], ['암주 미로', 'SPIRE LABYRINTH', 'spire,slalom,arch', 30, 36, -32, 25, 28, 31, 220], ['협곡 출구', 'CANYON EXIT', 'tunnel,cross,bridge', -28, 32, 26, 38, -30, 20, 240]
    ],
    forest: [
        ['능선의 리듬', 'RIDGE RHYTHM', 'over,wall,spire', 30, 44, -28, 32, 24, 38], ['호수 다리', 'LAKE BRIDGE', 'bridge,slalom,under', -30, 18, 28, 25, -26, 21], ['소나무 회랑', 'PINE CORRIDOR', 'slalom,arch,wall', 28, 27, -30, 34, 26, 30], ['댐의 수문', 'DAM GATES', 'tunnel,under,over', -28, 26, 28, 20, -24, 44], ['산장 지붕', 'CABIN ROOFS', 'roof,spire,bridge', 28, 25, -30, 36, 24, 20], ['바위 능선', 'ROCKY RIDGE', 'spire,wall,over', -30, 34, 26, 28, -28, 46], ['계곡 케이블', 'VALLEY CABLE', 'cross,mover,arch', 30, 40, -28, 28, 24, 32], ['호숫가 부두', 'LAKESIDE DOCKS', 'under,roof,slalom', -28, 18, 26, 30, -30, 25], ['흔들 다리', 'ROPE CROSSING', 'bridge,wall,spire', 28, 24, -30, 34, 26, 40], ['폭포 옆 횡단', 'WATERFALL EDGE', 'cross,tunnel,over', -30, 38, 28, 28, -26, 44], ['나무 사이', 'TREE WEAVE', 'slalom,spire,wall', 30, 26, -32, 32, 28, 24, 220], ['산악 출구', 'ALPINE EXIT', 'over,arch,bridge', -28, 44, 30, 32, -24, 22]
    ],
    farm: [
        ['붉은 헛간', 'RED BARNS', 'roof,wall,over', 30, 26, -28, 32, 24, 42], ['풍력 회랑', 'TURBINE LANE', 'mover,cross,wall', -30, 30, 28, 38, -26, 26], ['황금 들판', 'GOLDEN FIELDS', 'slalom,over,bridge', 28, 22, -30, 38, 26, 18], ['곡물 창고', 'GRAIN STORES', 'spire,roof,under', -28, 34, 28, 25, -24, 18], ['농로 건널목', 'FARM CROSSING', 'cross,mover,arch', 30, 24, -28, 28, 24, 32], ['전력선 아래', 'BELOW THE LINES', 'under,wall,cross', -30, 20, 26, 30, -28, 36], ['과수원 바람', 'ORCHARD WIND', 'slalom,wall,over', 28, 24, -30, 31, 26, 42], ['관개 수로', 'IRRIGATION RUN', 'bridge,under,spire', -28, 18, 28, 23, -24, 36], ['온실 지붕', 'GREENHOUSE ROOFS', 'roof,over,wall', 28, 27, -30, 39, 24, 31], ['수확의 길', 'HARVEST LINE', 'mover,slalom,bridge', -30, 24, 28, 28, -26, 20], ['창고 사이', 'SILO WEAVE', 'spire,tunnel,roof', 30, 34, -28, 26, 24, 30], ['초원 출구', 'MEADOW EXIT', 'over,cross,arch', -30, 40, 28, 32, -24, 26]
    ],
    river: [
        ['강의 굽이', 'RIVER BEND', 'slalom,bridge,wall', 30, 25, -28, 18, 24, 32], ['수문 사이', 'LOCK GATES', 'tunnel,under,over', -28, 27, 28, 18, -24, 38], ['모래톱 우회', 'SANDBAR TURN', 'wall,spire,slalom', 28, 24, -30, 32, 26, 20], ['여객선 교차', 'FERRY CROSSING', 'mover,cross,bridge', -30, 24, 28, 30, -26, 18], ['강변 도시', 'RIVERSIDE TOWN', 'roof,wall,under', 28, 28, -30, 34, 24, 20], ['지류 선택', 'TRIBUTARY SPLIT', 'arch,slalom,spire', -28, 26, 28, 23, -24, 36], ['대교 아래', 'BELOW THE VIADUCT', 'bridge,under,wall', 30, 17, -28, 22, 24, 32], ['나루터', 'FERRY QUAY', 'mover,roof,arch', -30, 24, 28, 29, -26, 26], ['제방의 높이', 'EMBANKMENT', 'over,wall,bridge', 28, 40, -30, 28, 24, 20], ['수력 지구', 'HYDRO DISTRICT', 'tunnel,cross,spire', -28, 28, 28, 37, -24, 32], ['강변 숲', 'RIVER WOODS', 'slalom,spire,under', 30, 24, -28, 34, 24, 19], ['강의 합류', 'CONFLUENCE', 'bridge,wall,over', -30, 20, 28, 30, -26, 42]
    ],
    landmark: [
        ['성채 절벽', 'CASTLE CLIFF', 'wall,spire,arch', 30, 30, -28, 40, 24, 28], ['기념 아치', 'MONUMENT ARCH', 'arch,under,over', -30, 28, 28, 20, -26, 44], ['타워 외곽', 'TOWER ORBIT', 'spire,slalom,wall', 28, 36, -30, 28, 26, 34], ['궁전 회랑', 'PALACE ARCADE', 'roof,tunnel,bridge', -28, 26, 28, 32, -24, 22], ['거대 대교', 'GRAND VIADUCT', 'bridge,cross,spire', 30, 22, -28, 38, 24, 30], ['돌의 도시', 'STONE CITY', 'wall,roof,over', -30, 34, 28, 27, -26, 44], ['성문 진입', 'FORTRESS GATE', 'tunnel,arch,wall', 28, 28, -30, 32, 24, 36], ['수직의 정원', 'VERTICAL GARDEN', 'over,spire,under', -28, 46, 28, 34, -24, 22], ['절벽의 사원', 'CLIFF TEMPLE', 'roof,wall,spire', 30, 30, -28, 38, 24, 44], ['고대 다리', 'ANCIENT CROSSING', 'bridge,under,arch', -30, 21, 28, 24, -26, 32], ['기념비 길', 'MONUMENT LINE', 'spire,cross,wall', 28, 34, -30, 40, 26, 28], ['시대의 경계', 'TIME PASSAGE', 'arch,over,tunnel', -28, 30, 28, 46, -24, 34]
    ],
    aurora: [
        ['빛의 빙해', 'LIGHT ON ICE', 'wall,bridge,spire', 30, 28, -28, 20, 24, 36], ['오로라 회랑', 'AURORA CORRIDOR', 'arch,wall,tunnel', -30, 26, 28, 34, -26, 30], ['푸른 바늘', 'BLUE NEEDLES', 'spire,slalom,over', 28, 36, -30, 24, 26, 44], ['극지 항로', 'POLAR ROUTE', 'mover,bridge,arch', -28, 25, 28, 20, -24, 30], ['별빛 동굴', 'STARLIT CAVE', 'tunnel,under,wall', 30, 28, -28, 20, 24, 34], ['얼음 능선', 'ICY RIDGES', 'over,spire,bridge', -30, 44, 28, 36, -26, 21], ['하늘의 커튼', 'SKY CURTAINS', 'cross,arch,slalom', 28, 40, -30, 30, 26, 25], ['빙벽의 그림자', 'GLACIER SHADOW', 'wall,tunnel,over', -28, 34, 28, 28, -24, 46], ['얼어붙은 만', 'FROZEN BAY', 'bridge,mover,spire', 30, 20, -28, 26, 24, 34], ['빛의 굴곡', 'LIGHT CURVE', 'slalom,wall,arch', -30, 25, 28, 34, -26, 30], ['설송의 밤', 'FIR NIGHT', 'spire,under,roof', 28, 32, -30, 19, 26, 28], ['북쪽의 끝', 'NORTHERN EXIT', 'tunnel,cross,over', -28, 30, 28, 40, -24, 44]
    ],
    volcano: [
        ['현무암 문', 'BASALT GATE', 'arch,wall,spire', 30, 30, -28, 36, 24, 42], ['용암의 강', 'LAVA RIVER', 'bridge,over,wall', -30, 24, 28, 44, -26, 32], ['분화구 외곽', 'CRATER RIM', 'over,slalom,spire', 28, 46, -30, 34, 26, 40], ['검은 암주', 'BLACK NEEDLES', 'spire,tunnel,wall', -28, 38, 28, 28, -24, 34], ['재 구름 사이', 'ASH PASS', 'cross,arch,over', 30, 40, -28, 30, 24, 46], ['붉은 틈', 'EMBER CRACK', 'wall,under,spire', -30, 34, 28, 22, -26, 40], ['섬의 항구', 'ISLAND HARBOUR', 'mover,crane,bridge', 28, 24, -30, 32, 26, 20], ['화산 회랑', 'VOLCANIC CORRIDOR', 'tunnel,wall,over', -28, 32, 28, 38, -24, 48], ['흑색 해안', 'BLACK COAST', 'slalom,bridge,arch', 30, 25, -28, 20, 24, 30], ['열기의 능선', 'HEAT RIDGE', 'over,cross,spire', -30, 48, 28, 38, -26, 42], ['분출의 그림자', 'ERUPTION SHADOW', 'spire,wall,tunnel', 28, 40, -30, 34, 26, 30], ['화산섬 출구', 'EMBER EXIT', 'arch,over,bridge', -28, 32, 28, 46, -24, 24]
    ],
    waterfall: [
        ['흰 물보라', 'WHITE SPRAY', 'cross,arch,wall', 30, 38, -28, 30, 24, 34], ['폭포 옆 길', 'FALLSIDE LINE', 'wall,bridge,spire', -30, 32, 28, 22, -26, 40], ['물안개 문', 'MIST GATE', 'tunnel,under,over', 28, 28, -30, 20, 26, 44], ['협곡 횡단', 'CANYON CROSSING', 'bridge,cross,wall', -28, 24, 28, 38, -24, 32], ['수문의 높이', 'SPILLWAY', 'over,tunnel,under', 30, 44, -28, 30, 24, 21], ['바위 뒤 회전', 'ROCK TURN', 'spire,slalom,arch', -30, 38, 28, 26, -26, 32], ['폭포의 심장', 'HEART OF THE FALLS', 'arch,wall,over', 28, 30, -30, 36, 26, 46], ['녹색 절벽', 'GREEN CLIFFS', 'wall,roof,spire', -28, 34, 28, 28, -24, 42], ['떠 있는 다리', 'HANGING BRIDGE', 'bridge,under,cross', 30, 24, -28, 20, 24, 38], ['푸른 물길', 'BLUE CHANNEL', 'slalom,tunnel,wall', -30, 26, 28, 32, -26, 36], ['흔들리는 계곡', 'SWAYING VALLEY', 'mover,spire,over', 28, 28, -30, 36, 26, 46], ['폭포 출구', 'FALLS EXIT', 'cross,arch,bridge', -28, 40, 28, 32, -24, 22]
    ],
    'korea:0': [
        ['한강 스카이라인', 'HANGANG SKYLINE', 'wall,bridge,slalom', 30, 34, -28, 22, 24, 28], ['아파트 협곡', 'APARTMENT CANYON', 'slalom,wall,over', -30, 30, 28, 36, -26, 46], ['남산 타워', 'NAMSAN TOWER', 'spire,arch,cross', 28, 40, -30, 30, 26, 36], ['한강 교량', 'HANGANG BRIDGES', 'bridge,under,wall', -28, 21, 28, 19, -24, 34], ['도심 회랑', 'SEOUL ARCADE', 'roof,tunnel,slalom', 30, 30, -28, 34, 24, 25], ['서울의 밤', 'SEOUL NIGHT', 'under,wall,mover', -30, 22, 28, 35, -26, 28]
    ],
    'korea:1': [
        ['궁궐의 처마', 'PALACE EAVES', 'roof,over,arch', 28, 28, -30, 42, 26, 30], ['성곽의 문', 'FORTRESS PORTAL', 'tunnel,wall,spire', -28, 30, 28, 36, -24, 40], ['한옥 골목', 'HANOK LANES', 'slalom,roof,under', 30, 24, -28, 31, 24, 20], ['사원의 종', 'TEMPLE BELL', 'spire,arch,cross', -30, 34, 28, 28, -26, 38], ['기와 다리', 'TILED CROSSING', 'bridge,roof,over', 28, 24, -30, 30, 26, 44], ['궁궐 출구', 'PALACE EXIT', 'wall,tunnel,arch', -28, 34, 28, 30, -24, 26]
    ],
    'korea:2': [
        ['산촌 논밭', 'MOUNTAIN PADDIES', 'slalom,bridge,over', 30, 24, -28, 20, 24, 44], ['산길의 마을', 'HILLSIDE VILLAGE', 'roof,wall,spire', -30, 28, 28, 34, -26, 40], ['산사의 문', 'MOUNTAIN TEMPLE', 'arch,over,tunnel', 28, 28, -30, 44, 26, 32], ['계곡 바람', 'VALLEY WIND', 'cross,spire,bridge', -28, 38, 28, 32, -24, 22], ['황금 논둑', 'GOLDEN EMBANKMENT', 'under,wall,roof', 30, 20, -28, 32, 24, 26], ['산촌 출구', 'VILLAGE EXIT', 'over,slalom,arch', -30, 44, 28, 26, -26, 30]
    ],
    'korea:3': [
        ['광안대교', 'GWANGAN VIADUCT', 'bridge,spire,wall', 28, 22, -30, 38, 26, 30], ['부산 항로', 'BUSAN HARBOUR', 'mover,crane,cross', -28, 25, 28, 34, -24, 30], ['해변 도시', 'COASTAL CITY', 'roof,wall,bridge', 30, 28, -28, 36, 24, 20], ['항구의 처마', 'HARBOUR EAVES', 'under,arch,mover', -30, 20, 28, 30, -26, 24], ['해안 타워', 'COASTAL TOWER', 'spire,slalom,over', 28, 36, -30, 26, 26, 44], ['남쪽 바다', 'SOUTHERN SEA', 'wall,bridge,arch', -28, 30, 28, 20, -24, 32]
    ]
};
export const PATTERNS: Pattern[] = Object.entries(rows).flatMap(([key, rs]) => rs.map(([name, en, actions, x1, y1, x2, y2, x3, y3, spacing], i) => ({ id: `Encounter:${key}:${String(i + 1).padStart(2, '0')}`, theme: key.split(':')[0] as ThemeId, variant: +(key.split(':')[1] ?? 0), name, en, steps: actions.split(',').map((a, j) => [a as Action, [x1, x2, x3][j], [y1, y2, y3][j]]) as Pattern['steps'], spacing: spacing ?? 240 })));
export const ENV_MODELS: Record<ThemeId, string[]> = {
    coast: ['lighthouse', 'harbor_crane', 'fishing_boat', 'pier_section', 'rocky_arch', 'coastal_bridge', 'buoy_markers', 'cargo_warehouse', 'sea_stacks', 'modular_pier_deck', 'modular_seawall', 'cargo_container', 'rescue_tug', 'marina_fuel_station', 'lifeguard_tower', 'drydock_service_crane', 'harbor_swing_bridge'],
    village: ['windmill', 'village_church', 'bell_tower', 'village_houses', 'plaza_fountain', 'stone_arch_gate', 'roof_bridge', 'decorative_tree', 'market_hall', 'timber_fence', 'stone_wall_segment', 'watermill', 'village_bakery', 'covered_well', 'clockwork_gazebo'],
    city: ['skyscraper', 'tower_block', 'construction_crane', 'radio_mast', 'elevated_road', 'factory_building', 'city_water_tower', 'cargo_drone', 'city_billboard', 'highway_span', 'gantry_frame', 'metro_station', 'rooftop_helipad', 'substation', 'traffic_signal_gantry'],
    ice: ['glacier_cliff', 'ice_arch', 'jagged_ice_spire', 'frozen_bridge', 'polar_lighthouse', 'snow_cabin', 'snowy_fir_cluster', 'frozen_lake', 'icy_cave_gate', 'glacier_wall_segment', 'polar_research_station', 'snowcat', 'cable_car_station', 'icebreaker_bow'],
    desert: ['sandstone_spire', 'mesa_cliff', 'natural_arch', 'canyon_bridge', 'railroad_trestle', 'desert_oasis', 'desert_outpost', 'canyon_gate', 'layered_rocks', 'sandstone_wall_segment', 'desert_observatory', 'oil_pumpjack', 'sandstone_watchtower', 'mining_conveyor'],
    forest: ['pine_cluster', 'mountain_peak', 'rocky_ridge', 'large_dam', 'waterfall_cliff', 'wooden_cabin', 'lakeside_dock', 'lookout_tower', 'narrow_bridge_arch', 'pine_tree_single', 'river_lock', 'rope_bridge', 'mountain_cable_car', 'park_ranger_station'],
    farm: ['red_barn', 'farmhouse', 'grain_silo', 'wind_turbine', 'power_pylon', 'tractor', 'hay_bales', 'farm_water_tower', 'tool_shed', 'field_fence', 'silo_pipe', 'combine_harvester', 'irrigation_pump', 'orchard_windbreak', 'greenhouse'],
    korea: ['hanok_gate', 'palace_wall_pavilion', 'traditional_pavilion', 'seoul_tower', 'gwangan_bridge', 'riverside_apartments', 'fortress_wall_gate', 'harbor_structure', 'cliffside_castle', 'palace_wall_segment', 'curved_roof_segment', 'hanok_workshop', 'temple_bell_pavilion', 'pagoda_five_story', 'korean_market_stall'],
    river: ['coastal_bridge', 'river_lock', 'large_dam', 'fishing_boat', 'rescue_tug', 'lakeside_dock', 'pine_cluster', 'narrow_bridge_arch', 'rope_bridge', 'riverside_apartments', 'buoy_markers', 'irrigation_pump'],
    landmark: ['cliffside_castle', 'seoul_tower', 'natural_arch', 'palace_wall_pavilion', 'pagoda_five_story', 'desert_observatory', 'gwangan_bridge', 'fortress_wall_gate', 'mountain_peak'],
    aurora: ['ice_arch', 'glacier_cliff', 'jagged_ice_spire', 'polar_lighthouse', 'icebreaker_bow', 'snowy_fir_cluster', 'icy_cave_gate', 'polar_research_station', 'frozen_bridge'],
    volcano: ['mountain_peak', 'mesa_cliff', 'rocky_ridge', 'natural_arch', 'sea_stacks', 'sandstone_spire', 'canyon_bridge'],
    waterfall: ['waterfall_cliff', 'large_dam', 'rocky_ridge', 'narrow_bridge_arch', 'rope_bridge', 'pine_cluster', 'river_lock', 'lookout_tower', 'mountain_cable_car']
};
export const KOREA_MODELS = [['seoul_tower', 'gwangan_bridge', 'riverside_apartments', 'skyscraper', 'tower_block', 'city_water_tower', 'radio_mast', 'metro_station', 'city_billboard'], ['hanok_gate', 'palace_wall_pavilion', 'traditional_pavilion', 'fortress_wall_gate', 'palace_wall_segment', 'curved_roof_segment', 'hanok_workshop', 'temple_bell_pavilion', 'pagoda_five_story', 'korean_market_stall'], ['hanok_workshop', 'traditional_pavilion', 'red_barn', 'farmhouse', 'grain_silo', 'tractor', 'field_fence', 'greenhouse', 'pine_cluster', 'rope_bridge'], ['harbor_structure', 'gwangan_bridge', 'riverside_apartments', 'lighthouse', 'fishing_boat', 'harbor_crane', 'cargo_warehouse', 'cargo_container', 'rescue_tug', 'marina_fuel_station']];
export interface Catalog {
    byId: Map<string, AssetMeta>;
}
// Conservative runtime apertures audited against source collision solids and hero
// meshes. These do not alter the supplied asset metadata. Solid models use flyovers.
const PORTAL_PROFILES: Record<string, [number, number, number, number]> = {
    rocky_arch: [0, 8, 8.70, 2.90], stone_arch_gate: [0, 4.6, 10.78, 3.59],
    gantry_frame: [0, 5.5, 12.66, 4.22], ice_arch: [0, 4.7, 10.49, 3.49],
    icy_cave_gate: [0, 8, 10.60, 3.53], natural_arch: [0, 4.4, 11.22, 3.74],
    canyon_gate: [0, 7, 9.56, 3.18], narrow_bridge_arch: [0, 5.8, 13.22, 4.40],
    danger_gate: [0, 5, 13.60, 4.53], aeroway_gantry: [0, 3.15, 14.44, 4.81],
};
export function aperture(meta: AssetMeta) {
    const audited = PORTAL_PROFILES[meta.id];
    if (audited) return { center: [audited[0], audited[1], 0], size: [audited[2], audited[3], Math.max(5, meta.bounds.size[2])], axis: 'Z' };
    if (meta.id === 'fortress_wall_gate')
        return { center: [0, 4, 0], size: [4.6, 3.4, 20], axis: 'Z' };
    // This asset's supplied X clearance describes the narrow roadway. Flight crosses
    // the actual open water below its deck; its solid proxy starts at 8.064m there.
    if (meta.id === 'gwangan_bridge')
        return { center: [0, 4.05, 0], size: [32, 7.8, 13], axis: 'Z' };
    const cs = meta.clearances as {
        axis: string;
        c: number[];
        s: number[];
    }[];
    const c = cs.filter(c => c.axis === 'Z').sort((a, b) => Math.abs(a.c[0]) - Math.abs(b.c[0]))[0] ?? cs[0];
    if (!c)
        return { center: [0, meta.bounds.min[1] - 10, 0], size: [meta.bounds.size[0] * .65, 18, Math.max(5, meta.bounds.size[2])], axis: 'Z' };
    return { center: c.c, size: c.s, axis: c.axis };
}
export function buildEncounter(p: Pattern, start: number, seed: number, catalog: Catalog, span: number, serial: number, from = { x: 0, y: 24 }, alignChunks = false): Encounter {
    const rand = rng(seed + serial * 8341), route: RoutePoint[] = [], placements: Placement[] = [], pickups: Pickup[] = [];
    const k = p.theme, variant = p.variant, patternIndex = Math.max(0, Number(p.id.split(':').at(-1)) - 1);
    const family = encounterFamily(k, variant, serial, catalog.byId, patternIndex), place = scenicDistrict(k, variant, patternIndex);
    const lead = p.generation?.lead ?? (serial === 1 ? 800 : 155), spacing = p.generation?.spacing ?? Math.max(170, p.spacing * .82);
    // Align streamed terrain tiles to authored encounter boundaries.
    const offsets = [0];
    for (let i = 1; i < p.steps.length; i++) {
        const beat = p.generation?.beats?.[i - 1] ?? 1;
        const leg = p.generation ? Math.min(ROUTE.maxLeg[p.generation.difficulty], spacing * beat) : spacing * beat;
        offsets.push(offsets[i - 1] + Math.max(p.generation?.minimumSpacing ?? 150, p.generation?.legMinimums?.[i-1] ?? 0, leg));
    }
    const rawLength = lead + offsets[offsets.length - 1] + (p.generation ? 95 : 125), length = alignChunks ? Math.ceil(rawLength / 128) * 128 : rawLength;
    const opening = p.generation?.harborDeparture;
    const terrain = courseGeography(p, seed, serial);
    const rewardStep = opening ? p.steps.length - 1 : Math.floor(hash(seed + serial * 277) * p.steps.length);
    const city = k === 'city' || k === 'korea' && variant === 0;
    const coastal = k === 'coast' || k === 'korea' && variant === 3;
    let id = serial * 1000;
    let district = false;
    const put = (model: string, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, role = 'scenery', yaw = 0, small = false, move?: Placement['move'], anchored = false, collision = true) => {
        if (!catalog.byId.has(model)) return undefined;
        const placement: Placement = { model, x, y, z, sx, sy, sz, yaw, collision, role, small, move, anchored, course: !district };
        const meta = catalog.byId.get(model)!;
        if (meta.moving) placement.animationPhase = hash(seed + z * 13 + x * 7 + model.length * 19) * Math.max(1, ...meta.animations.filter(clip => clip.autoplay).map(clip => clip.duration));
        placements.push(placement);
        return placement;
    };
    const natural = (model: string) => /sea_stacks|basalt|sea_cave|rock|cliff|arch|spire|pine|tree|peak|glacier|ice|bridge|gate|wall|dam|pylon|hay|fence|orchard/.test(model);
    const rooted = (model: string, x: number, z: number, scale: number, role: string, yaw = 0, foundation = true) => {
        const meta = catalog.byId.get(model)!;
        const group = model + ':' + x.toFixed(3) + ':' + z.toFixed(3);
        let base = groundAt(x, z, k, seed, variant);
        let supported = false;
        if (foundation && !natural(model) && base <= WATER_LEVEL + .01 && isWaterLandscape(k, variant)) {
            // A real pier with feet below the water, never a building suspended above it.
            const deck = catalog.byId.get('modular_pier_deck')!;
            const sy = (1.95 + 3.6) / (deckSurfaceY(deck) - deck.bounds.min[1]);
            const sx = Math.max(1, (meta.bounds.size[0] * scale + 3) / deck.bounds.size[0]);
            const sz = Math.max(1, (meta.bounds.size[2] * scale + 3) / deck.bounds.size[2]);
            const pier = put('modular_pier_deck', x, -3.6 - deck.bounds.min[1] * sy, z, sx, sy, sz, 'foundation', yaw, false, undefined, true)!;
            pier.group = group;
            base = 1.95;
            supported = true;
        }
        const placed = put(model, x, base - meta.bounds.min[1] * scale, z, scale, scale, scale, role, yaw, false, undefined, true)!;
        placed.supported = supported;
        placed.group = group;
        return placed;
    };
    // Rank only local silhouettes. A recently used model costs more than a
    // distant echo. Keep alternatives in the list for lots with tight bounds.
    const variety = (models: readonly (string | undefined)[], z: number, salt: number) => {
        const scores = new Map<string, number>();
        for (const id of models) {
            if (id && !scores.has(id) && catalog.byId.has(id))
                scores.set(id, hash(seed + z * 13 + salt * 37 + scores.size * 853));
        }
        for (const item of placements) {
            const old = scores.get(item.model);
            if (old === undefined) continue;
            const distance = Math.abs(item.z - z);
            scores.set(item.model, old + .16 + Math.max(0, 1 - distance / 240) ** 2 * 6);
        }
        return Array.from(scores.keys()).sort((a, b) => scores.get(a)! - scores.get(b)!);
    };
    const silhouettes = [...(terrain?.edges ?? []), family.spire, family.wall];
    const hero = (model: string, x: number, z: number, width: number, height: number, depth: number, role: string, yaw = 0) => {
        if (terrain && ['course flank', 'outer flank', 'wall', 'spire'].includes(role)) {
            const deck = variety([model, ...silhouettes], z, serial);
            // Preserve sufficient vertical relief in narrow frontage slots.
            model = deck.find(id => {
                const [w, h, d] = catalog.byId.get(id)!.bounds.size;
                return h * Math.min(width / w, depth / d) >= Math.min(28, height * .55);
            }) ?? model;
        }
        const m = catalog.byId.get(model)!;
        const scale = Math.min(width / m.bounds.size[0], height / m.bounds.size[1], depth / m.bounds.size[2]);
        return rooted(model, x, z, scale, role, yaw);
    };
    const mover = (x: number, y: number, z: number, phase: number) => {
        const model = family.mover, m = catalog.byId.get(model)!;
        const flying = /drone|bird|blimp/.test(model), boat = isWatercraft(model);
        if (flying) {
            const scale = Math.max(/drone/.test(model) ? 1.5 : 1, 8 / Math.max(...m.bounds.size));
            put(model, x, y, z, scale, scale, scale, 'moving', 0, true, { axis: 'x', amplitude: 7, frequency: .28, phase });
        }
        else if (boat) {
            // Hull waterline, not the keel minimum and not the route's flight altitude.
            put(model, -24, WATER_LEVEL, z, 1.2, 1.2, 1.2, 'moving', 0, false, { axis: 'z', amplitude: 22, frequency: .18, phase });
        }
        else {
            const placed = rooted(model, x, z, Math.max(1.15, 8 / Math.max(...m.bounds.size)), 'moving');
            if (/tractor|snowcat/.test(model)) placed.move = { axis: 'z', amplitude: 15, frequency: .22, phase };
            // Windmills, turbines and cable cars play their authored pivot animations in place.
        }
    };
    // On technical routes, put an occasional visible divider on the outside
    // of the widest turn. The marked opening retains clearance for this span.
    const widestTurn = p.steps.reduce((best, step, i) => Math.abs(step[1]) > Math.abs(p.steps[best][1]) ? i : best, 0);
    let previous = from;
    for (let j = 0; j < p.steps.length; j++) {
        const stepFamily = j === 0 ? family : encounterFamily(k, variant, serial + j, catalog.byId, patternIndex + Math.floor(hash(seed + (serial * 31 + j) * 479) * 12));
        const [requestedAction, safeX, safeY] = p.steps[j], z = start + lead + offsets[j];
        const feature=p.generation?.fieldFeatures ? featureAt(seed,z) : undefined;
        let action=requestedAction;
        if (feature?.id==='span') action=j%2 ? 'bridge':'arch';
        if (feature?.id==='chase') action=j%2 ? 'slalom':'wall';
        const crossing = terrain?.spans.get(j);
        if (crossing) action = /bridge|road/.test(crossing) ? 'bridge' : 'arch';
        const technical = p.generation?.difficulty === 'standard' || p.generation?.difficulty === 'expert';
        const x = safeX * (technical ? (k === 'coast' ? .56 : .62) : .53) + (rand() - .5) * 2;
        // Keep a wing-safe lane even when the course marker is near the centre.
        const opposite = x - Math.sign(x || 1) * Math.max(2 * Math.abs(x), span * .34 + 22);
        const broadEntry = opening && j === 0;
        let y = Math.min(AIRSPACE.ceiling - 5, safeY), width = Math.max(span * (broadEntry ? 1.9 : technical ? 1.47 : 1.65), broadEntry ? 29 : technical ? 21 : 25), height = technical && k !== 'coast' ? 15 : 18;
        const pressure = p.generation?.pressure;
        if (pressure && !broadEntry) width = pressure.width;
        let floor = 5, ceiling = AIRSPACE.ceiling - 3;
        let enclosed = false;
        if (['arch', 'tunnel', 'under', 'bridge'].includes(action)) {
            const model = crossing ?? (action === 'bridge' || action === 'under' ? stepFamily.bridge : stepFamily.gate);
            const meta = catalog.byId.get(model)!, ap = aperture(meta), base = groundAt(x, z, k, seed, variant);
            const rotated = ap.axis === 'X', openingWidth = ap.size[rotated ? 2 : 0];
            const targetWidth = pressure ? pressure.width : Math.max(span * (technical ? 1.5 : 1.65), 18), targetHeight = 7;
            // A full-height crossing uses the native mesh, including its real
            // piers and openings. Its aperture drives the flight line and pickups.
            const crossingHeight = crossing ? (model === 'elevated_road' || model === 'narrow_bridge_arch' ? 82 : 64) + hash(seed+z)*8 : 0;
            const scale = Math.max(crossingHeight / meta.bounds.size[1], targetWidth / Math.max(.1, openingWidth), targetHeight / Math.max(.1, ap.size[1]), (12 - base) / Math.max(1, ap.center[1] - meta.bounds.min[1]), 1);
            const realOpening = (meta.clearances.length > 0 || !!PORTAL_PROFILES[model]) && model !== 'canyon_bridge' && (crossing || scale <= 2.7) && ap.size[1] > 0 && base + (ap.center[1] - meta.bounds.min[1]) * scale < AIRSPACE.ceiling - 4;
            if (realOpening) {
                const placed = rooted(model, x - ap.center[rotated ? 2 : 0] * scale, z, scale, action, rotated ? Math.PI / 2 : 0, false);
                placed.z += (rotated ? -ap.center[0] : ap.center[2]) * scale;
                placed.passage = true;
                enclosed = true;
                const centerY = placed.y + ap.center[1] * scale;
                floor = centerY - ap.size[1] * scale / 2 + 1.7;
                ceiling = Math.min(AIRSPACE.ceiling - 3, centerY + ap.size[1] * scale / 2 - 1.7);
                y = clamp(centerY, floor, ceiling);
                width = openingWidth * scale; height = ap.size[1] * scale;
            }
            else {
                const bridge = rooted(model, x, z, Math.min(1.25, 38 / meta.bounds.size[0], 35 / meta.bounds.size[1]), action, 0, false);
                floor = bridge.y + meta.bounds.max[1] * bridge.sy + 4;
                ceiling = AIRSPACE.ceiling - 3; y = Math.min(ceiling, Math.max(floor + 3, safeY));
            }
        }
        else if (action === 'wall') {
            for (const side of [-1, 1]) {
                if (terrain && broadEntry && side*x < 0) {
                    // Mark the inside of the departure turn with a lighthouse.
                    // Its full footprint stays outside the wide starter lane.
                    hero('hero_clifftop_lighthouse', x + side * (width/2 + 6.5), z, 13, 52, 20, 'wall');
                } else {
                    hero(city && side < 0 ? 'tower_block' : stepFamily.wall, x + side * (width / 2 + 12), z + side * 14, 20, 64, 22, 'wall');
                }
            }
        }
        else if (action === 'over' || action === 'roof') {
            const building = hero(stepFamily.roof, x, z, 31, Math.max(12, y - 7), 24, 'roof');
            const roofTop = building.y + catalog.byId.get(building.model)!.bounds.max[1] * building.sy;
            y = Math.max(roofTop + 6, Math.min(y, roofTop + 14));
            floor = roofTop + 3;
            hero(stepFamily.wall, opposite, z - 16, 28, 62, 24, 'wall');
        }
        else if (action === 'crane') {
            hero(stepFamily.crane, x + (x > 0 ? -45 : 45), z, 40, Math.max(32, y + 10), 24, 'crane', x > 0 ? Math.PI : 0);
            hero(stepFamily.wall, opposite, z + 25, 26, 60, 22, 'wall');
        }
        else if (action === 'mover' || action === 'cross') {
            mover(opposite, Math.max(15, y - 8), z, rand() * 6);
            hero(stepFamily.wall, opposite, z + 40, 27, 60, 22, 'wall');
        }
        else {
            // Slalom is a changing passage between local structures, not three
            // copies of the district's landmark. Keep a single focal silhouette.
            const obstacle = action === 'slalom' ? stepFamily.wall : stepFamily.spire;
            hero(coastal && obstacle === 'lighthouse' && placements.some(p => p.model === 'lighthouse') ? 'sea_stacks' : obstacle, coastal && obstacle === 'lighthouse' ? 33 : opposite, z, 28, 62, 24, 'spire');
            if (action === 'slalom') {
                hero(stepFamily.wall, x + Math.sign(x) * 23, z - 75, 17, 54, 19, 'course flank');
                hero(stepFamily.wall, -x * .65, z + 80, 18, 54, 19, 'course flank');
            }
        }
        if ((opening && j === 1) || (j === 0 && serial === 1 && !opening) || (technical && serial > 1 && j === widestTurn && hash(seed + serial * 247) < .62)) {
            // A legible centre divider makes choosing a side matter, even when a
            // small solid arch is flown over. One decision per encounter, not a wall of props.
            const dividerWidth = Math.min(20, Math.abs(x) * 2 - span * .68 - (opening ? 14 : 6));
            if (dividerWidth >= 2) {
                hero(coastal ? 'offshore_navigation_beacon' : stepFamily.spire, 0, z - 30,
                    coastal ? Math.min(10, dividerWidth) : dividerWidth, 54, 18, 'course divider');
            }
        }
        if (pressure && serial > 1) {
            // Layer optional moving traffic and an outside flank onto the same decision.
            // The existing collision-proxy sweep still protects both marked routes.
            if (action !== 'mover' && action !== 'cross' && hash(seed + id + j * 587) < pressure.moving)
                mover(opposite, y, z + ROUTE.movingOffset, rand() * Math.PI * 2);
            if (hash(seed + serial * 401 + j * 613) < pressure.compound)
                hero(stepFamily.wall, x + Math.sign(x || 1) * (width / 2 + ROUTE.sideBuffer), z + ROUTE.compoundOffset, ROUTE.flank.width, ROUTE.flank.height, ROUTE.flank.depth, 'outer flank');
        }
        const riskX = x + (x > 0 ? -Math.min(8, width * .25) : Math.min(8, width * .25));
        const riskY = clamp(y - (['over', 'roof'].includes(action) ? 3 : 5), Math.max(9, floor), Math.min(ceiling, y));
        route.push({ z, x, y, width, height, dangerX: riskX, dangerY: riskY, role: action, ...(terrain && enclosed ? {crossing:true} : {}) });
        if (j === 1) {
            const light = family.small, meta = catalog.byId.get(light)!, flying = /drone|bird/.test(light);
            if (flying) {
                const m = meta.motionBounds ?? meta.bounds;
                const scale = Math.max(1.05, 8 / Math.max(...meta.bounds.size));
                const reach = Math.max(Math.abs(m.min[0]), Math.abs(m.max[0])) * scale + 4 + span * .5 + 2;
                put(light, x - Math.sign(x || 1) * reach, riskY + 2, z + 52, scale, scale, scale, 'light hazard', 0, true, { axis: 'x', amplitude: 4, frequency: .6, phase: rand() * 6 });
            }
            else {
                const scale = Math.min(9 / meta.bounds.size[0], 16 / meta.bounds.size[1]);
                const planted = rooted(light, -x, z + 55, scale, 'light hazard', 0, false); planted.small = true;
            }
        }
        const trailCount = 3 + Math.floor(hash(z + seed * 7) * 5);
        const approach = Math.min(154, Math.max(65, (j ? offsets[j] - offsets[j - 1] : lead) * .72));
        for (let n = 1; n <= trailCount; n++) {
            const fraction = n / (trailCount + 1), bend = fraction * fraction * (3 - 2 * fraction);
            pickups.push({ id: ++id, kind: 'coin', x: mix(previous.x, x, bend), y: mix(previous.y, y, bend),
                z: z - approach * (1 - fraction) - 9, radius: 2.8, collected: false, risk: false });
        }
        if (pressure?.rhythm === 'reward' && j === rewardStep) {
            const approachCoins = pickups.slice(-trailCount);
            for (const coin of approachCoins.slice(-ROUTE.rewardCrystals)) coin.kind = 'crystal';
        }
        // One deliberate reward line, rather than a ring on every obstacle.
        if (j === rewardStep) {
            pickups.push({ id: ++id, kind: 'ring', x: mix(x, riskX, .55), y: mix(y, riskY, .55), z: z - 46, speedGate: serial > 1 && hash(seed + serial * 113) > .48, radius: Math.max(5.5, span * .6), collected: false, risk: true });
            for (let n = 0; n < 3; n++)
                pickups.push({ id: ++id, kind: 'crystal', x: riskX, y: riskY, z: z + 36 + n * 20, radius: 2.5, collected: false, risk: true });
        }
        if (j === 1) {
            const kinds: ItemKind[] = ['shield', 'multiplier', 'slow', 'turbo', 'repair'];
            pickups.push({ id: ++id, kind: kinds[Math.floor(rand() * 5)], x: clamp(x - 8, -AIRSPACE.softEdge, AIRSPACE.softEdge), y: Math.min(AIRSPACE.ceiling - 2, y + 5), z: Math.min(z + 100, start + length - 10), radius: 3.5, collected: false, risk: true });
        }
        previous = { x, y };
    }
    if (serial === 1 && k === 'coast' && !p.generation?.recovery) {
        // Learn the controls through optional scored lines before the first
        // lethal structure. A generous grace period must still feel like play.
        const direction = hash(seed + 1709) < .5 ? -1 : 1;
        const lessonStyle = hash(seed + 679) < .5 ? [1, -.4, -1] : [-.45, 1, .48];
        const orientation = [.18 + hash(seed + 431) * .09, .40 + hash(seed + 789) * .09, .64 + hash(seed + 73) * .08].map((fraction, i) => ({ z: start + lead * fraction,
            x: direction * lessonStyle[i] * (7 + hash(seed + i * 8191) * 6),
            y: 21 + hash(seed + i * 1777 + 71) * 10 }));
        route.unshift(...orientation.map(point => ({ ...point, width: Math.max(20, span * 1.4), height: 10, dangerX: point.x, dangerY: point.y, role: 'orientation' })));
        let previous = { x: from.x, y: from.y, z: start };
        for (const point of orientation) {
            for (let n = 1; n <= 6; n++) {
                const t = n / 7;
                pickups.push({ id: ++id, kind: 'coin', x: mix(previous.x, point.x, t), y: mix(previous.y, point.y, t), z: mix(previous.z, point.z, t), radius: 2.8, collected: false, risk: false });
            }
            if (point !== orientation[1]) pickups.push({ id: ++id, kind: 'ring', ...point, radius: Math.max(6, span * .6), collected: false, risk: false });
            previous = point;
        }
    }
    // The route is authored first. District plots and their moving traffic must leave its swept envelope open.
    district = true;
    const knots = [{ x: from.x, y: from.y, z: start }, ...route.flatMap((r, index) => {
        const approach = gateHold(route[index - 1] ?? { ...from, z: start }, r);
        const exit = gateHold(r, route[index + 1] ?? { ...r, z: start + length });
        return [{ x: r.x, y: r.y, z: r.z - approach }, { x: r.x, y: r.y, z: r.z + exit }];
    }), { x: route.at(-1)!.x, y: route.at(-1)!.y, z: start + length }];
    // Leave a straight approach for a pilot finishing a turn later than the
    // guide. Check both polylines, including the hand-off at a sector seam.
    const lateLine = [knots[0], ...route.flatMap(r => [
        { x: r.x, y: r.y, z: r.z - 60 }, { x: r.x, y: r.y, z: r.z + 60 },
    ])];
    const corridorClear = (placement: Placement) => {
        const meta = catalog.byId.get(placement.model)!, m = { bounds: meta.motionBounds ?? meta.bounds };
        const box = transformBox(m.bounds.min.map((v, i) => (v + m.bounds.max[i]) / 2), m.bounds.size,
            placement, { x: placement.sx, y: placement.sy, z: placement.sz }, placement.yaw);
        if (placement.move) {
            box.min[placement.move.axis] -= placement.move.amplitude;
            box.max[placement.move.axis] += placement.move.amplitude;
        }
        const clearance = { x: Math.max(span * .5 + .8, span * .34 + (placement.role === 'course divider' ? 6 : 2.4)), y: 5.5, z: 12 };
        for (const line of [knots, lateLine]) for (let i = 1; i < line.length; i++) {
            if (line[i].z + clearance.z < box.min.z || line[i - 1].z - clearance.z > box.max.z) continue;
            if (sweepAABB(line[i - 1], line[i], box, clearance)) return false;
        }
        return true;
    };
    // Decorative slalom flanks must leave the entire bend open, including the
    // space after a route marker where the pilot starts changing direction.
    const rejectedFlanks = new Set(placements.filter(o => ['course flank', 'outer flank', 'course divider', 'moving', 'light hazard'].includes(o.role) && !corridorClear(o)));
    const rejectedGroups = new Set([...rejectedFlanks].map(o => o.group).filter(Boolean));
    for (let i = placements.length - 1; i >= 0; i--)
        if (rejectedFlanks.has(placements[i]) || placements[i].group && rejectedGroups.has(placements[i].group)) placements.splice(i, 1);
    // Plots already accepted in this encounter never move during construction.
    const occupiedBounds = new WeakMap<Placement,ReturnType<typeof transformBox>>();
    const boxFor = (p: Placement) => {
        const cached = occupiedBounds.get(p);
        if (cached) return cached;
        const meta = catalog.byId.get(p.model)!, bounds = meta.motionBounds ?? meta.bounds;
        const box = transformBox(bounds.min.map((v, i) => (v + bounds.max[i]) / 2), bounds.size, p, { x: p.sx, y: p.sy, z: p.sz }, p.yaw);
        if (p.move) { box.min[p.move.axis] -= p.move.amplitude; box.max[p.move.axis] += p.move.amplitude; }
        occupiedBounds.set(p,box);
        return box;
    };
    const signature = /lighthouse|tower|beacon|windmill|lift|crane|lookout|turbine/;
    const plot = (model: string, x: number, z: number, scale: number, role = 'district', yaw = 0,
        options: { move?: Placement['move']; base?: number; collision?: boolean } = {}) => {
        const meta = catalog.byId.get(model);
        if (!meta) return undefined;
        // Scale props before rooting and occupancy checks, including rotated
        // furnishings. Width-limited landmarks and bridge openings stay fixed.
        if (role === 'moving' || role === 'village square' || role === 'furnishing' || role === 'quay cargo')
            scale = Math.max(scale, 8.5 / Math.max(...meta.bounds.size));
        if (terrain && signature.test(model) && placements.some(other =>
            other.model === model && Math.abs(other.z-z)<185)) return undefined;
        const begin = placements.length;
        const placed = options.base === undefined ? rooted(model, x, z, scale, role, yaw)
            : put(model, x, options.base - meta.bounds.min[1] * scale, z, scale, scale, scale, role, yaw, false, undefined, true)!;
        placed.move = options.move;
        placed.collision = options.collision ?? true;
        if (!placed.collision) for (const item of placements.slice(begin)) item.collision = false;
        if (placements.slice(begin).some(o => !corridorClear(o))) { placements.splice(begin); return undefined; }
        const older = placements.slice(0, begin).filter(o => o.role !== 'rail' && Math.abs(o.z - z) < 240).map(boxFor);
        const overlap = placements.slice(begin).some(o => {
            const b = boxFor(o);
            return older.some(a => Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x) > .2 &&
                Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y) > .1 &&
                Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z) > .2);
        });
        if (overlap) { placements.splice(begin); return undefined; }
        return placed;
    };
    if (terrain) {
        // Sample the wing envelope along each leg, including the transition
        // between two districts. A roof far below the pilot does not count
        // towards the density target. Reserve these lots before small props.
        const edges = [...terrain.edges, ...place.working, ...place.buildings];
        const gap = terrain.hard ? 82 : p.generation?.pressure?.rhythm === 'rest' ? 134 : 108;
        const margin = Math.max(span * .5 + 1.6, span * .34 + (terrain.hard ? 3.8 : 5.2));
        const startClear = serial === 1 ? start + FIELD.approach.introClear : start + 24;
        const at = (z: number) => {
            const next = knots.findIndex(k => k.z >= z);
            if (next < 1) return next === 0 ? knots[0] : knots[knots.length-1];
            const a = knots[next-1], b = knots[next];
            const t = clamp((z-a.z)/Math.max(.001,b.z-a.z),0,1);
            return { x:mix(a.x,b.x,t), y:mix(a.y,b.y,t) };
        };
        let last = '';
        const raise = (z:number, sign:number, tall:boolean, salt:number) => {
            const ranked = variety(edges, z, salt);
            for (const [n, id] of ranked.entries()) {
                if (id === last && n+1 < ranked.length) continue;
                const m = catalog.byId.get(id);
                if (!m) continue;
                const box = m.motionBounds ?? m.bounds;
                const target = (tall ? 66 : 40) + hash(salt+n*379)*18;
                const scale = Math.min(target/m.bounds.size[1], 55/box.size[2], 81/box.size[0]);
                if (scale*m.bounds.size[1] < 34) continue;
                const front = z - box.max[2]*scale, back = z - box.min[2]*scale;
                if (front < start+3 || back > end-8) continue;
                // Use the near edge of the *whole* swept footprint, including
                // rotating blades and the optional inside reward line.
                let limit = Math.max(sign*at(front-8).x,sign*at(back+8).x);
                for (const k of knots) if (k.z >= front-8 && k.z <= back+8) limit = Math.max(limit,sign*k.x);
                for (const r of route) if (Math.abs(r.z-z) < 75)
                    limit = Math.max(limit, sign*r.dangerX-1);
                const edge = sign*(limit+margin);
                if (sign*edge > AIRSPACE.halfWidth-1) continue;
                const x = edge - scale*(sign>0 ? box.min[0] : box.max[0]);
                if (plot(id,x,z,scale,'cutting')) { last=id; return true; }
            }
            return false;
        };
        // Stagger the mouths of bends. The second formation can be an offset
        // shoulder, a narrower paired cut, or a single open-sided fly-by.
        // Beyond this exit the next, as yet unknown, route can turn either way.
        // Prevent asynchronous generation of that turn from removing a tower.
        const end = route[route.length-1].z + 60;
        let previous = start;
        for (let i=0;i<=route.length;i++) {
            const r = route[i];
            const stop = r?.z ?? end;
            const delta = stop-previous;
            const count = Math.max(1,Math.round(delta/gap));
            for (let j=0;j<count;j++) {
                const salt = seed + serial*7151 + i*167 + j*937;
                const z = previous + delta*(j+.32+hash(salt)*.36)/count;
                if (z < startClear || z > end-18) continue;
                const centre = at(z);
                const side = Math.abs(centre.x)>5 ? -Math.sign(centre.x) : hash(salt+59)<.5 ? 1 : -1;
                const tall = (i+j)%2===0 || hash(salt+109)<.52;
                const near = placements.some(o=>{
                    if (!o.collision || Math.abs(o.z-z)>gap*.32) return false;
                    const b=boxFor(o);
                    return b.max.y>Math.max(32,centre.y+6) && b.min.x<22 && b.max.x>-22;
                });
                if (!near && !raise(z,side,tall,salt))
                    raise(z+12,-side,tall,salt+1024);
                if (!near && hash(salt+26)<(terrain.hard ? .63 : .38))
                    raise(z+(hash(salt+81)-.5)*52,-side,!tall,salt+240);
            }
            previous=stop;
        }
    }
    // Keep the opening physically legible at flight altitude. Low houses alone
    // never form a slalom, even if the abstract waypoints suggest one.
    const pillarModels: Record<ThemeId, string> = {
        coast: 'sea_stacks', village: 'bell_tower', city: 'tower_block', ice: 'jagged_ice_spire',
        desert: 'sandstone_spire', forest: 'rocky_ridge', farm: 'grain_silo',
        korea: variant === 0 ? 'tower_block' : variant === 3 ? 'sea_stacks' : 'rocky_ridge',
        river: 'rocky_ridge', landmark: 'rocky_ridge', aurora: 'jagged_ice_spire',
        volcano: 'sea_stacks', waterfall: 'waterfall_cliff',
    };
    const shoulderDeck = [pillarModels[k], ...silhouettes];
    // Give a pronounced turn a recognisable inside edge. Wide, low objects
    // alone can be overflown indefinitely at cruise altitude.
    const technical = p.generation?.difficulty==='standard' || p.generation?.difficulty==='expert';
    const turnModels: Partial<Record<ThemeId,string>> = {
        forest:'pine_tree_single', river:'lookout_tower', waterfall:'lookout_tower',
        ice:'jagged_ice_spire', aurora:'jagged_ice_spire', farm:'grain_silo',
    };
    const turnModel = turnModels[k];
    if (technical && turnModel) {
        const landmark = catalog.byId.get(turnModel);
        const bends = route.filter(r => Math.abs(r.x) > span * .34 + 7 && r.role !== 'orientation')
            .sort((a,b) => Math.abs(b.x)-Math.abs(a.x));
        if (landmark) for (const bend of bends) {
            const size = landmark.bounds.size;
            const height = 35 + 9 * hash(bend.z + seed);
            const scale = Math.min(height / size[1], (Math.abs(bend.x) - span*.34 - 5) * 2 / size[0], 23 / size[2]);
            if (size[1] * scale < 28) continue;
            const side = Math.sign(bend.x);
            const offset = side * (hash(seed + bend.z*7) - .5) * 4;
            const x = offset - (landmark.bounds.max[0] + landmark.bounds.min[0]) * .5 * scale;
            if ([-38, 34, -15].some(d => plot(turnModel, x, bend.z+d, scale, 'inside turn'))) break;
        }
    }
    for (const point of route) {
        if (point.role === 'orientation') continue;
        const pressure = p.generation?.difficulty === 'expert' ? 1 : p.generation?.difficulty === 'relaxed' ? 0 : .55;
        const clearance = Math.max(span * .34 + 3.8, 8.5 - pressure * 1.5);
        for (const side of [-1, 1]) {
            // A bend can have a tall inside landmark, a staggered shoulder or a pair.
            // Keep inhabited capes to one lighthouse per district.
            const roll = hash(seed + point.z * .37 + side * 311);
            if (side * point.x < 0 && roll < .35) continue;
            const id = variety(shoulderDeck, point.z, side)[0];
            const pillar = catalog.byId.get(id === 'lighthouse' ? pillarModels[k] : id);
            if (!pillar) continue;
            const scale = Math.min((34 + pressure * 10 + roll * 14) / pillar.bounds.size[1], 58 / pillar.bounds.size[0], 44 / pillar.bounds.size[2]);
            // Account for asymmetric authored bounds, not just nominal width.
            const edge = side > 0 ? pillar.bounds.min[0] : pillar.bounds.max[0];
            // Preserve the optional gold lane as well as the mint centre line.
            const laneClearance = Math.max(clearance, side * (point.dangerX - point.x) + span * .34 + 2.4);
            const x = point.x + side * laneClearance - edge * scale;
            const inside = side > 0 ? x + pillar.bounds.min[0] * scale < AIRSPACE.halfWidth : x + pillar.bounds.max[0] * scale > -AIRSPACE.halfWidth;
            if (inside) plot(pillar.id, x, point.z + (roll - .5) * 36, scale, 'route shoulder');
        }
    }
    // Use the space between gates as an approach. A low roof rewards an early
    // climb; on a turn the outer structure occupies the unused part of the lane.
    const margin = FIELD.approach.wingMargin + (technical ? 0 : FIELD.approach.beginnerMargin);
    if (p.generation) {
        const spec=FIELD.approach;
        const hard=p.generation.difficulty==='expert';
        let prev={x:from.x,y:from.y,z:start};
        for (const [index,gate] of route.entries()) {
            const begin=prev; prev=gate;
            if (gate.role==='orientation' || gate.z-begin.z<spec.minLeg) continue;
            const noise=hash(seed+serial*941+index*709);
            const skew = hash(seed + index * 179 + serial * 653);
            const stations=hard || (technical && noise<spec.secondChance)
                ? [.21 + skew * .2, .62 + hash(gate.z + seed) * .2] : [.35 + skew * .33];
            for (const [j,station] of stations.entries()) {
                const t=station+(noise-.5)*.12, z=mix(begin.z,gate.z,t);
                const u=clamp((z-begin.z-60)/Math.max(1,gate.z-begin.z-120),0,1);
                const cx=mix(begin.x,gate.x,u*u*(3-2*u)), cy=mix(begin.y,gate.y,u*u*(3-2*u));
                const below=technical && cy>=spec.riseThreshold && noise+j>.7 && j===0;
                const flankModels = k === 'waterfall'
                    ? [family.spire, 'lookout_tower', 'pine_tree_single', 'rocky_ridge']
                    : [family.spire, pillarModels[k], family.wall];
                const deck = variety(below ? [family.roof, ...place.working, ...place.buildings, family.wall] : [...flankModels, ...silhouettes], z, index + j);
                const firstSide=Math.abs(cx)>spec.sideBias ? (cx>0?-1:1) : (hash(seed+z*.47)>.5?1:-1);
                for (let attempt=0;attempt<spec.trials;attempt++) {
                    const side=attempt===1?-firstSide:firstSide;
                    const model=deck[attempt % deck.length], meta=catalog.byId.get(model);
                    if (!meta) continue;
                    const size = meta.bounds.size;
                    const flank = cx + side * (span * .34 + margin + attempt);
                    const height = below
                        ? cy - groundAt(cx,z,k,seed,variant) - spec.roofClearance
                        : spec.flankHeight + noise * 9;
                    if (height < 7) continue;
                    const scale = Math.min(height / size[1], spec.modelWidth / size[0], spec.modelDepth / size[2]);
                    const edge = side > 0 ? meta.bounds.min[0] : meta.bounds.max[0];
                    const x = below ? cx : flank - edge * scale;
                    if (x + meta.bounds.max[0] * scale < -AIRSPACE.softEdge || x + meta.bounds.min[0] * scale > AIRSPACE.softEdge) continue;
                    if (terrain && serial===1 && z<120) continue;
                    if (plot(model,x,z,scale,below?'approach rooftop':'approach bend')) break;
                }
            }
        }
    }
    // Reserve a flight-height landmark on long district approaches before
    // low rooftops consume the available plots at a terrain tile boundary.
    if (technical && serial > 1 && lead >= 155) {
        const side = from.x + route[0].x > 0 ? -1 : 1;
        const model = turnModels[k] ?? pillarModels[k];
        const meta = catalog.byId.get(model);
        if (meta) {
            const scale = Math.min(21/meta.bounds.size[0], 37/meta.bounds.size[1], 29/meta.bounds.size[2]);
            const edge = side > 0 ? meta.bounds.min[0] : meta.bounds.max[0];
            for (const fraction of [.34, .56, .15]) {
                const z = start + fraction * lead;
                const x = side * (15 + hash(seed + z) * 6) - edge * scale;
                if (meta.bounds.size[1] * scale >= 19 && plot(model, x, z, scale, 'district approach')) break;
            }
        }
    }
    for (const item of districtLayout(k, variant, seed, start, length)) {
        const meta = catalog.byId.get(item.model);
        if (!meta) continue;
        const base = item.site === 'water' || item.site === 'bank' ? groundAt(item.x, item.z, k, seed, variant) : undefined;
        const close = Math.abs(item.x) - meta.bounds.size[0] * item.scale * .5 <= AIRSPACE.halfWidth;
        plot(item.model, item.x, item.z, item.scale, item.role, item.yaw, { base, collision: close && item.role !== 'furnishing' });
    }
    const village = k === 'village' || k === 'korea' && variant === 1;
    // Landmark lots use real LOD0 footprints. Reserve ground before the skyline,
    // keeping every corner outside the piloted lane and the horizon visible.
    for (const site of regionalSites(k, seed, start, length, serial)) {
        const meta = catalog.byId.get(site.model);
        if (!meta || meta.region !== k) continue;
        const {size, min, max} = meta.bounds;
        const scale = Math.min(site.height/size[1], 36/size[0], 30/size[2]);
        const radius = Math.hypot(Math.max(-min[0],max[0]),Math.max(-min[2],max[2]))*scale;
        for (const lot of site.lots) {
            const {x,z} = lot;
            if (Math.abs(x)-radius < AIRSPACE.halfWidth+4 || z-radius<start || z+radius>start+length) continue;
            const base = groundAt(x,z,k,seed,variant);
            if (base <= WATER_LEVEL+.01 && isWaterLandscape(k,variant)) continue;
            const slope = [-1,1].some(dx => [-1,1].some(dz => Math.abs(groundAt(
                x+dx*size[0]*scale*.38, z+dz*size[2]*scale*.38, k, seed, variant)-base)>2.5));
            if (slope) continue;
            if (plot(site.model,x,z,scale,'regional landmark',lot.yaw,{collision:false,base})) break;
        }
    }
    // Architecture is grouped into recognisable places with deliberate breathing
    // room. Opposing, evenly spaced exhibition rows flatten the entire world.
    const placeBuilding = (model: string, x: number, z: number, width: number, depth: number, high: number, role = 'district', yaw = 0) => {
        const meta = catalog.byId.get(model); if (!meta) return undefined;
        const displayScale = Math.max(...meta.bounds.size) <= 12 ? 1.17 : 1;
        const placed = plot(model, x, z, Math.min(width / meta.bounds.size[0], depth / meta.bounds.size[2], high / meta.bounds.size[1]) * displayScale, role, yaw);
        if (placed && Math.abs(x) - width / 2 > AIRSPACE.halfWidth) {
            // Set-back buildings explain the district; they are scenery rather
            // than inaccessible collision targets outside the flight corridor.
            placed.collision = false;
            for (const item of placements) if (item.group === placed.group) item.collision = false;
        }
        return placed;
    };
    // A market gathers around one square, a headland has scattered outposts,
    // and a working quay follows the water in a line of short terraces.
    const layout = patternIndex % 4;
    const blockLength = [190, 124, 160, 210][layout];
    const clusters = Math.max(3, Math.min(18, Math.ceil(length / blockLength)));
    const blocks = Array.from({ length: clusters }, (_, i) => .32 + hash(seed + serial * 149 + i * 719) ** 1.3 * 1.9);
    const blockTotal = blocks.reduce((total, size) => total + size, 0);
    let cursor = 0;
    for (let cluster = 0; cluster < clusters; cluster++) {
        const centre = start + 45 + (cursor + blocks[cluster] * (.18 + rand() * .52)) / blockTotal * (length - 160);
        cursor += blocks[cluster];
        // Vary frontage and density so districts open onto working basins,
        // fields or water instead of repeating a straight wall of props.
        const side = coastal ? 1 : rand() < .5 ? -1 : 1;
        const frontage = 25.5 + rand() * 4;
        const count = (city || layout === 1 ? 3 : 2) + Math.floor(rand() * 3);
        for (let n = 0; n < count; n++) {
            const lot = rand();
            const z = Math.min(start + length - 24, centre + (layout === 1 ? Math.floor(n / 2) * 32 : n * (19 + rand() * 19)));
            const model = variety(place.buildings, z, lot)[0];
            const x = side * (frontage + (layout === 1 ? (n % 2) * 8 : layout === 3 ? n * 2 : rand() * 9));
            placeBuilding(model, x, z, 14 + rand() * 7, 20 + rand() * 11, city ? 40 + rand() * 24 : 21 + rand() * 13, 'district', (side < 0 ? Math.PI : 0) + (rand() - .5) * .16);
        }
        if (cluster % 2 === 0 || !coastal) {
            const model = place.working[(cluster + serial) % place.working.length];
            placeBuilding(model, coastal ? 29 : side * 27, centre + 22, 15, 23, 29, 'working district', coastal ? Math.PI : 0);
        }
        if (coastal) {
            // A harbour has a working quay on its landward side and a distinct
            // water channel. Native boat hulls keep their authored waterline.
            if (place.id === 'working-harbour') {
                placeBuilding('cargo_container', 30, centre + 105, 7, 12, 6, 'quay cargo');
                placeBuilding('cargo_container', 37, centre + 109, 7, 12, 6, 'quay cargo');
            }
            const boat = [family.mover, 'fishing_boat', 'rescue_tug', 'coastal_rescue_patrol_boat'][Math.floor(rand() * 4)];
            if (isWatercraft(boat)) {
                const native = catalog.byId.get(boat);
                if (native) {
                    const scale = Math.min(1.15, 12 / native.bounds.size[0], 24 / native.bounds.size[2]);
                    const placed = put(boat, -21 - rand() * 26, WATER_LEVEL, centre + 55, scale, scale, scale,
                        'harbour traffic', cluster % 2 ? Math.PI : 0, false,
                        { axis: 'z', amplitude: 16, frequency: .11, phase: rand() * Math.PI * 2 });
                    if (placed && !corridorClear(placed)) placements.pop();
                }
            }
            if (cluster === 1) put('buoy_markers', -24, WATER_LEVEL, centre + 110, 1, 1, 1, 'channel markers', 0, false, undefined, false, false);
        }
        else if (village) {
            placeBuilding('covered_well', side * 25, centre + 105, 7, 7, 8, 'village square');
            placeBuilding('decorative_tree', side * 27, centre + 125, 7, 8, 10, 'village square');
        }
    }
    if (coastal || village || city) {
        let homes = placements.filter(p => p.role === 'district' || p.role === 'working quay').length;
        for (let i = 0; homes < 12 && i < 96; i++) {
            const side = coastal || rand() > .5 ? 1 : -1;
            const z = start + 24 + ((i * .61803398875 + hash(seed)) % 1) * (length - 48);
            const model = variety(place.buildings, z, rand())[0];
            if (placeBuilding(model, side * (25 + rand() * 12), z, 13 + rand()*4, 16 + rand()*5, city ? 38 : 22, 'district', side < 0 ? Math.PI : 0)) homes++;
        }
    }
    // Connect sparse district edges with landscape, never an extra compulsory
    // obstacle or another reward chain. Global cells prevent segment seams.
    for (let cell = Math.ceil(start / 160); cell * 160 < start + length; cell++) {
        const z = Math.min(start + length - 12, cell * 160 + hash(seed + cell * 79) * 45);
        const nearby = placements.some(o => Math.abs(o.z - z) < 85 && o.role !== 'foundation' && catalog.byId.get(o.model)!.bounds.size[1] * o.sy > 20);
        if (nearby) continue;
        const side = hash(seed + cell * 109) < .5 ? -1 : 1;
        const naturalModel = catalog.byId.get(coastal ? 'sea_stacks' : k === 'ice' || k === 'aurora' ? 'jagged_ice_spire' : k === 'desert' || k === 'volcano' ? 'sandstone_spire' : 'rocky_ridge');
        if (!naturalModel) continue;
        const scale = Math.min((23 + hash(seed + cell * 173) * 15) / naturalModel.bounds.size[1], 24 / naturalModel.bounds.size[0], 35 / naturalModel.bounds.size[2]);
        const landscape = rooted(naturalModel.id, side * (AIRSPACE.halfWidth + 27), z, scale, 'landscape transition', hash(seed + cell * 31) * .4, false);
        landscape.collision = false;
    }
    // Fill gaps at cockpit height with the local skyline. Setbacks take the
    // entire mesh bounds into account, including asymmetrical cliff assets.
    const horizons: Record<ThemeId, readonly string[]> = {
        coast:['sea_stacks','stormworn_sea_cave','rocky_headland_lighthouse'],
        village:['hilltop_stone_silo_farm','village_church','village_grain_mill'],
        city:['triangular_office_tower','curved_glass_office_plaza','tower_block'],
        ice:['ice_canyon_needle_pair','glacier_cliff','blue_ice_cathedral'],
        desert:['mesa_cliff','sandstone_spire','wind_carved_canyon_citadel'],
        forest:['mountain_peak','mountain_forest_firewatch','rocky_ridge'],
        farm:['farm_water_tower','hilltop_stone_silo_farm','grain_silo'],
        korea:variant===0 ? ['tower_block','seoul_tower'] : variant===3 ? ['sea_stacks','coastal_bridge'] : ['mountain_temple_main_hall','fortress_wall_gate','rocky_ridge'],
        river:['rocky_ridge','misty_lake_rock_islets','waterfall_cliff'],
        landmark:['cliffside_castle','mountain_peak','natural_arch'],
        aurora:['glacier_cliff','frozen_waterfall_gorge','jagged_ice_spire'],
        volcano:['columnar_basalt_outcrop','mesa_cliff','rocky_ridge'],
        waterfall:['alpine_waterfall_traverse','waterfall_cliff','fern_basalt_grotto'],
    };
    const skyline = horizons[k];
    for (let cell=Math.ceil(start/FIELD.skylineCell);cell*FIELD.skylineCell < start+length;cell++) {
        const roll=hash(seed+cell*823);
        const z=clamp((cell+.18+.58*roll)*FIELD.skylineCell,start+8,start+length-8);
        if (placements.some(q=>Math.abs(z-q.z)<FIELD.densityRadius && Math.abs(q.x)<76 &&
            catalog.byId.get(q.model)!.bounds.size[1]*q.sy>=18)) continue;
        const meta=catalog.byId.get(skyline[Math.floor(hash(seed+cell*991)*skyline.length)]);
        if (!meta) continue;
        const side=hash(seed+cell*409)<.5?-1:1;
        const scale=Math.min(FIELD.skylineWidth/meta.bounds.size[0],FIELD.skylineDepth/meta.bounds.size[2]);
        const height=(FIELD.skylineHeight+roll*FIELD.skylineHeightVariation)/meta.bounds.size[1];
        const groundX=side*(AIRSPACE.halfWidth+FIELD.skylineClearance+roll*6) -
            (side>0?meta.bounds.min[0]:meta.bounds.max[0])*Math.min(height,scale);
        const outcrop=rooted(meta.id,groundX,z,Math.min(height,scale), 'sector skyline',0,false);
        outcrop.collision=false;
    }
    if (city) {
        const track = catalog.byId.get('rail_track');
        if (track) {
            for (let n = 0; n < Math.floor(length / 12); n++)
                put('rail_track', 18, 1.5 - track.bounds.min[1], start + n * 12, 1, 1, 1, 'rail', 0, false, undefined, true, false);
            const motion = { axis: 'z' as const, amplitude: 38, frequency: .13, phase: rand() * 6 };
            const train = plot(catalog.byId.has('urban_street_tram') ? 'urban_street_tram' : 'city_train', 18, start + length * .28, 1, 'moving', 0,
                { base: 1.5 + track.bounds.size[1], move: motion });
            if (train) { train.supported = true; train.supportModel = 'rail_track'; }
        }
        for (let n = 0; n < 4; n++) {
            const car = plot(n === 2 && catalog.byId.has('articulated_city_bus') ? 'articulated_city_bus' : 'road_car', n % 2 ? -5 : 5,
                start + 70 + n * (length - 150) / 4, 1, 'moving', n % 2 ? Math.PI : 0,
                { move: { axis: 'z', amplitude: 32, frequency: .19, phase: rand() * 6 } });
            if (car) car.small = true;
        }
    }
    if (p.generation) {
        const spec=FIELD.approach;
        const occupied=placements.filter(q=>{
            if (!q.collision || q.role==='foundation') return false;
            const meta=catalog.byId.get(q.model)!, b=meta.motionBounds??meta.bounds;
            const box=transformBox(b.min.map((v,i)=>(v+b.max[i])/2),b.size,q,{x:q.sx,y:q.sy,z:q.sz},q.yaw);
            const edge = terrain ? 22 : AIRSPACE.halfWidth;
            return box.max.y >= (terrain ? 29 : spec.flightFloor) && box.min.y<AIRSPACE.ceiling && box.max.x>=-edge && box.min.x<=edge;
        }).map(q=>q.z).sort((a,b)=>a-b);
        const edge = serial === 1 ? start + spec.introClear : start;
        const markers = [edge, ...occupied.filter(z => z > edge && z < start + length), start + length];
        const slimLandmarks: Partial<Record<ThemeId, string>> = {
            farm: 'farm_water_tower', ice: 'polar_lighthouse', aurora: 'polar_lighthouse',
            waterfall: 'lookout_tower', forest: 'pine_tree_single', river: 'lookout_tower',
        };
        const models = [...new Set([...(terrain?.edges ?? []), pillarModels[k], slimLandmarks[k], family.spire, family.wall])];
        const fillAt = (z: number) => {
            const next = knots.findIndex(p => p.z >= z);
            if (next < 1) return false;
            const a = knots[next - 1], b = knots[next];
            const cx = mix(a.x, b.x, clamp((z - a.z) / Math.max(1, b.z - a.z), 0, 1));
            const outside = cx > 0 ? -1 : 1;
            for (const direction of [outside, -outside]) {
                for (const id of variety(models, z, direction)) {
                    const meta = id && catalog.byId.get(id);
                    if (!meta) continue;
                    const size = meta.bounds.size;
                    const scale = terrain
                        ? Math.min(45 / size[0], 38 / size[2], (44+hash(z+seed)*22) / size[1])
                        : Math.min(spec.infillWidth / size[0], spec.infillDepth / size[2], spec.infillHeight / size[1]);
                    const inner = cx + direction * (span * .34 + margin + 2);
                    if (Math.abs(inner) > AIRSPACE.softEdge) continue;
                    const x = inner - (direction > 0 ? meta.bounds.min[0] : meta.bounds.max[0]) * scale;
                    if (groundAt(x, z, k, seed, variant) + size[1] * scale < spec.flightFloor + 3) continue;
                    if (plot(meta.id, x, z, scale, 'approach landmark')) return true;
                }
            }
            return false;
        };
        for (let i = 1; i < markers.length; i++) {
            const distance = markers[i] - markers[i - 1];
            // Two adjacent districts both contribute to the gap at their shared edge.
            const seam = (i === 1 && serial > 1) || i === markers.length - 1;
            const spacing = (terrain ? 155 : technical ? spec.maxEmpty : spec.beginnerEmpty) * (seam ? spec.seamFraction : 1);
            const intervals = Math.ceil(distance / spacing);
            for (let j = 1; j < intervals; j++) {
                const station = markers[i - 1] + distance * j / intervals;
                const shift = Math.min(spec.stationShift, distance / intervals / 3);
                if (!fillAt(station) && !fillAt(station + shift)) fillAt(station - shift);
            }
        }
    }
    // A setback measured at the lot centre can leave a roof, crane or
    // pier in reach of a banked wing. Use the full animated world bounds.
    const reach = AIRSPACE.halfWidth + span * .5;
    for (const item of placements) {
        if (item.collision || item.role === 'rail') continue;
        const { min, max } = boxFor(item);
        if (min.x <= reach && max.x >= -reach && min.y <= AIRSPACE.ceiling + span * .5 && max.y >= 0)
            item.collision = true;
    }
    return { entry: { x: from.x, y: from.y }, id: p.id, title: p.name, en: p.en, theme: k, variant, start, length, route, placements, pickups, passed: new Set() };
}
export function validateReachability(e: Encounter, speed: number, handling: number, span: number, from: {
    x: number;
    y: number;
    z: number;
}) {
    let prev = from;
    for (const route of e.route) {
        if (route.z <= from.z)
            continue;
        const travel = (route.z - prev.z) / speed, needed = Math.max(Math.abs(route.x - prev.x) / (18 * handling), Math.abs(route.y - prev.y) / (12 * handling)) + .6;
        if (travel < needed || route.width < span * 1.35 || route.height < 4.5)
            return false;
        prev = route;
    }
    return true;
}
