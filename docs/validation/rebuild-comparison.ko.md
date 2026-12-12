# VOXEL AIRRUN 16.1 통합 검토서

## 비교 기준

2026년 12월 12일에 원격 저장소의 `refs/heads/main`을 다시 조회해 `a0266ea60ac2f1cebe54de27dda4721726f3a641`임을 확인했다. 사용자가 지정한 출발점은 `work`의 `7b97b10`이다. 과거 버전은 두 이력의 최근 공통 조상인 `7e9d5e0`으로 정했다. 이 보고서의 줄 수는 Git이 계산한 텍스트 행 단위다.

| 비교 방향 | 커밋 | 변경 파일 | 추가 | 삭제 | 주요 변화 |
|---|---:|---:|---:|---:|---|
| 공통 조상 → work | 4 | 56 | 1,615 | 295 | 속도 상한과 훈련비 환급, 모바일 계기판, 낙뢰 예고, 13개 지역의 접근 구조물 |
| 공통 조상 → GitHub | 2 | 71 | 1,910 | 197 | 거리 기반 지역 진행, 디오라마 8종, 경계 지형, 방파제 출항, 하이퍼 모델 로딩 |
| work → GitHub | 양쪽 비교 | 106 | 2,186 | 1,793 | 이 중 19개가 바이너리다. 아래 표에 파일별 차이를 기록했다. |

### 두 브랜치의 변화

- `06ec5e9`는 장거리 속도와 항공기 등급별 성능을 조정하고 기존 훈련비를 정산한다. `932d410`은 터치 화면의 기체 전시 영역과 비행 계기를 재배치한다.
- `0b4a85f`는 낙뢰 회피 시간을 보장하고 누락된 효과음을 진단한다. `7b97b10`은 13개 지역에 비행 높이의 구조물, 특수 항로, 개조와 탐사 기록을 추가한다.
- `74fa72b`는 디오라마 자산과 지형 스트리밍, 지역 진행 방식, 화면 구성을 바꾼다. `a0266ea`는 항구 선회 통로와 하이퍼 비행 중 모델 준비를 수정한다.
- `bac2183`에서 적용한 기체 필터와 개조 피드백 작업은 최종 통합본에 포함했다. 이 커밋을 work 비교 기준으로 사용하지 않았다.

## 충돌 12건과 처리

| 충돌 파일 | 발견한 차이와 통합 결정 |
|---|---|
| Game.tsx | 모바일 일시정지 창, 메뉴와 보관 기록의 분기 차이를 통합했다. 기존 대화 상자의 키보드 포커스 동작을 유지하고 비행 중 설치한 개조를 보여 준다. |
| data.ts | 공통 조상은 항로 9판, 원격은 10판, 작업본은 12판이었다. 새 기록을 13판으로 분리하고 작업본의 장거리 속도 상한을 유지한다. |
| flight-deck.tsx | 비행 시간과 지역 진행 시계가 다르다. 지역은 항로 거리에 맞춰 표시하고 출격 제한 시간과 분리한다. 경보와 진행 방향을 함께 표시한다. |
| hangar-dashboard.tsx | 출격 브리핑, 성능 비교, 보관된 일일 기록을 통합했다. 필터를 적용한 기체 목록 내에서만 이전·다음 기체로 이동한다. |
| patterns.ts | 비행 고도의 접근 구조물과 원격의 지구별 건물이 같은 곳을 차지할 수 있었다. 동일한 배치 검사로 지지면, 경로 여유와 겹침을 확인한다. |
| rematch.ts | 구버전 조작 비트를 읽되 신규 입력으로 재생하지 않는다. 항로 판이 다르면 같은 비행으로 비교하지 않는다. |
| renderer.ts | 이어하기 대기 시간과 모델 준비 화면이 서로 달랐다. 비행 중 준비 화면에서 격납고로 전환되지 않도록 하고 움직이는 모델의 준비 상태를 확인한다. |
| simulation.ts | 거리 기반 생성과 속도 제한, 특수 항로, 충돌 경로 검사를 통합했다. 도달할 수 없는 구간을 비우던 처리를 없앴다. |
| state.ts | 예전 저장 복구, 탐사 도장, 계약 검증을 통합했다. 같은 번호로 출시된 두 버전의 실제 세이브를 검사했다. |
| docs/validation/static-delivery.json | 이전 산출물 수치를 직접 합치지 않고 새 정적 빌드로 재생성했다. |
| tests/v2/expedition.tsx | 새 계기판의 속도·기체 상태와 작전 표시를 검증한다. |
| tests/v2/run.ts | 원격 디오라마 검사와 작업본의 필드 코스 검사를 모두 등록했다. 비행 반응과 복구 경로 검사를 추가했다. |

