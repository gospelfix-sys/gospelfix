# 프로젝트 리팩토링: 계층 규칙 정렬 + 중복 통합

## Context

`component-layers.md` / `code-conventions.md` / `shared-component-changes.md` 기준으로 코드베이스를
점검한 결과, (1) 같은 로직·JSX가 여러 곳에 복붙돼 있고, (2) `components/layer/`(36파일)처럼 한 폴더에
역할이 섞였으며, (3) `import type`·props interface·Route Handler 관례 위반이 흩어져 있다.
목표는 동작 변경 없이 **정의를 한 곳으로 모으고 규칙에 맞게 정렬**하는 것이다.

사용자 결정: 폴더 전부 재배치 / Route Handler 헬퍼 + 규칙 정비 / 브랜드 표기 이번 제외
(단, `GospelFix` alt 3건만 `GOSPELFIX`로) / **단계별 커밋**.

## 진행 원칙

- 단계마다 `pwd` → `npx tsc --noEmit` → `yarn lint` → `yarn build`. 통과 후에만 다음 단계.
- 커밋·푸시는 사용자가 요청할 때만, `code-reviewer` APPROVED 후 메인 세션이 직접 수행(한국어 `chore:`/`refactor` 성격은 `chore:`).
- 파일 전체 `prettier --write` 금지. Edit으로 hunk만 수정.
- 모션 관련(Tailwind v4 문법, CSS keyframes, animate-pulse)은 이번 범위 밖. 필요 시 `motion-designer`로 후속.
- `axiosInstance`와 cms.api 클라이언트는 통합하지 않는다.

## 단계

### 1단계 — 저위험 중복 통합 (동작 불변)
- `lib/axios/getErrorMessage.ts` 재사용: 인라인으로 에러 메시지를 뽑는 4곳을 교체.
- `CmsListResponse<T>` → `src/lib/cmsApi/types.ts`로 이동, route 6곳 import.
- 결제 금액 박스: `products/PaymentModal.tsx`, `cart/BatchPaymentModal/index.tsx`의 중복 JSX를
  `components/payment/PaymentAmountBox.tsx`(도메인 컴포넌트)로 추출.
- 약관 3종(`legal/{Terms,Privacy,Refund}Content.tsx`)의 공통 섹션 마크업 → `LegalSection`/`LegalList`/`LegalNotice`.
- 가격/날짜 포맷 중복 → `lib/format`에 `formatPriceOrFree` (+ `formatDateShort`는 표시가 달라지는 곳은 제외하고 동일 출력인 곳만).
- 서버 getter의 반복 try/catch → `serverFetchOr(path, fallback)`을 `lib/serverFetch.ts` 옆에 추가.
- 커밋: `chore: 중복 유틸·컴포넌트 통합`

### 2단계 — 컨벤션 정리
- `import type`: 타입만 가져오는 ~37곳(예: `layer/page.tsx`의 `PortfolioListItem`).
- props 인라인 타입 → `interface` (~21곳).
- 영문 주석 2곳 한국어화, `CartProvider`의 불필요한 `"use client"` 제거(제거 가능 여부는 훅 사용 확인 후).
- `GospelFix` alt 3건 → `GOSPELFIX`.
- 커밋: `chore: import type·props interface·주석 컨벤션 정리`

### 3단계 — 폴더 재배치 (import 경로만 변경)
- `components/layer/`(36) → 역할별 분리: `upload/`(에디터·사이드바), `rich-text/`, `layout/`(LayerShell·layerNav 등).
  LayerShell·`layerNav.ts` 위치 변경 시 `LAYER_NAV_ITEMS` 등록 규칙 유지 확인.
- `components/main/` → `components/marketing/` 개명.
- 1~2파일짜리 폴더(dashboard, portfolio, coupon, orders, widgets)는 인접 도메인 폴더로 병합.
- `ui/RouteModalLoading`이 도메인에 의존하면 `components/layout/`로 이동(ui 순수성 복구).
- 이동은 `git mv` 후 import 일괄 치환(`@/` 별칭 유지) → tsc로 누락 검출. 이동 단위(폴더)마다 tsc.
- 커밋: 폴더 단위로 2~3개로 분할(`chore: layer 컴포넌트를 역할별 폴더로 분리` 등).

### 4단계 — 페이지 중복 JSX 추출
- `about/page.tsx`, `introduce/page.tsx`, `(public)/layer/page.tsx`의 `gf-feature-card` 카드(아이콘+제목+설명)를
  공용 `FeatureCard`로 통합 → 위치는 도메인 무관이면 `components/layout/`(widgets) 또는 마케팅 폴더.
  `layer/page.tsx`의 인라인 `AUDIENCE` 섹션도 컴포넌트로 분리.
- 기존 재사용 후보 우선 확인: `EmptyStateCard`, `ContactCard`, `FeatureCardSkeleton`, `ui/skeleton.tsx`.
- 300줄 이상 컴포넌트는 책임 단위로 분할(동작 불변).
- 커밋: `chore: 페이지 반복 카드 마크업을 FeatureCard로 통합`

### 5단계 — Route Handler 정비 (41개)
- `src/lib/cmsApi/routeError.ts`에 `handleCmsError(error, tag)` 추가:
  `CmsApiError` → 동일 status `{error}`, 그 외 `console.error("[api/xxx]")` + 500(한국어 메시지).
  `withAuth` 래퍼는 만들지 않는다.
- 각 handler의 catch 블록을 헬퍼로 교체. `coupons/route.ts`의 `[]` 반환은 예외로 유지.
- 규칙 정비: 401 체크를 `request.json()` 앞으로(8곳), 로그 접두사 `[api/xxx]` 통일(11곳),
  동적 handler에 `export const dynamic = "force-dynamic"` 누락(23곳) 보강.
  - 주의: 토큰 없음 + 잘못된 body일 때 응답이 400→401로 바뀜(의도된 변경).
- 순서: orders 쌍 → 나머지 도메인별. 도메인 단위로 tsc.
- 커밋: `chore: Route Handler 에러 처리 헬퍼 도입 및 관례 정비`

## 제외 (이번 범위 밖)
- 브랜드 표기 통일(가스펄픽스/GOSPELFIX) — 정책 확정 후 별도.
- Tailwind v4 문법(`ui/popover.tsx`, `ui/select.tsx`), CSS keyframes → motion 이전, animate-pulse 스켈레톤.
- Recoil 인증 atom 구조 변경.
- `docs/PRD.md` 메타데이터 문구.

## 검증
1. 각 단계 후: `pwd` 확인 → `npx tsc --noEmit` → `yarn lint` → `yarn build` (yarn.lock diff 없는지 `git diff --stat yarn.lock`).
2. 3단계 후: `grep -rn "components/layer/\|components/main/"` 로 구경로 잔존 import 0건 확인.
3. `yarn dev`(cms.api :3001 필요)로 `/`, `/layer`, `/about`, `/introduce`, `/mypage`, 결제 모달, 약관 3페이지를
   육안 확인(레이아웃·문구 동일). 5단계는 로그인/비로그인으로 주요 API(장바구니·주문·쿠폰)의 status 확인.
4. 단계 커밋 전 `code-reviewer` APPROVED.
