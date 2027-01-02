# /reelsfactory 포트폴리오 — 힐미 지원 포장 전략 반영

## Context
`/reelsfactory`는 소윤호의 취업용 포트폴리오다(상품/가격 페이지 아님). `/Users/mac/Downloads/힐미_지원_포장전략.md`의
전략("카페24 스킨 구조를 이해하고, 구매 동선을 설계부터 구현·개선까지 끝내는 웹디자이너")에 맞춰
페이지를 재구성한다. 현재는 Work(고품격대패·예작음악·디어틴트산타)가 최상단에 있고 역할·동선·결과가 보이지 않으며,
카페24가 기술 목록에만 있다.

사용자 결정:
- 대표 프로젝트 = **디어틴트산타** (카페24 스킨 커스텀이 명시된 유일한 프로젝트 → 카페24 증거로 연결)
- 3칸 본문은 `resume.json`의 기존 사실로만 초안 작성. 수치는 만들지 않는다.
- 반영 범위: "기여도 50%" 교체, Skills 순서, Hero/About 포지셔닝, 기존 Work 격하

## 변경 내용

### 1. 대표 프로젝트 섹션 신설 (Hero 바로 아래)
- 새 `src/components/reelsfactory/FeaturedProjectSection.tsx` (서버 컴포넌트, `AboutSection.tsx` 패턴 +
  `SectionShell`/`SectionTitle`/`RevealGroup`/`RevealItem` 재사용). 소제목은 공고의 3칸 그대로:
  **배경과 목표 / 본인의 역할과 판단 / 결과와 배운 점**.
- 데이터: `resume.json`에 `featuredProject` 추가, `resumeContent.ts`에 `FEATURED_PROJECT` export,
  `reelsfactory.types.ts`에 `FeaturedProject` 타입 추가. 값이 없는 칸은 렌더하지 않도록 optional 처리
  (공개 페이지에 "[확인 필요]" 같은 placeholder를 노출하지 않기 위해).
- 링크/썸네일은 `mergeWorks` 결과(`works`)에서 slug로 찾아 재사용 → 사이트·기획전 링크는 기존 값 그대로.
- 초안(기존 사실만):
  - 배경과 목표: 브랜드 아이덴티티와 쇼핑몰 UX/UI 전면 개선 필요 · 20주 · Cafe24
  - 역할과 판단: 카페24 쇼핑몰 스킨 직접 커스텀 / 로딩 화면·인터랙션 구현 / CI 로고·목업·배너·광고소재 디자인 /
    Pretendard 통일 + 모노톤으로 일관된 브랜드 톤 구축 (선택 이유 = 일관성)
  - 결과와 배운 점: 운영 중인 사이트(deartintsanta.com)와 기획전 페이지 링크. 수치 없음.
    **협업에서 한 일, 구체적 문제, 배운 점은 데이터에 없어 비워 둠 → 사용자에게 요청**
- `sections.ts`에 `{ id: "featured", label: "Featured", tone: "cream" }`를 `home` 다음에 추가,
  `ReelsfactoryPage.tsx`에 렌더 추가.
- 배경 톤 교차를 유지하려고 이후 섹션(work~contact)의 tone을 한 칸씩 뒤집는다
  (`sections.ts` + 각 섹션의 `TONE_CLASSES.x` / `SectionShell tone`). 기계적 변경이며 SideRail 색은 `sections.ts`를 따른다.

### 2. 기존 Work → "그 밖의 작업" 격하
- `WorkSection.tsx` 제목/소개(`WORK_INTRO`)를 보조 근거 톤으로 변경
  ("혼자 기획부터 배포까지 끝낸 그 밖의 작업"). 레일 라벨은 "More Work".
- 대표로 올린 디어틴트산타는 중복을 피하려고 Work 목록에서 제외(`ReelsfactoryPage.tsx`에서 slug 필터).

### 3. Hero / About 포지셔닝
- `resume.json` `heroTagline` → "카페24 스킨 구조를 이해하고, 구매 동선을 설계부터 구현·개선까지 끝내는 웹디자이너"
- `aboutHeadline`/`aboutParagraphs`: 구매 동선·구현 이해를 앞에, "AI 활용"은 마지막 보조 문단으로.
  대표 느낌(창업/브랜딩 홍보 톤)을 줄인다.
- GospelFix 경력(`experiences[0]`): 역할의 "대표" 톤 완화 여부는 사용자 확인 후, 행동 항목에
  "디어틴트산타 카페24 스킨 커스텀"을 명시하고 "→ 대표 프로젝트 참조"로 연결.

### 4. "기여도 50%" → 담당 화면 목록 (`resume.json` experiences)
- 더스포츠커뮤니케이션: 이미 화면 목록(메인·리스트·상세·장바구니·로그인·GNB/LNB)이 있음 → "기여도 50%"만 제거.
- 비스톤스: "기획전·이벤트 페이지 시안 설계·구현·운영 담당"으로 교체.
- 오엠티랩스: "BBQ몰 쇼핑몰·어드민 UI 설계·구현, NHN커머스 API 연동 담당"으로 교체.
- 실제 담당 화면을 모르는 항목은 데이터에 있는 사실만 쓰고, 더 구체적인 화면 목록은 사용자에게 요청.

### 5. Skills 순서 (`resume.json` skillGroups)
- 공고 키워드 우선: Commerce & CMS(Cafe24, NHN커머스) → Design(Figma…) → Markup & Style(HTML5, CSS3, JavaScript, jQuery, SCSS) →
  Frontend(React, TypeScript, Next.js, Vue2)를 맨 뒤로.
- "반응형·접근성"은 새 그룹을 만들기보다 경력의 기존 사실(웹접근성 인증 마크, 반응형 구현)이 이미 있으므로 추가하지 않음.

## 범위 밖 / 사용자 확인 필요
- 이력서(외부 문서) 수정, 겸업(사업자) 답변은 이 페이지 범위가 아님.
- 스탤리온미디어의 카페24 여부는 포트폴리오에 표기돼 있지 않아 건드리지 않는다.
- 대표 프로젝트의 협업 내용·배운 점·구체적 문제는 사용자가 채워야 한다(구현 후 목록으로 전달).
- `robots: noindex`(전화번호 노출 때문)는 유지.

## 수정 파일
- `src/lib/reelsfactory/data/resume.json`, `src/lib/reelsfactory/resumeContent.ts`, `src/types/reelsfactory.types.ts`
- `src/components/reelsfactory/`: `FeaturedProjectSection.tsx`(신규), `ReelsfactoryPage.tsx`, `sections.ts`,
  `WorkSection.tsx`, 톤 변경이 필요한 `AboutSection`·`ExperienceSection`·`SkillsSection`·`EducationSection`·`ContactSection`
- 모션은 기존 `Reveal` 프리셋만 재사용(새 애니메이션 없음 → motion-designer 불필요)

## 검증
1. `npx tsc --noEmit` → `yarn lint` → `yarn build` (cwd 확인 후)
2. `yarn dev` 후 `/reelsfactory`를 Playwright로 열어 확인: 섹션 순서, 톤 교차, 사이드 레일 라벨/활성 색,
   모바일 폭 레이아웃, 대표 프로젝트 링크 2개 동작, Work "상세 보기" 다이얼로그의 링크 동작(문서 체크리스트 항목)
3. 커밋은 요청 시 `code-reviewer` APPROVED 후 진행(이 계획에는 커밋 포함 안 함)