## 추가 결함과 개선 내용

| 분야 | 확인한 문제 | 적용한 처리 및 검증 |
|---|---|---|
| 입력 | 조작 안내, 터치, 실제 비행, 입력 기록에 변속과 편대 송신이 얽혀 있었다. | Shift 가속과 Space 감속을 유지한다. 두 입력을 동시에 누르면 순항한다. 송신용 R 입력, 선도기, 송신 음향·패널·정산을 제거했다. 결과 화면 R 재시작과 이착륙 장치는 유지한다. |
| 엔진 | 이전 문서에 냉각과 변속 설명이 남아 있었다. | 게임에 가속 시간 제한이나 엔진 열 수치를 두지 않는다. 오래된 안내와 조작 선택을 정리했다. |
| 해금 | 송신 없이 오로라 윙을 획득할 경로가 필요했다. 개인 거리 깃발도 편대 상태에 종속돼 있었다. | 무한 비행의 링 정중앙 3연속으로 보상한다. 기존 도장과 과거 송신 점수 검증을 보존한다. 깃발은 무한 모드 자체를 기준으로 한다. |
| 세이브 | 항로 10판 두 이력에서 Skyhawk 레벨 4의 속도 계약이 서로 달랐다. 종전 검증은 GitHub 기록을 거부했다. | 10판에 한해 1,750m 또는 1,675m에서 시작하는 해당 공식의 정확한 목표를 인정한다. 임의의 1,725m와 현재 판의 구 공식을 거부한다. 잘못된 난이도 키는 표 조회 전에 거부한다. |
| 출발과 변주 | 모든 무한 비행을 같은 방파제 출발 순서로 덮어쓰고 있었다. | 해안의 네 시드 중 한 그룹은 넓은 방파제로 시작한다. 나머지는 항로 생성기의 거리·방향·높이 조합을 사용한다. |
| 구역 연결 | 마을이나 빙하에서 지면의 낮은 집이 비행 높이의 건물 자리를 먼저 차지했다. | 지구 경계에 들어설 구조물의 자리를 먼저 검사한다. 숲과 빙하 등의 급선회 안쪽에는 지역별로 나무와 첨탑 등을 배치한다. |
| 통과 가능성 | 도달 실패 시 구조물을 일괄 삭제하거나 완성된 다리만 따로 움직이면 지지대와 수집 경로가 어긋난다. | 실제 입구 간 거리와 상승량을 기준으로 해당 구간을 늘린다. 재시도 후에도 실패하면 시드의 방향을 유지한 열린 관문으로 전체 배치를 다시 만든다. |
| 지면·판정 | 방파제 바닥이 수면 아래로 0.3m 내려갔고 첫 구간의 분리 모델만 세로로 늘어났다. | 바닥을 실제 지지면에 맞추고 비균일 확대를 없앴다. 이동 범위와 날개 여유를 포함해 부딪히는 장식 그룹을 제외한다. |
| 비행 위험과 보상 | 속도를 내려 회전하거나 직선에서 속도를 유지할 때의 선택 차이가 약했다. | 무한 비행에서 감속 선회 후 0.55초 내 감속 해제는 기본 180점, 충분히 가속한 정중앙 통과는 기본 120점이다. 감속을 1.6초 안에 풀면 기존 탈출 가속을 유지한다. 방향 학습 표식·자동 비행에는 해당 점수를 주지 않는다. |
| 기체와 카메라 | 흔들림과 장애물에 의한 카메라 보정이 다음 프레임의 기준 위치에 누적됐다. 조종면은 입력 변화에 즉시 튀었다. | 추적 기준 위치, 흔들림, 시야 충돌 보정을 분리했다. 조종면·뱅크·추력은 독립적인 감쇠 응답을 사용한다. 회피 때 반대 방향 기울기와 복원 동작을 추가했다. |
| 타격감 | 일정한 카메라 이동과 공통 파티클로 통과 종류를 구분하기 어려웠다. | 피격 때 약 48ms, 비상 복구 때 65ms 멈춤과 감쇠 반동을 적용했다. 가속 시 시야각이 넓어지고 정밀 탈출과 고속 통과에서 양 날개를 따라 별도 색상의 입자가 나온다. 움직임 줄이기는 추가 흔들림과 멈춤을 끈다. |
| HUD | 위험 경보가 뜨면 다음 진행 방향이 사라지고 개조 결과가 다른 알림에 가려졌다. 화면 가장자리 안내에는 언어 인자가 누락됐다. | 경보와 세 방향을 같은 영역에 두고 개조 선택을 별도 알림로 분리했다. 3초 자동 선택 시간과 기본 선택지를 표시한다. 한국어·영어 가장자리 경로 안내를 수정했다. |
| 격납고 | 보유 기체가 한 대인 필터에서 다음을 누르면 미보유 Beaver가 나타났다. 정비 비용 버튼도 작은 화면에서 아래로 밀렸다. | 한 대이면 양쪽 이동을 비활성화했다. 현재·강화 후 수치를 병렬 배치하고 비용 버튼을 표 직후로 옮겼다. |

