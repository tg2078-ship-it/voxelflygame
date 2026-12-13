import { hash } from './data';
import type { Pattern } from './patterns';
import type { ThemeId } from './types';

// The first deck spans the flying lane, the second gives a bend its inside
// edge. Keep slender silhouettes for narrow lots and broad ones for cuttings.
type Geography = { spans: string[]; edges: string[] };
const regions: Record<ThemeId, Geography> = {
    coast: { spans:['coastal_bridge','rocky_arch'], edges:['sea_stacks','harbor_boat_lift','rocky_headland_lighthouse','offshore_navigation_beacon','harbor_working_container_crane'] },
    village: { spans:['stone_arch_gate','roof_bridge'], edges:['bell_tower','horological_clock_tower','windmill','village_church'] },
    city: { spans:['elevated_road'], edges:['tower_block','skyscraper','triangular_office_tower','vertical_parking_carousel'] },
    ice: { spans:['ice_arch','frozen_bridge'], edges:['jagged_ice_spire','glacier_wall_segment','glacier_cliff'] },
    desert: { spans:['canyon_gate','natural_arch'], edges:['sandstone_spire','sandstone_wall_segment','mesa_cliff','desert_ore_hoist'] },
    forest: { spans:['narrow_bridge_arch','rocky_arch'], edges:['rocky_ridge','pine_tree_single','lookout_tower','mountain_peak'] },
    farm: { spans:['roof_bridge','stone_arch_gate'], edges:['grain_silo','wind_turbine','grain_bucket_elevator','farm_water_tower'] },
    korea: { spans:['stone_arch_gate','roof_bridge'], edges:['cliffside_castle','palace_wall_segment','korean_cliff_observation_tower'] },
    river: { spans:['narrow_bridge_arch','coastal_bridge'], edges:['rocky_ridge','lookout_tower','waterfall_cliff','mountain_peak'] },
    landmark: { spans:['stone_arch_gate','natural_arch'], edges:['cliffside_castle','korean_cliff_observation_tower','palace_wall_segment'] },
    aurora: { spans:['frozen_bridge','ice_arch'], edges:['glacier_cliff','polar_lighthouse','jagged_ice_spire','glacier_wall_segment'] },
    volcano: { spans:['natural_arch','rocky_arch'], edges:['rocky_ridge','sea_stacks','sandstone_spire','mesa_cliff'] },
    waterfall: { spans:['rocky_arch','narrow_bridge_arch'], edges:['waterfall_cliff','rocky_ridge','mountain_peak','lookout_tower'] },
};

export function courseGeography(p: Pattern, seed: number, serial: number) {
    const generation = p.generation;
    if (!generation?.technicalTerrain) return;
    const {theme,variant} = p;
    const urban = theme === 'korea' && variant === 0;
    const deck = urban ? regions.city : theme === 'korea' && variant === 3 ? regions.coast : regions[theme];
    const salt = seed + serial * 3863;
    // Choose an existing low approach first. Do not turn a promised climb
    // into a dive, or cover the easy first turn in the harbour.
    const candidates = p.steps.map(([action], index) => ({
        index, score: hash(salt + 613 * index) + (['under','arch','bridge','tunnel'].includes(action) ? 1 : 0),
        available: !(generation.harborDeparture && index === 0) && !['roof','over'].includes(action),
    })).filter(t => t.available).sort((a,b) => b.score-a.score);
    const spans = new Map<number,string>();
    const hard = generation.difficulty === 'expert';
    const pick = Math.floor(hash(salt+877)*deck.spans.length);
    if (!generation.recovery && candidates.length && (serial === 1 || hash(salt+51) > (hard ? .04 : .16))) {
        const entry = candidates[0].index;
        spans.set(entry,deck.spans[pick]);
        const second = candidates.find(t => Math.abs(t.index-entry)>=2);
        if (second && p.steps.length >= 4 && hash(salt+403)<(hard ? .6 : .25))
            spans.set(second.index,deck.spans[(pick+1)%deck.spans.length]);
    }
    return { spans, edges: deck.edges, hard };
}
