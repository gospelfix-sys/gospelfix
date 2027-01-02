# 히어로 쇼케이스: 열별 자동 스크롤 (위 / 아래 / 위)

## Context
히어로를 100svh로 고정하면서 열 안의 18장 중 첫 화면에 걸치는 몇 장만 보인다. 스크롤로 나머지를 볼 수
없어서, 사용자가 "자동으로 왼쪽은 올라가고, 가운데는 내려가고, 오른쪽은 올라가는" 방식을 선택했다.
스크롤과 무관하게 열이 계속 돌아가며 전체 이미지를 보여준다. (스크롤 고정 방식은 채택하지 않음)

## 접근
무한 마키(세로). 열마다 같은 6장 세트를 2번 이어 붙이고 트랙을 세트 1개 높이만큼 이동시킨 뒤 반복해
이음매가 보이지 않게 한다. 모션은 `motion/react`(프로젝트 규칙)로 구현하고, 구현은 `motion-designer`
에이전트가 맡는다(CLAUDE.md: 모션은 메인 세션이 직접 구현하지 않음).

- 방향: 열 a = 위, 열 b(가운데, sm 이상에서 2번째 열) = 아래, 열 c = 위.
  모바일은 2열(a 위 / b 아래), sm 이상 3열.
- 이음매: 세트마다 `pb-gap`을 주고 열 사이 `gap`은 쓰지 않는다 → 전체 높이가 정확히 세트 2개라
  트랙 `y`를 `0% → -50%`(위) / `-50% → 0%`(아래)로 `repeat: Infinity`, `ease: "linear"`.
- 속도: 세트 1회전 약 40초(열마다 약간 다르게 40/48/40초로 리듬만 주기). 값은 상수로 분리.
- 절전: `useInView`로 히어로가 화면 밖이거나 `display:none`(모바일 3열)이면 애니메이션 정지.
- 접근성: `useReducedMotion`이면 이동하지 않고 정지 배치.
- 기존 스크롤 연동(useScroll/styleEffect drift)과 반 장 엇갈림(`mt-[calc(-62.5%...)]`)은 제거.
  엇갈림이 필요하면 열 b 시작 위상만 다르게(`-50%`에서 시작하므로 자연히 엇갈림).

## 수정 파일 (모두 `src/components/marketing/hero/`)
- `HeroShowcaseColumn.tsx`: props를 `direction: "up" | "down"`, `duration` 으로 교체. 트랙을
  `motion.div`로 바꾸고 children(세트)을 서버에서 받아 2번 렌더하는 구조는 불가(children 복제 비용)라,
  `HeroShowcase`(서버)가 세트를 2번 그려 children으로 넘긴다.
- `HeroShowcase.tsx`: `COLUMNS` 스펙에서 `staggered`/`drift` 제거, `direction`/`duration` 추가.
  열마다 이미지 6장 세트를 2번 렌더(두 번째 세트는 `alt=""`, `priority` 없음, 이미 장식).
- `HeroShowcaseItem.tsx`: 변경 없음(필요 시 `aria-hidden`용 prop만).
- `HeroIntroLayer.tsx`, `app/(public)/page.tsx`: 변경 없음(오버레이·텍스트 페이드 유지).
- `.claude/agent-memory/motion-designer/project_hero_showcase_scroll.md`: 새 설계로 갱신(에이전트 몫).

## 검증
1. `npx tsc --noEmit`, `yarn lint`, 변경 파일에만 `prettier --check`.
2. 브라우저(`yarn dev`, 1440×900 / 390×844 / 375×667):
   - 왼쪽·오른쪽 위로, 가운데 아래로 계속 움직이는지, 1회전 이음매에서 튀거나 #111 빈틈이 없는지.
   - 18장이 모두 한 번씩 지나가는지(모바일은 열 a/b의 12장).
   - 스크롤로 히어로를 벗어나면 정지, 돌아오면 재개되는지.
   - OS "동작 줄이기"에서 정지 배치인지, 첫 화면 텍스트 가독성(오버레이) 유지.
3. 커밋은 요청 시: `code-reviewer` APPROVED → 메인 세션이 `feat:` 한국어 커밋·푸시.
   `.claude/agent-memory/`는 내부 메모라 커밋 포함 여부를 사용자에게 먼저 확인.