## 실행 구조와 검증 범위

키보드와 터치 입력은 `Input`으로 합쳐진다. `FlightSimulation`이 초당 60회의 고정 간격으로 비행과 통과 판정을 계산한다. `encounter-director`가 시드와 지역을 선택하고 `patterns`가 지형과 관문을 함께 만든다. `flight-motion`은 렌더러의 흔들림·조종면·기체 자세를 보간한다. 카메라 흔들림을 충돌 좌표에 반영하지 않는다. HUD는 시뮬레이션의 결과를 읽고 정산은 `progression`과 `state`를 거친다.

### 13개 지역의 밀도 실측

`node --import tsx tests/v2/audit-field-density.ts`에서 시드 10, 42, 73, 311을 사용했다. 지역별로 첫 약 4.8km의 비행 높이와 겹치는 충돌 모델을 집계하고 90초간 안내선 추종과 무조작 비행을 따로 실행했다. 표의 공백은 같은 시드 안에 있는 연속된 구조물의 중심 간 거리다. 모든 지형과 기체에 대한 최댓값으로 해석할 수 없다.

| 지역 | 모델/km | 최장 간격(m) | 안내선 생존 | 무조작 추락 |
|---|---:|---:|---:|---:|
| coast | 12.6 | 320.3 | 4/4 | 4/4 |
| village | 11.3 | 315.4 | 4/4 | 4/4 |
| city | 21.5 | 277 | 4/4 | 4/4 |
| ice | 11.3 | 245.4 | 4/4 | 4/4 |
| desert | 12.6 | 274 | 4/4 | 4/4 |
| forest | 14.1 | 210 | 4/4 | 4/4 |
| farm | 14.4 | 236 | 4/4 | 4/4 |
| korea | 20.9 | 208 | 4/4 | 4/4 |
| river | 14.7 | 284.8 | 4/4 | 4/4 |
| landmark | 12.2 | 322.2 | 4/4 | 4/4 |
| aurora | 10.6 | 360 | 4/4 | 4/4 |
| volcano | 18 | 260.8 | 4/4 | 4/4 |
| waterfall | 13.5 | 289 | 4/4 | 4/4 |

