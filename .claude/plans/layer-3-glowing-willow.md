# /layer 고객 만족도 후기 섹션 추가

## Context
`/layer`에 포트폴리오 섹션은 있지만 고객 후기는 없다. 클라이언트 대표 4명의 만족도 후기를 포트폴리오 바로 뒤에 보여 신뢰를 높인다.
이름은 가운데 글자를 `*`로 가린다.

| 업체 | 대표 | 표기 |
|------|------|------|
| 고품격대패 | 양형성 | 양*성 |
| 예작음악 신문사 | 김성은 | 김*은 |
| 디어틴트산타 | 소민호 | 소*호 |
| 부터 | 백운진 | 백*진 |

## ⚠️ 법적 리스크 사전 고지 (license-counsel 관점)
- 실제로 받지 않은 후기를 지어 게시하면 전자상거래법·표시광고법상 허위·기만 광고가 될 수 있다.
- 합의된 방식: **초안만 작성하고, 각 고객에게 실제 확인·게시 동의를 받은 뒤 문구를 교체한다.** 확정 전에는 배포(푸시)하지 않는다.
- 문구에 "매출 N% 증가"나 "노출 보장" 같은 결과 약속은 쓰지 않는다. 작업 경험 중심(소통, 일정, 결과물 만족)으로만 쓴다.
- 구현 시 `license-counsel` 에이전트로 문구를 점검한다. 구현·커밋은 사용자가 후기 확정을 알려준 뒤에 한다.

## 접근
섹션 위치는 포트폴리오(`page.tsx`의 인라인 `<section>`)와 `<PricingSection />` 사이다.

### 수정·생성 파일
1. `src/components/marketing/layerContent.ts`: `LAYER_TESTIMONIALS` 상수를 추가한다(`company`, `maskedName`, `role: "대표"`, `quote`, `rating`). 문구를 교체할 때 이 파일 한 곳만 고치면 된다. 타입은 같은 파일에 interface로 선언한다.
2. `src/components/marketing/LayerTestimonials.tsx`(새 파일, named export `LayerTestimonials`):
   - 래퍼는 `bg-gf-bg px-6 pt-20 pb-24`, 컨테이너는 `mx-auto max-w-5xl`로 하고, 앞뒤 섹션과 배경색이 번갈아 나오게 한다.
   - 헤더는 기존 `LayerSectionHeader`를 재사용한다(label "Reviews", title "고객 만족도", description 한 줄).
   - 카드는 `rounded-2xl border border-gf-border bg-gf-white p-6`(LayerFeatures 패턴)로 하고, 별점은 `ui/star-rating.tsx`(읽기 전용)로 보여준다. 본문은 `text-sm text-gf-gray2 leading-relaxed`로, 하단에 업체명과 "대표 양*성"을 표시한다.
   - 그리드는 `grid gap-4 sm:grid-cols-2`로 해서 모바일 1열, 태블릿 이상 2열이다. 4명이라 2×2가 균형이 맞는다.
   - 등장 모션: `motion/react`의 `whileInView` + stagger를 쓴다. `components/reelsfactory/Reveal.tsx`의 `RevealGroup`/`RevealItem` 패턴을 참고하고, 모션 구현은 `motion-designer` 에이전트에 맡긴다. CSS 애니메이션과 인라인 `style=`은 쓰지 않는다.
3. `src/app/(public)/layer/page.tsx`: import 한 줄과 `<LayerTestimonials />` 한 줄만 추가한다. `layerNav.ts`는 새 라우트가 아니므로 건드리지 않는다.

### 역할 분담 (CLAUDE.md 규칙)
- `component-writer`: 컴포넌트 구조·스타일, `layerContent.ts` 상수.
- `motion-designer`: 등장 모션(순차 실행, 같은 파일을 고치므로 병렬 금지).
- `license-counsel`: 후기 문구 점검.
- `code-reviewer` APPROVED 후 커밋은 사용자가 요청할 때만 한다.

## 검증
1. `npx tsc --noEmit`, `yarn lint`, `yarn build`.
2. `yarn dev`로 `/layer`를 열어 포트폴리오 → 후기 → 가격표 순서, 이름 마스킹 4건, 모바일(375px)·데스크톱 레이아웃, 스크롤 등장 모션을 확인한다(playwright 스크린샷).
3. `git diff --stat`에 의도한 3개 파일만 있는지 확인한다.
