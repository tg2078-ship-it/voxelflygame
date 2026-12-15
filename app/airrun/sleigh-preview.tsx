import { useEffect, useRef } from 'react';
import { VoxelPrint } from './voxel-print';
import { Sleigh } from './sleigh';

/** Project the very same articulated rig onto the printed card without
 * creating a second WebGL context or loading duplicate models. */
export default function SleighPreview({ reduced, ko }: { reduced: boolean; ko: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const el = canvas.current,
            ctx = el?.getContext('2d');
        if (!el || !ctx) return;
        const rig = new Sleigh(),
            print = new VoxelPrint(el.width, el.height);
        const image = new ImageData(print.rgba, el.width, el.height);
        const groups = [rig.hull, rig.rig];
        let yaw = 1.98,
            last = 0,
            raf = 0,
            drag: number | undefined,
            dirty = true;
        function draw(ms: number) {
            if (!el || !ctx) return;
            if (reduced && !dirty) return;
            raf = requestAnimationFrame(draw);
            if (ms - last < 50 || document.hidden || el.getBoundingClientRect().bottom < 0) return;
            const dt = Math.min(0.07, (ms - last) / 1000);
            last = ms;
            dirty = false;
            if (!reduced && drag === undefined) yaw += dt * 0.18;
            rig.update(dt, 0, 0.34, reduced);
            print.draw(groups, yaw, 0.31, 60, 0.69, -1.18);
            ctx.putImageData(image, 0, 0);
        }
        const point = (e: PointerEvent) => {
            el.setPointerCapture(e.pointerId);
            drag = e.clientX;
        };
        const move = (e: PointerEvent) => {
            if (drag === undefined) return;
            yaw += (e.clientX - drag) * 0.018;
            drag = e.clientX;
            dirty = true;
            if (reduced) {
                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(draw);
            }
        };
        const end = () => {
            drag = undefined;
        };
        const keys = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                yaw += e.key === 'ArrowLeft' ? -0.28 : 0.28;
                dirty = true;
                if (reduced) {
                    cancelAnimationFrame(raf);
                    raf = requestAnimationFrame(draw);
                }
            }
        };
        el.addEventListener('pointerdown', point);
        el.addEventListener('pointermove', move);
        el.addEventListener('lostpointercapture', end);
        el.addEventListener('keydown', keys);
        raf = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(raf);
            el.removeEventListener('pointerdown', point);
            el.removeEventListener('pointermove', move);
            el.removeEventListener('lostpointercapture', end);
            el.removeEventListener('keydown', keys);
            rig.dispose();
        };
    }, [reduced]);
    return (
        <canvas
            ref={canvas}
            className="sleigh-preview"
            width={864}
            height={528}
            tabIndex={0}
            aria-label={ko ? '산타의 썰매 · 드래그 또는 방향키로 회전' : 'Santa’s Sleigh · drag or use arrow keys to rotate'}
        />
    );
}