초기 통합본에서 숲의 무조작 추락은 2/4였고 오로라 구역의 최장 간격은 565.7m였다. 조정 도중 빙하의 간격이 421.2m로 늘어나는 회귀도 발견했다. 최종 표는 같은 시드에서 다시 측정한 값이다. 해당 결과는 자동 조종으로 길을 따라갈 수 있는지와 직진만으로 넘길 수 있는지를 검사한다. 사람이 느끼는 재미나 반응 난이도를 확정하지는 않는다.

### 재현 절차

1. 저장소에서 `npm run typecheck`와 `npm run lint:game`을 실행한다.
2. `npm test`는 `tests/v2/run.ts`의 검사를 순서대로 실행한다. 이번 검증은 동일한 목록을 개별 Node 프로세스로 분리해 네 개씩 병렬로 실행했다. 별도의 지역 밀도 검사는 위 명령으로 실행한다.
3. `npm run build`로 배포 자산을 먼저 준비한다. 예전 `dist/client`에는 새 디오라마 카탈로그가 없다. 이어서 `AIRRUN_BASE_PATH=/voxelflygame/ npm run build:static`을 실행한다.
4. 브라우저에서 격납고 보유 필터, 기체 정비, 출격, 개조 2번 선택, 경보와 진행 방향을 확인한다. 이번 확인에는 로컬 Chromium과 소프트웨어 WebGL을 사용했다. 테스트용 세이브와 개조·경보 발생 시점만 지정하고 선택은 키보드와 터치 이벤트로 보냈다.
5. `7e9d5e0`, `06ec5e9`, `a0266ea`, `7b97b10`의 각 소스로 레벨 4 Skyhawk의 속도 계약을 저장했다. 네 세이브의 기록과 설정이 유지되고 과거 변속 설정은 누르는 동안 가속하는 방식으로 변환됐다.

정적 빌드에는 기본 모델 403개와 추가 디오라마 8개, 항공기 22대 및 클립 891개가 포함된다. 번들 크기 경고가 있다. 실제 모바일 GPU에서의 프레임 유지율, 모든 시드·모델 조합의 충돌 여부와 실사용자 난이도는 별도의 검증이 필요하다.

### 최종 점검 결과

| 항목 | 결과 |
|---|---|
| TypeScript 및 게임 ESLint | 오류 0건, 게임 린트 경고 0건 |
| 게임 회귀 검사 | 66개 모음 통과. 별도 지역 밀도 검사 통과 |
| 배포 빌드 | 프레임워크 빌드와 GitHub Pages 하위 경로 빌드 성공. 1,877개 파일, 256,207,320바이트 |
| 카탈로그 교차 검사 | 기본 403개, 교통 4개, 디오라마 8개 항목에서 참조하는 1,712개 고유 파일 존재 확인. 압축 해제 후 GLB 1,297개의 헤더·버전·크기와 충돌 JSON 415개의 파싱 확인 |
| 브라우저 | 1280×720 키보드, 844×390 터치 에뮬레이션에서 개조 2번 적용 확인. 두 화면에서 경고 중 방향 세 개와 개조 결과 한 개 표시 |
| 정비 화면 | 버튼 하단과 보이는 영역 하단이 데스크톱에서 397/424px, 가로형 모바일에서 306/330px로 확인됨 |

검증용 세이브의 조종사 이름은 AIRRUN QA다. 개발 환경의 로컬 정적 빌드에서 캡처했다. 비행 화면은 경보와 개조 결과가 동시에 표시되는 경우를 재현한 장면이다.

[데스크톱 격납고](airrun16-hangar.jpg) · [모바일 격납고](airrun16-mobile.jpg) · [기체 개조 선택](airrun16-upgrades.jpg) · [경보와 비행 경로](airrun16-flight.jpg)

## 파일별 전체 대조표

입력 세 버전의 변경 파일 합집합과 통합 과정에서 추가로 편집한 파일을 포함했다. 공통 조상 대비 두 이력의 추가·삭제 행 수, 두 버전 사이의 직접 차이와 최종 적용 상태를 표시한다. 값이 없는 칸은 해당 비교에서 동일하다는 뜻이다. '통합 수정'은 어느 쪽 파일과도 최종 내용이 일치하지 않는 경우다. 삭제한 파일과 신규 작성한 파일도 포함한다. 보고서 자체는 비교에서 제외했다.

