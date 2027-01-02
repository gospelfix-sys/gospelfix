# /reelsfactory 취업용 포트폴리오 페이지

## Context

소윤호(웹디자이너·프론트엔드) 취업용 포트폴리오를 gospelfix 사용자 앱의 `/reelsfactory` 단일 페이지로 만든다.
참고는 lauren-waller.com — 다크(#1a1a18)/크림(#ebe7c7) 교차 풀스크린 섹션, 얇은 하이콘트라스트 대형
디스플레이 타이포, 좌측 세로 내비(HOME·라인·© 연도), 거대한 대문자 프로젝트명 + `– CATEGORY` 캡션.

조사로 확인된 사실 (계획의 전제):

- **"API"는 외부 API가 아니라 cms.api의 포트폴리오 리소스**다. `GET /api/v1/portfolio` (`portfolios` 테이블).
  이 앱에 BFF `src/app/api/portfolios/route.ts`, 타입 `src/types/portfolio.types.ts`(`PortfolioListItem`)가
  이미 있고 `/layer` 페이지가 `serverFetch<PortfolioListItem[]>("/api/portfolios")`로 쓴다 → **그대로 재사용**.
- DB 백업(2026-10-24) 기준 포트폴리오는 `DEARTINTSANTA`, `YEZAKEUMAK`, `몽골 단기선교팀` 3건뿐이고
  **고품격대패는 API에 없다.** → 사용자 결정: **API 우선 + 정적 폴백**.
- 세 프로젝트는 이력서 "GospelFix 대표(현재)" 경력 항목의 본인 작업이다 (`/Users/mac/Downloads/이력서_20261109.pdf`).
- 고품격대패 썸네일·링크·"운영 종료" 문구는 형제 저장소 `gospelfix.profile/src/lib/profile-data.ts`
  (`PORTFOLIO_CARDS`)와 `public/images/portfolio/*.avif`에 이미 있다.

사용자 결정: 연락처는 **이메일 + 전화번호**, 섹션은 **About / Experience / Skills & Tools / Education & Certificates**
(Pricing 제외), 구조는 **단일 페이지 풀스크린 섹션**.

## 접근

### 1. 라우트 — 전역 크롬 없는 독립 그룹

`src/app/(reelsfactory)/layout.tsx` + `src/app/(reelsfactory)/reelsfactory/page.tsx`.

- `(public)/layout.tsx`는 TopBar·Footer·`@modal`을 강제하고, `/upload` 같은 예외는 TopBar/Footer 안의
  pathname 분기로 숨긴다. 새 라우트는 그 분기를 늘리지 않고 **`(mypage)`처럼 별도 route group**으로 빼서
  루트 레이아웃(Provider)만 상속한다.
- layout: `ReducedMotionConfig`(`components/ui/ReducedMotionConfig.tsx`)로 감싸 OS "동작 줄이기" 존중.
- `page.tsx`는 서버 컴포넌트. `serverFetch`가 `headers()`를 써서 `export const dynamic = "force-dynamic"` 필요
  (`upload/page.tsx` 선례). 데이터 조회 → 병합 → 클라이언트 위젯에 props로 전달.
- `metadata`: title "소윤호 | 웹디자이너 포트폴리오", description, OG는 루트 기본값 상속.
  **`robots: { index: false, follow: false }`를 기본으로 둔다** — 전화번호를 공개 페이지에 싣기로 했으므로
  검색 크롤링 노출을 줄이는 쪽이 안전하다. (링크로 공유하는 용도. 원치 않으면 한 줄 제거.)
- `loading.tsx`: 부모 `(public)/loading.tsx`가 적용되지 않는 그룹이지만 컨벤션대로 전용 스켈레톤
  (`SkeletonRegion className="min-h-dvh bg-rf-ink"` + 레일/타이틀 블록)을 둔다.
- 등록 불필요: `layerNav.ts`는 LayerShell 페이지 전용, `middleware.ts` 보호 경로는 `/mypage`뿐.

### 2. 데이터 — API 우선 + 정적 폴백

신규 파일:

- `src/lib/api/portfolios.ts` — `getPortfolios()`: `serverFetch<PortfolioListItem[]>("/api/portfolios")`를
  try/catch로 감싸 **실패 시 `[]` 반환**(`getAdjacentNews`의 "보조 UI는 실패해도 렌더를 막지 않는다" 패턴).
  취업용 페이지가 cms.api 장애로 에러 화면이 되면 안 된다.
- `src/types/reelsfactory.types.ts` — `WorkProject`(slug, nameEn, nameKo, category, year, duration, role,
  situation/action/result[], tools[], thumbnail, images[], siteUrl, archivedNote), `ExperienceItem`,
  `SkillGroup`, `EducationItem`.
- `src/lib/reelsfactory/resumeContent.ts` — 이력서 기반 정적 콘텐츠(아래 §콘텐츠). 한국어 주석.
- `src/lib/reelsfactory/mergeWorks.ts` — 정적 3건을 뼈대로 두고, API 항목을 **키워드로 매칭**해 덮어쓴다.
  - 매칭: `title + tags + 태그 제거한 description`을 소문자화해 프로젝트별 키워드
    (`deartintsanta|디어틴트산타`, `yezakeumak|예작음악`, `고품격대패`)로 검사.
  - API가 덮어쓰는 것: `thumbnail_url`, `images`, `site_url`, `sort_order`(정렬).
  - 서술(상황/행동/결과)·기간은 **이력서가 기준**. API의 description은 `CLIENT/ROLE/PROJECT/DURATION`
    HTML이라 렌더하지 않고 필요 시 태그를 제거해 파싱만 한다(`sanitizeContentHtml`은 렌더할 때만).
  - allowlist 방식이라 `몽골 단기선교팀` 등 취업과 무관한 항목은 자동으로 제외된다.
- 고품격대패(API 부재) 폴백 자산: `gospelfix.profile/public/images/portfolio/gopoomgyeok.avif`를
  `public/reelsfactory/gopoomgyeok.avif`로 복사. 다른 두 건은 API 썸네일(Supabase, `remotePatterns` 허용)을 쓰되
  API 실패 시를 대비해 `yezakeumak.avif`·`deartintsanta.avif`도 같은 폴더에 복사.
- 예작음악 신문사는 `profile-data.ts`에 `unavailable: true`("계약이 만료되어 더 이상 운영하지 않습니다.")가
  있다 → 외부 링크 대신 "운영 종료" 캡션을 보여준다(죽은 링크 노출 방지).

### 3. 디자인 토큰·폰트

- `tailwind.config.ts`에 **정적 토큰** 추가: `rf-ink #1a1a18`, `rf-cream #ebe7c7` (CLAUDE.md "새 색은 토큰으로
  먼저 등록"). `.gf-dark`와 무관한 독립 팔레트라 전역 테마 변수는 건드리지 않는다.
- 디스플레이 폰트: **Italiana**(OFL, 단일 weight) 셀프호스트 — `public/fonts/Italiana-Regular.woff2` +
  `globals.css`에 `@font-face`, `--font-rf-display`, `tailwind.config.ts`의 `fontFamily.rf-display`.
  이 저장소는 `next/font`를 쓰지 않고 `public/fonts` + `@font-face` 방식이라 그에 맞춘다.
  기존 `Playfair Display`는 BoldItalic 하나뿐이라 부적합. 한글·본문은 기존 **Pretendard**(이력서에서도
  Pretendard 통일을 강조). 대형 타이틀은 영문 대문자(WORK / ABOUT / 프로젝트 영문명), 한글은 캡션·본문.
  폰트 파일은 구현 시 다운로드(`curl`)하며, 실패하면 알리고 `Bodoni Moda`로 대체.

### 4. 화면 구성 (섹션 = 100dvh, 다크/크림 교차)

| # | 섹션 | 배경 | 내용 |
|---|------|------|------|
| 0 | Hero | ink | 이름·한 줄 소개, 거대한 앵커 내비 `WORK / ABOUT / CONTACT` (참고 이미지 3) |
| 1 | Work | cream | 좌: 소개 문단, 우: 3개 프로젝트를 거대한 대문자명 + `– 카테고리` 캡션 리스트 (참고 이미지 4). 호버 시 썸네일 프리뷰, 클릭 시 상세 다이얼로그 |
| 2 | About | ink | `About` 대형 타이틀 + 소개/자기소개 문단 + 프로필 영역 (참고 이미지 1) |
| 3 | Experience | cream | 경력 타임라인(상황·행동·결과) |
| 4 | Skills & Tools | ink | 그룹별 툴/기술 |
| 5 | Education & Certificates | cream | 교육 과정·GTQ |
| 6 | Contact | cream/ink | `Hello.` 대형 타이틀 + 이메일·전화·링크 (참고 이미지 2) |

- 좌측 고정 세로 레일: `HOME` 세로 텍스트 + 얇은 라인 + `© 2026` 세로. 현재 섹션 표시. 모바일(<md)에서는 레일을
  숨기고 상단 얇은 바로 대체.
- 프로젝트 상세는 기존 **`components/ui/dialog.tsx`**(motion 기준 구현)를 재사용: 이미지 갤러리(API `images`),
  역할·기간·툴, 상황/행동/결과, 사이트 링크. `asChild` 금지 → 링크는 `<a className={buttonVariants(...)}>`.
- 반응형: 모바일 퍼스트. 거대 타이포는 `clamp()` 대신 Tailwind arbitrary value(`text-[clamp(...)]`) 사용,
  `style=` 금지.

### 5. 컴포넌트 분리 (`src/components/reelsfactory/`)

도메인 컴포넌트(`features`) 계층. 원자 재사용은 `ui/*`에서.

- `ReelsfactoryPage`(클라, 섹션 조합·활성 섹션 상태) / `SideRail` / `HeroSection` / `WorkSection` /
  `WorkListItem` / `WorkDetailDialog` / `AboutSection` / `ExperienceSection` / `SkillsSection` /
  `EducationSection` / `ContactSection` / `SectionShell`(공통 배경·패딩·`id`)
- 같은 JSX가 2곳 이상 반복되면 추출(타임라인 아이템, 섹션 타이틀 등).

### 6. 모션 — `motion-designer` 에이전트 담당 (CLAUDE.md 규칙)

메인 세션은 구조·스타일만 만들고 모션은 위임한다. 요청할 모션:

- 섹션 진입 시 타이틀 글자 단위 reveal, 본문 stagger (`whileInView` — 저장소에 선례가 없어 새로 도입.
  `HeroReveal.tsx`의 stagger 값 `0.07/0.05`를 기준으로 맞춘다).
- Work 리스트 호버: 항목 간 dim 처리 + 썸네일 프리뷰 이동, 프레스 피드백은
  `motionPresets.ts`(`PRESS_TRANSITION`, `PRESS_SCALE`) 재사용.
- 사이드 레일 활성 섹션 인디케이터(`layoutId`, `SEGMENT_INDICATOR_TRANSITION` 재사용).
- 앵커 이동은 기존 `html { scroll-behavior: smooth }` 사용(별도 스무스스크롤 라이브러리 추가 안 함).
- CSS `@keyframes`/`tailwindcss-animate` 금지, 인라인 transform 충돌 방지를 위해 위치 잡기는 flex 래퍼.

### 7. 콘텐츠 (이력서 기반, 과장 금지)

**포함**
- About: "웹디자이너로 시작해 프론트엔드 개발자로 일하며 디자인과 구현 사이의 간극을 줄이는" 요지,
  컴포넌트·타이포·색상 기준을 시스템화해 일관성을 지키는 업무 스타일, 디자인부터 API 연동 화면까지
  1인 수행 가능. (자기소개서 원문을 요약·정리)
- Work 3건(정적 폴백 서술 — 이력서 기준):
  - 고품격대패 — 프랜차이즈 가맹 모집 랜딩페이지 · 5~7일 · 모바일 퍼스트 반응형 · 운영자용 관리자 페이지 분리 구축
  - 예작음악 신문사 — 음악 미디어 웹사이트 · 12주 · 콘텐츠가 쌓일수록 탐색이 어려워지는 정보구조·UI 문제 해결
  - 디어틴트산타 — 브랜드 스토어 · 20주 · 목업·배너·광고소재 디자인, Pretendard 통일·모노톤 정리, 로딩·인터랙션 구현
- Experience: GospelFix(현재) → 비스톤스(2025.01–10, 삼성전자 패밀리몰 기획전·이벤트) → 펠리즈(2024.09–11,
  SKT 티월드 UI) → ㈜오엠티랩스(2023.05–2024.06, BBQ몰 등) → 더스포츠커뮤니케이션(2022.12–2023.03, 전북현대
  오피셜 스토어) → 더크림유니언(2019.09–2021.12, 웹접근성 인증 마크) → 아타그룹 → ㈜스탤리온미디어.
  각 항목은 이력서의 상황·행동·결과·툴을 그대로 요약.
- Skills: Figma, Photoshop, Illustrator / HTML5, CSS3, JavaScript, TypeScript / React, Next.js / Cafe24, WordPress.
- Education & Certificates: 원티드 프리온보딩 7차, 항해99 7기, 스파르타코딩클럽 웹개발 종합반, KIC캠퍼스,
  동서울아카데미 디지털디자인(540h), GTQ 포토샵 1급(2015.07).
- Contact: 이메일 `thdbsgh3443@kakao.com`, 전화 `010-3388-2024`(`tel:`), 홈페이지
  `https://gospelfix-ashy.vercel.app/layer`, 기타 포트폴리오 `https://gospelfiprofile.vercel.app/`.

**제외(공개 페이지)**: 나이·주소·연봉·희망연봉·병역·학점·고등학교, 지원 회사명(자기소개서의 특정 회사 언급),
**이력서에 대괄호 placeholder로 남은 수치**(`[30]종`, `[7]개`, `[오픈 여부/오픈 후 운영 내용]`, `[2023.03]`) —
확정 전 수치는 게시하지 않는다.

**확인 필요(구현 후 알릴 것)**: 이력서는 세 프로젝트를 "2026"으로, DB 포트폴리오는 "2025"로 표기한다.
서술·기간은 이력서 기준으로 쓰되 연도 표기는 불일치로 보고하고 확정을 요청한다.

## 수정/신규 파일 요약

- 신규: `src/app/(reelsfactory)/layout.tsx`, `.../reelsfactory/page.tsx`, `.../reelsfactory/loading.tsx`
- 신규: `src/components/reelsfactory/*`, `src/lib/api/portfolios.ts`, `src/lib/reelsfactory/{resumeContent,mergeWorks}.ts`,
  `src/types/reelsfactory.types.ts`
- 신규 자산: `public/fonts/Italiana-Regular.woff2`, `public/reelsfactory/*.avif`
- 수정: `tailwind.config.ts`(rf 토큰·폰트), `src/app/globals.css`(`@font-face` 1블록)
- **수정하지 않음**: `TopBar.tsx`/`Footer.tsx`(route group으로 우회), `layerNav.ts`, cms.api 저장소(DB·스키마 변경 불가),
  `dialog.tsx` 등 공용 ui(호출부에서 `sm:max-w-*`만 얹음 — `shared-component-changes.md` 준수)

## 작업 순서 / 위임

1. `component-writer`: 타입·데이터·병합 로직·컴포넌트 구조와 스타일(정적 렌더 가능한 상태까지)
2. `motion-designer`: §6 모션 적용
3. 검증 → `code-reviewer` APPROVED → 메인 세션이 커밋·푸시 (`main` 직접, 한국어 `feat:` 접두사,
   목적별 분리: 토큰/폰트 · 페이지 · 모션)

## 검증

1. `pwd` 확인 후 `npx tsc --noEmit` → `yarn lint` → `yarn build` (테스트 스위트 없음).
2. `yarn dev` (cms.api가 `CMS_API_BASE_URL`에 떠 있어야 함)로 `/reelsfactory` 접속:
   - API 정상: 디어틴트산타·예작음악은 API 썸네일/이미지, 고품격대패는 정적 폴백, **몽골 단기선교팀은 미노출**.
   - cms.api를 내리고 새로고침 → 에러 화면 없이 3건 모두 정적 폴백으로 렌더.
   - TopBar·Footer·`@modal`이 없는지, 쿠키 동의 배너만 뜨는지 확인.
3. Playwright MCP로 스크린샷: 데스크톱(1440)·모바일(390), 라이트/다크 교차 섹션, 레일 활성 상태, 프로젝트 다이얼로그.
4. 모션: 호버·스크롤 reveal 동작, OS "동작 줄이기" 켰을 때 transform 애니메이션이 꺼지는지.
5. 접근성: 키보드로 앵커·다이얼로그 조작, 크림 배경 위 텍스트 대비(WCAG AA) 확인 — 웹접근성 경력을 내세우는
   페이지이므로 `alt`, `lang`, 포커스 링 필수.
6. 공개 저장소 점검: 커밋 diff에 `.env`·키·`.claude/plans`·`.claude/memory`가 없는지(`git status`), 예작음악 외부 링크가
   노출되지 않는지.
