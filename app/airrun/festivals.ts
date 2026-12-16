import type { Metrics, RunResult, Save } from './types';

type Task = 'rings' | 'near' | 'narrow' | 'low' | 'boost' | 'precision';
interface EventSpec {
    id: string;
    name: string;
    en: string;
    opens: number;
    closes: number;
    title: string;
    titleEn: string;
    objective: string;
    objectiveEn: string;
    color: string;
    accent: string;
    goal: number;
    task: Task;
    notes: readonly number[];
}

// UTC calendar. The winter postal campaign and the endless season share dates,
// but keep separate objectives, rewards and progress.
export const FLIGHT_SEASONS = [
    {
        id: 'dawn',
        name: '첫 해돋이',
        en: 'FIRST LIGHT',
        opens: 107,
        closes: 205,
        title: '새해 연날리기',
        titleEn: 'New Year kites',
        objective: '링 15개 통과',
        objectiveEn: 'Fly through 15 rings',
        color: '#aa263a',
        accent: '#ffcb61',
        goal: 15,
        task: 'rings',
        notes: [392, 494, 587, 784],
    },
    {
        id: 'bloom',
        name: '벚꽃 우편',
        en: 'CHERRY MAIL',
        opens: 314,
        closes: 426,
        title: '꽃바람 축제',
        titleEn: 'Cherry blossom festival',
        objective: '좁은 통로 8회 통과',
        objectiveEn: 'Clear 8 narrow gaps',
        color: '#873353',
        accent: '#ffcbb1',
        goal: 8,
        task: 'narrow',
        notes: [659, 784, 988, 1175],
    },
    {
        id: 'surf',
        name: '남쪽 물결',
        en: 'PACIFIC SURF',
        opens: 612,
        closes: 820,
        title: '한여름 물결',
        titleEn: 'Summer festival',
        objective: '지면 위 5~12m로 800m 비행',
        objectiveEn: 'Fly 800 m at 5–12 m above terrain',
        color: '#006b91',
        accent: '#ffb036',
        goal: 800,
        task: 'low',
        notes: [523, 659, 784, 659, 988],
    },
    {
        id: 'lunar',
        name: '월면 탐사',
        en: 'LUNAR SURVEY',
        opens: 903,
        closes: 1002,
        title: '우주 탐사 축제',
        titleEn: 'Space exploration',
        objective: '관문 정밀 통과 12회',
        objectiveEn: 'Make 12 precision passes',
        color: '#302b69',
        accent: '#77effb',
        goal: 12,
        task: 'precision',
        notes: [330, 494, 659, 988, 1318],
    },
    {
        id: 'hollow',
        name: '호박등',
        en: 'JACK O’ LANTERN',
        opens: 1010,
        closes: 1106,
        title: '가을 유령 행렬',
        titleEn: 'Halloween parade',
        objective: '장애물 근접 통과 10회',
        objectiveEn: 'Earn 10 close calls',
        color: '#3e254f',
        accent: '#ff883f',
        goal: 10,
        task: 'near',
        notes: [523, 622, 740, 587, 523],
    },
    {
        id: 'polar',
        name: '북극성',
        en: 'POLARIS',
        opens: 1201,
        closes: 106,
        title: '별빛 우편',
        titleEn: 'Starlight mail',
        objective: '부스트로 3,000m 비행',
        objectiveEn: 'Boost for 3,000 m',
        color: '#15504a',
        accent: '#ffca66',
        goal: 3000,
        task: 'boost',
        notes: [587, 740, 880, 1175],
    },
] as const satisfies readonly EventSpec[];
export type Festival = (typeof FLIGHT_SEASONS)[number];
export type FestivalAlbum = Partial<Record<Festival['id'], number>>;
export const holidayPaints = FLIGHT_SEASONS.map(({ id, name, en, color, accent }) => ({ id, name, en, color, accent, price: 0 }));
export const winterDates = FLIGHT_SEASONS[5];
export function calendarIncludes(date: Date, { opens, closes }: Pick<EventSpec, 'opens' | 'closes'>) {
    const day = (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
    return opens > closes ? day >= opens || day <= closes : day >= opens && day <= closes;
}
export function festivalAt(date: Date) {
    return FLIGHT_SEASONS.find((f) => calendarIncludes(date, f));
}
export function festivalFor(id: string) {
    return FLIGHT_SEASONS.find((f) => f.id === id);
}
export function schedule(f: Festival) {
    const date = (n: number) =>
        String(n)
            .padStart(4, '0')
            .replace(/(..)(..)/, '$1/$2');
    return date(f.opens) + ' – ' + date(f.closes) + ' UTC';
}
export function validAlbumData(value: unknown) {
    return (
        !!value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        Object.entries(value).every(([key, n]) => {
            const f = festivalFor(key);
            return f && Number.isInteger(n) && n >= 0 && n <= f.goal;
        })
    );
}
export function flightFestival(r: RunResult) {
    const day = r.festivalDay;
    if (typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day) || r.mode !== 'endless' || r.practice || r.mailRoute || r.dispatch)
        return;
    const date = new Date(day);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day || Date.parse(r.date) < date.getTime()) return;
    return festivalAt(date);
}
export function earned(f: Festival, m: Metrics, perfect: number) {
    const n = f.task === 'precision' ? perfect : m[f.task];
    // Never round up low passes and boost distance to grant a premature finish.
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}
export function settleFestival(save: Save, r: RunResult) {
    const f = flightFestival(r);
    if (!f) return;
    const amount = earned(f, r.metrics, r.debrief?.perfectPasses ?? 0);
    const before = save.festivalAlbum?.[f.id] ?? 0;
    if (amount === 0 || before >= f.goal) return;
    (save.festivalAlbum ??= {})[f.id] = Math.min(f.goal, before + amount);
}
export function ownsFinish(s: Save, plane: string, id: string) {
    const f = festivalFor(id);
    return f ? s.festivalAlbum?.[f.id] === f.goal : id === 'default' || !!s.skins[plane]?.includes(id);
}