| 경로 | 조상 → work | 조상 → GitHub | work → GitHub | 적용 내용 | 충돌 |
|---|---:|---:|---:|---|---|
| `README.md` | +1 / −1 | +8 / −1 | +9 / −2 | 통합 수정 |  |
| `app/airrun/Game.tsx` | +38 / −11 | +21 / −8 | +30 / −44 | 통합 수정 | 해결 |
| `app/airrun/assets.ts` |  | +7 / −13 | +7 / −13 | GitHub 적용 |  |
| `app/airrun/audio.ts` | +35 / −4 |  | +4 / −35 | 통합 수정 |  |
| `app/airrun/bank-exit.ts` |  |  |  | 추가 작업 |  |
| `app/airrun/cockpit-coach.tsx` |  |  |  | 추가 작업 |  |
| `app/airrun/daily-route.ts` |  | +20 / −9 | +20 / −9 | GitHub 적용 |  |
| `app/airrun/data.ts` | +21 / −12 | +2 / −2 | +13 / −22 | 통합 수정 | 해결 |
| `app/airrun/diorama-ui.css` |  | +93 / −0 | +93 / −0 | 통합 수정 |  |
| `app/airrun/dispatch.css` | +154 / −6 |  | +6 / −154 | 통합 수정 |  |
| `app/airrun/district-layout.ts` |  | +63 / −0 | +63 / −0 | GitHub 적용 |  |
| `app/airrun/encounter-director.ts` | +10 / −6 | +11 / −0 | +17 / −10 | 통합 수정 |  |
| `app/airrun/expedition.css` | +1 / −2 |  | +2 / −1 | work 유지 |  |
| `app/airrun/field-course.ts` | +126 / −0 |  | +0 / −126 | work 유지 |  |
| `app/airrun/field-effects.ts` | +74 / −0 |  | +0 / −74 | work 유지 |  |
| `app/airrun/field-panel.tsx` | +41 / −0 |  | +0 / −41 | 통합 수정 |  |
| `app/airrun/flight-debrief.tsx` |  | +2 / −1 | +2 / −1 | 통합 수정 |  |
| `app/airrun/flight-deck.css` | +2 / −2 |  | +2 / −2 | work 유지 |  |
| `app/airrun/flight-deck.tsx` | +60 / −39 | +4 / −3 | +41 / −61 | 통합 수정 | 해결 |
| `app/airrun/flight-guidance.tsx` | +33 / −7 | +11 / −1 | +18 / −34 | 통합 수정 |  |
| `app/airrun/flight-motion.ts` |  |  |  | 추가 작업 |  |
| `app/airrun/flight-stream.ts` |  | +26 / −9 | +26 / −9 | GitHub 적용 |  |
| `app/airrun/formation-panel.tsx` |  |  |  | 제거 |  |
| `app/airrun/formation-visual.ts` |  |  |  | 제거 |  |
| `app/airrun/formation.css` |  |  |  | 제거 |  |
| `app/airrun/formation.ts` |  | +2 / −2 | +2 / −2 | 통합 수정 |  |
| `app/airrun/fx.ts` | +20 / −6 |  | +6 / −20 | 통합 수정 |  |
| `app/airrun/hangar-dashboard.tsx` | +14 / −10 | +6 / −6 | +14 / −18 | 통합 수정 | 해결 |
| `app/airrun/interface.tsx` |  |  |  | 추가 작업 |  |
| `app/airrun/livery-studio.tsx` |  |  |  | 추가 작업 |  |
| `app/airrun/mastery.ts` | +13 / −9 |  | +9 / −13 | work 유지 |  |
| `app/airrun/model-collection.ts` |  | +1 / −1 | +1 / −1 | GitHub 적용 |  |
| `app/airrun/passage-rally.ts` | +3 / −3 |  | +3 / −3 | work 유지 |  |
| `app/airrun/patterns.ts` | +149 / −4 | +54 / −20 | +57 / −168 | 통합 수정 | 해결 |
| `app/airrun/progression.ts` | +1 / −0 | +4 / −1 | +4 / −2 | 통합 수정 |  |
| `app/airrun/rematch.ts` | +8 / −4 | +1 / −1 | +4 / −8 | 통합 수정 | 해결 |
| `app/airrun/renderer.ts` | +55 / −44 | +52 / −43 | +95 / −97 | 통합 수정 | 해결 |
| `app/airrun/route-choice.css` | +3 / −3 |  | +3 / −3 | work 유지 |  |
| `app/airrun/rush.ts` | +4 / −0 |  | +0 / −4 | work 유지 |  |
| `app/airrun/simulation.ts` | +95 / −59 | +32 / −15 | +87 / −106 | 통합 수정 | 해결 |
| `app/airrun/state.ts` | +37 / −9 | +8 / −3 | +16 / −39 | 통합 수정 | 해결 |
| `app/airrun/terrain-protocol.ts` |  | +3 / −2 | +3 / −2 | GitHub 적용 |  |
| `app/airrun/terrain.ts` |  | +15 / −8 | +15 / −8 | GitHub 적용 |  |
| `app/airrun/touch-input.ts` |  |  |  | 추가 작업 |  |
| `app/airrun/trick-path.ts` | +3 / −2 |  | +2 / −3 | work 유지 |  |
| `app/airrun/tuning.ts` | +59 / −6 |  | +6 / −59 | 통합 수정 |  |
| `app/airrun/types.ts` | +10 / −2 | +4 / −1 | +6 / −11 | 통합 수정 |  |
| `app/airrun/world-ground.ts` |  | +14 / −1 | +14 / −1 | GitHub 적용 |  |
| `app/airrun/world-view.ts` |  | +37 / −15 | +37 / −15 | GitHub 적용 |  |
| `app/globals.css` |  | +2 / −0 | +2 / −0 | 통합 수정 |  |
| `docs/validation/cockpit-layout.ko.md` | +26 / −0 |  | +0 / −26 | work 유지 |  |
| `docs/validation/edition12-delivery.json` |  | +9 / −9 | +9 / −9 | GitHub 적용 |  |
| `docs/validation/field-course.ko.md` | +79 / −0 |  | +0 / −79 | work 유지 |  |
| `docs/validation/field-flight.jpg` | 바이너리 |  | 바이너리 | work 유지 |  |
| `docs/validation/flight-balance.ko.md` | +85 / −0 |  | +0 / −85 | work 유지 |  |
| `docs/validation/flight-layout-comparison.jpg` | 바이너리 |  | 바이너리 | work 유지 |  |
| `docs/validation/hangar-layout-comparison.jpg` | 바이너리 |  | 바이너리 | work 유지 |  |
| `docs/validation/static-delivery.json` | +2 / −2 | +4 / −3 | +4 / −3 | 통합 수정 | 해결 |
| `package.json` |  | +1 / −1 | +1 / −1 | 통합 수정 |  |
| `public/audio/event-index.json` | +1 / −0 |  | +0 / −1 | work 유지 |  |
| `public/models/diorama-catalog.json` |  | +1020 / −0 | +1020 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_breakwater.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_breakwater_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_breakwater_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_canopy.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_canopy_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_canopy_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_fishmarket.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_fishmarket_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_fishmarket_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_hanok.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_hanok_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_hanok_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_mill.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_mill_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_mill_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_observatory.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_observatory_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_observatory_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_river_steps.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_river_steps_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_river_steps_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_trestle.json` |  | +1 / −0 | +1 / −0 | GitHub 적용 |  |
| `public/models/diorama/diorama_trestle_lod0.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `public/models/diorama/diorama_trestle_lod1.glb` |  | 바이너리 | 바이너리 | GitHub 적용 |  |
| `scripts/build-diorama.py` |  | +250 / −0 | +250 / −0 | GitHub 적용 |  |
| `scripts/build-static.mjs` | +3 / −1 | +6 / −1 | +7 / −4 | 통합 수정 |  |
| `scripts/index-event-audio.mjs` | +10 / −0 |  | +0 / −10 | work 유지 |  |
| `scripts/run-framework.mjs` | +2 / −0 |  | +0 / −2 | work 유지 |  |
| `standalone/index.html` |  | +1 / −1 | +1 / −1 | GitHub 적용 |  |
| `tests/v2/air-rally.ts` |  |  |  | 추가 작업 |  |
| `tests/v2/airshow.ts` |  |  |  | 추가 작업 |  |
| `tests/v2/assets.ts` |  | +4 / −2 | +4 / −2 | GitHub 적용 |  |
| `tests/v2/audit-field-density.ts` | +68 / −0 |  | +0 / −68 | work 유지 |  |
| `tests/v2/commercial-ui.tsx` |  |  |  | 추가 작업 |  |
| `tests/v2/continuous-flight.ts` | +2 / −1 | +11 / −2 | +12 / −4 | 통합 수정 |  |
| `tests/v2/core.ts` | +3 / −3 | +1 / −1 | +4 / −4 | 통합 수정 |  |
| `tests/v2/diorama.ts` |  | +79 / −0 | +79 / −0 | GitHub 적용 |  |
| `tests/v2/endless-rhythm.ts` |  | +1 / −1 | +1 / −1 | GitHub 적용 |  |
| `tests/v2/expedition.tsx` | +1 / −1 | +3 / −3 | +3 / −3 | 통합 수정 | 해결 |
| `tests/v2/field-course.ts` | +119 / −0 |  | +0 / −119 | 통합 수정 |  |
| `tests/v2/fixtures.ts` |  | +2 / −1 | +2 / −1 | 통합 수정 |  |
| `tests/v2/flight-balance.ts` | +55 / −0 |  | +0 / −55 | work 유지 |  |
| `tests/v2/flight-response.ts` |  |  |  | 추가 작업 |  |
| `tests/v2/formation.ts` |  |  |  | 추가 작업 |  |
| `tests/v2/mastery.tsx` | +1 / −1 |  | +1 / −1 | work 유지 |  |
| `tests/v2/pilot-recovery.ts` | +1 / −1 |  | +1 / −1 | work 유지 |  |
| `tests/v2/procedural-director.ts` | +2 / −1 |  | +1 / −2 | work 유지 |  |
| `tests/v2/render-controls.ts` | +15 / −0 |  | +0 / −15 | work 유지 |  |
| `tests/v2/render-responsiveness.ts` |  | +1 / −1 | +1 / −1 | GitHub 적용 |  |
| `tests/v2/revision.ts` | +2 / −2 | +1 / −1 | +3 / −3 | 통합 수정 |  |
| `tests/v2/risk-flight.ts` | +13 / −21 |  | +21 / −13 | work 유지 |  |
| `tests/v2/run.ts` | +1 / −1 | +1 / −1 | +1 / −1 | 통합 수정 | 해결 |
| `tests/v2/scene-quality.tsx` | +7 / −6 |  | +6 / −7 | 통합 수정 |  |
| `tests/v2/scoring-integrity.ts` |  |  |  | 추가 작업 |  |
| `tests/v2/sortie-ui.tsx` |  | +1 / −1 | +1 / −1 | GitHub 적용 |  |
| `tests/v2/storage.ts` | +1 / −1 |  | +1 / −1 | 통합 수정 |  |
| `tests/v2/storm-strike.ts` | +44 / −0 |  | +0 / −44 | work 유지 |  |
| `tests/v2/theme-coverage.ts` |  | +2 / −1 | +2 / −1 | GitHub 적용 |  |
| `tests/v2/visual-quality.tsx` | +2 / −2 |  | +2 / −2 | work 유지 |  |
| `tests/v2/world-revision.ts` |  | +1 / −1 | +1 / −1 | GitHub 적용 |  |
