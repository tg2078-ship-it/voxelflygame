import { cactus, seabird, shard, windPine } from './voxel-crafts';
import type { SceneryForm } from './scenery-form';

// A rock cap has a fractured rim, a weathered shoulder and a small patch of
// vegetation. The tree leans away from the sea, with staggered branch masses.
export const crags = new Set([
    'sea_stacks',
    'rocky_arch',
    'rocky_ridge',
    'mountain_peak',
    'columnar_basalt_outcrop',
    'glacier_cliff',
    'glacier_wall_segment',
    'weathered_coastal_arch',
    'fern_basalt_grotto',
    'natural_arch',
    'striped_slot_canyon',
    'layered_rocks',
    'mesa_cliff',
    'sandstone_spire',
    'red_mesa_sky_arch',
    'misty_lake_rock_islets',
    'waterfall_cliff',
    'stormworn_sea_cave',
]);

export function sculptSummit(p: SceneryForm, id: string, index: number) {
    const ice = id.startsWith('glacier') || id === 'mountain_peak';
    const hot = /mesa|layered|sandstone|slot|natural_arch/.test(id);
    const coast = /sea|coastal|rocky_arch/.test(id);
    const dark = ice ? 0x50779a : hot ? 0x95523b : id === 'rocky_arch' ? 0x6d575d : coast ? 0x665f5d : 0x384447;
    const stone = ice ? 0x8bc8df : hot ? 0xd37948 : id === 'rocky_arch' ? 0x92685d : coast ? 0x897968 : 0x5d6c63;
    const ground = ice ? 0xe3f5ff : hot ? 0xe7ab63 : coast ? 0x7e9d43 : 0x538752;
    const { fine, variant: v } = p;
    const dir = Math.sin(v * 7) > 0 ? 1 : -1;
    const toss = 0.65 + 0.28 * Math.sin(v + index * 6.4);
    // Taper into the scanned face. Break equal-size islands into a few
    // windward ribs, with bare stone showing between patches of vegetation.
    const breadth = 0.405 + toss * 0.154,
        cap = 0.018 + 0.072 * toss;
    const edge = 0.43 + 0.042 * dir,
        step = breadth * 1.53;
    p.block(0, 0, step, 0.67, -0.473, cap, stone);
    p.block(-0.056, 0, step + 0.185, 0.401, -0.22, cap - 0.038, dark);
    p.block(0.082, -0.035, 0.421, 0.805, -0.291, cap, stone);
    p.block(0, 0, step * 0.962, 0.65, cap - 0.022, cap + 0.046, ground);
    p.block(0, 0.016, step * 0.643, 0.798, cap - 0.021, cap + 0.049, ground);
    if (index % 4 === 2 && coast) {
        p.block(-0.124, 0.014, 0.284, 0.281, cap, 0.398, stone);
        p.block(0.113, 0.028, 0.271, 0.233, cap, 0.205, dark);
        if (fine) p.stand(seabird(), -0.156, 0.038, 0.393, 0.048, 0.6 * dir);
        return;
    }
    if (fine)
        for (let i = 0; i < 4; i++) {
            const a = i * 1.723 + v,
                x = edge * Math.cos(a),
                y = 0.302 * Math.sin(a);
            const height = cap * 0.82 + 0.085 * Math.sin(v + 41 * i);
            p.block(x, y, 0.179, 0.186, -0.306, height, i % 2 ? dark : stone);
            p.block(x, y, 0.166, 0.171, height - 0.024, height + 0.051, ground);
        }
    const pitch = Math.min(0.06, (p.rise * 0.059) / Math.max(0.05, p.width));
    if (ice) {
        if (id === 'mountain_peak' && index % 3 === 0) p.stand(windPine('snow'), 0, 0, cap + 0.023, pitch * 0.86);
        else p.stand(shard(true), 0.02, 0, cap + 0.036, pitch * (0.77 + toss * 0.44), dir * 0.18);
        return;
    }
    if (hot) {
        p.block(0.064, 0.044, 0.446, 0.389, cap, 0.29, stone);
        p.block(0.064, 0.044, 0.393, 0.328, 0.267, 0.336, ground);
        if (index % 2 === 0) p.stand(cactus(id === 'layered_rocks' ? 0xffad3c : 0xf45357), 0.056, 0.03, 0.332, pitch);
        else if (id === 'striped_slot_canyon' || id === 'sandstone_spire') p.stand(shard(false), 0.06, 0, 0.32, pitch * 0.617);
        else p.block(-0.135, 0.103, 0.171, 0.179, cap, 0.499, dark);
        return;
    }
    if (index === 0 || (index < 7 && Math.sin(v * 1.33 + index) > 0.03)) {
        const species = coast ? 'island' : id === 'fern_basalt_grotto' ? 'maple' : id === 'misty_lake_rock_islets' ? 'elm' : 'fir';
        p.stand(windPine(species), 0, 0.084, cap + 0.017, pitch * (0.852 + toss * 0.214), dir === 1 ? 0.155 : 3.303);
    } else {
        p.block(0.059, 0.137, 0.314, 0.245, cap, 0.326, 0x336344);
        p.block(0.029, 0.12, 0.251, 0.21, 0.311, 0.382, 0x77a94c);
    }
    p.block(0.227, -0.173, 0.239, 0.184, cap, 0.26, 0x487334);
    if (index > 1) p.block(-0.183, 0.147, 0.28, 0.236, cap, 0.277, 0x3b643f);
    if (fine)
        for (let i = 0; i < 3; i++)
            p.block(0.156 + i * 0.066, -0.174, 0.058, 0.061, 0.256, 0.309 + 0.035 * Math.cos(i * 17), i % 2 ? 0xfaba48 : 0xffefd0);
}
