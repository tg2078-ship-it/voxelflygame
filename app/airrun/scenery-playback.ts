import type { AssetMeta } from './types';

// These are vertex motions in the finished game model, independent of a
// source GLB clip. Keep this list out of the flight/collision LOD policies.
// The asset audit verifies both directions of this map against the meshes.
const effects: Record<string, readonly [string, string]> = {
    diorama_breakwater: ['항로 표지등', 'Channel beacon'],
    diorama_fishmarket: ['어시장 종', 'Market bell'],
    diorama_mill: ['수차와 물살', 'Mill wheel'],
    diorama_canopy: ['승강장 조명', 'Platform lights'],
    diorama_hanok: ['연꽃 문양', 'Lotus medallion'],
    diorama_river_steps: ['계단 등불', 'River lights'],
    diorama_observatory: ['회전 관측기', 'Observatory dish'],
    diorama_trestle: ['교량 표시등', 'Bridge lights'],
    diorama_beacon: ['등대 렌즈', 'Lantern optics'],
    diorama_clock: ['시침과 분침', 'Clock hands'],
    diorama_terraces: ['정원 조명', 'Garden lights'],
    diorama_relay: ['회전 관측대', 'Relay scanner'],
    diorama_obelisk: ['태양 원반', 'Sun disc'],
    diorama_lookout: ['숲지기 안테나', 'Ranger antenna'],
    diorama_grain: ['곡물 환풍기', 'Silo fan'],
    diorama_pagoda: ['처마 풍경', 'Eave chimes'],
    diorama_lock: ['수문 권양기', 'Lock hoist'],
    diorama_bell: ['바람 종', 'Wind bell'],
    diorama_prism: ['빙정 반사광', 'Prism glints'],
    diorama_basalt: ['용암 균열', 'Lava vents'],
    diorama_falls: ['쌍폭포 물살', 'Twin falls'],
    diorama_mailport: ['바닷바람 깃발', 'Sea breeze'],
    diorama_mailpine: ['산바람 깃발', 'Pine breeze'],
    diorama_mailice: ['눈바람 깃발', 'Winter wind'],
    plaza_fountain: ['분수 물줄기', 'Cascade'],
    alpine_waterfall_traverse: ['계곡 물보라', 'Canyon spray'],
    waterfall_cliff: ['절벽 폭포', 'Cliff falls'],
    frozen_waterfall_gorge: ['얼음 반사광', 'Ice glints'],
    bird_flock: ['우편 갈매기 스카프', 'Courier scarf'],
    oasis_windpowered_noria: ['수로의 물결', 'Canal ripples'],
    offshore_navigation_beacon: ['수로 표지등', 'Navigation lamp'],
    city_metro_canopy_hub: ['승차 안내등', 'Platform lights'],
};
export function sceneryEffect(id: string, ko: boolean) {
    return effects[id]?.[ko ? 0 : 1];
}
export function hasPlayback(meta: Pick<AssetMeta, 'moving' | 'id'>) {
    return meta.moving || Object.hasOwn(effects, meta.id);
}
