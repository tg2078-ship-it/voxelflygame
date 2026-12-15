'use client';
import { useSyncExternalStore } from 'react';
import { Activity, Download } from 'lucide-react';
import { performanceMeter, type FrameReport } from './frame-meter';
import { VERSION } from './data';

function useMeter() {
    return useSyncExternalStore(performanceMeter.subscribe, performanceMeter.get, performanceMeter.server);
}

function download(report: FrameReport) {
    const a = document.createElement('a');
    const data = {
        game: 'AIRRUN',
        version: VERSION,
        units: 'milliseconds',
        ...report,
    };
    const file = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
    a.href = file;
    a.download = 'airrun-' + VERSION + '-performance.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(file), 3000);
}

export function LiveFrameMeter() {
    const { enabled, report } = useMeter();
    if (!enabled || !report) return null;
    return (
        <aside className="frame-meter" aria-label="FPS">
            <strong>{report.fps.toFixed(1)} FPS</strong>
            <span>P95 {report.p95} ms</span>
            {report.gpuMs !== null && (
                <span>
                    {report.device === 'software' ? 'SW' : 'GPU'} {report.gpuMs} ms
                </span>
            )}
        </aside>
    );
}

export function PerformancePanel({ ko }: { ko: boolean }) {
    const { enabled, report } = useMeter();
    const label = ko ? '비행 성능 측정' : 'Flight performance';
    return (
        <div className="frame-panel">
            <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={label}
                onClick={() => performanceMeter.set(!enabled)}
            >
                <Activity size={16} />
                {label}
                <span>{enabled ? 'ON' : 'OFF'}</span>
            </button>
            {enabled &&
                (report ? (
                    <div className="frame-samples">
                        <p>
                            {report.device === 'software'
                                ? ko
                                    ? '소프트웨어 렌더링'
                                    : 'Software rendering'
                                : report.device === 'unreported'
                                  ? 'WebGL 2'
                                  : ko
                                    ? '기기 렌더링'
                                    : 'Device rendering'}{' '}
                            · {report.width} × {report.height} · {report.quality.toUpperCase()}
                        </p>
                        <dl>
                            <dt>{ko ? '평균 프레임 속도' : 'Average frame rate'}</dt>
                            <dd>{report.fps} FPS</dd>
                            <dt>{ko ? '프레임 시간 상위 5% 경계' : '95th percentile'}</dt>
                            <dd>{report.p95} ms</dd>
                            <dt>{ko ? '렌더 명령 제출' : 'Render submission'}</dt>
                            <dd>{report.renderMs} ms</dd>
                            <dt>
                                {report.device === 'software'
                                    ? ko
                                        ? '소프트웨어 처리'
                                        : 'Software time'
                                    : ko
                                      ? 'GPU 처리'
                                      : 'GPU time'}
                            </dt>
                            <dd>{report.gpuMs == null ? (ko ? '측정값 없음' : 'Unavailable') : report.gpuMs + ' ms'}</dd>
                            <dt>{ko ? '그리기 호출' : 'Draw calls'}</dt>
                            <dd>{report.draws.toLocaleString()}</dd>
                            <dt>{ko ? '삼각형' : 'Triangles'}</dt>
                            <dd>{report.triangles.toLocaleString()}</dd>
                        </dl>
                        <p>
                            {ko
                                ? '최근 최대 240프레임의 시간과 마지막 화면의 그리기 통계입니다.'
                                : 'Timing uses up to 240 recent frames. Draw counts are for the last frame.'}
                        </p>
                        <button type="button" onClick={() => download(report)}>
                            <Download size={15} />
                            {ko ? '측정 결과 저장' : 'Download report'}
                        </button>
                    </div>
                ) : (
                    <p>
                        {ko
                            ? '비행을 시작하면 프레임 속도가 표시됩니다. 일시정지 후 여기에서 측정 결과를 저장할 수 있습니다.'
                            : 'Fly to start measuring. Pause and return here to save a local report.'}
                    </p>
                ))}
        </div>
    );
}
