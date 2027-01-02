---
name: project-reelsfactory-portfolio-career-facts
description: /reelsfactory는 소윤호 개인 포트폴리오(데이터는 data/resume.json) — 경력 연차(총 8년)·"개발" 표기 금지·툴 칩 4그룹·프로젝트별 툴, 2026-11-21 힐미 지원용 대표 프로젝트(디어틴트산타) 중심 개편, 2026-11-24 대표 프로젝트에 분석 도구·공통 컴포넌트 문구와 Figma 캡처(figmaShots) 추가, 2026-12-24 릴스 영상 편집 Reels 섹션 신설(인스타 링크 4건, sections 서버 필터링), 2027-01-01 AI Work 섹션(Hero 다음) 신설, 2027-01-02 작업 시간 막대 그래프·작업물 보기 팝업 추가·/maybins 페이지 삭제, 작업 시간(4시간→1시간 이내)은 임시 예시 값이라 실측으로 교체 필요
metadata:
  type: project
---

`/reelsfactory`는 GospelFix 서비스가 아니라 대표(소윤호) 개인 이력서 포트폴리오다. 내용은 `src/lib/reelsfactory/data/resume.json`(2026-11-19 분리)에 있고, `resumeContent.ts`는 타입을 붙여 기존 이름으로 내보내는 로더다(문구는 JSON을 고친다).

- **GospelFix 운영 기간**: 2026. 03 ~ 현재 (사용자 직접 확인). 경력 항목 `period`에 반영함.
- **경력 연차**: 이력 `period`를 시작월·종료월 포함으로 합산(공백 기간 제외) → 2026-11 기준 96개월 = 총 8년. `EXPERIENCE_SUMMARY`("웹 디자인과 퍼블리셔 경력 총 8년입니다.")로 Experience 제목 아래 표시. 종료월 미포함이면 7년 4개월.
- **7년 3개월의 정체**: 사용자가 처음 말한 "7년 3개월"은 GospelFix를 뺀 이력 합산(87개월)과 정확히 일치한다. 여기에 GospelFix 2026.03~11(9개월)을 더하면 96개월 = 8년 0개월. (처음에 6년 6개월로 잘못 계산했던 것을 정정함.)
- **툴 칩 분류**: `ToolGroups.tsx`가 LLM(AI) / 디자인툴 / 퍼블리셔툴 / 커머스 플랫폼 순으로 표시. 디자인·LLM·커머스는 이름을 집합에 등록해야 하고, 퍼블리셔툴(구 개발툴)은 나머지 전부. Cafe24·고도몰·샵바이는 사용자가 "개발툴이 아니라 쇼핑몰 툴"이라고 교정해 분리함.

- **일부러 둔 표기**: GospelFix 경력 actions의 "MOCKUP"은 사용자가 대문자로 직접 지정했다(사이트 다른 곳은 한글 "목업"). 요약 문구도 "8년 0개월"→"8년 입니다"→"8년입니다"로 사용자가 직접 확정했으니 통일 목적으로 되돌리지 않는다.

- **퍼블리셔 포지셔닝 (2026-11-19)**: 사용자가 페이지 전체에서 "개발"·"프론트개발"·"프론트엔드" 표기를 지우고 "퍼블리셔"로 바꾸게 했다(직무명 "퍼블리셔팀"). 새 문구에 "개발"을 되살리지 않는다. 교육 이력 중 실제 과정명이 아닌 "원티드 프론트엔드 코스"만 남겼고, WordPress는 스킬에서 뺐다.
- **Work 프로젝트별 툴 (사용자 확정)**: 세 프로젝트 모두 Claude 포함. 고품격대패·예작음악은 Figma·React·Next.js·styled-components·Axios(HTML5·CSS3·Illustrator 제외). 디어틴트산타는 Figma·HTML5·CSS3·JavaScript(ES6)·jQuery·Cafe24(styled-components·Axios·React·Next.js 제외). 경력의 GospelFix 항목에도 Axios 추가.
- **extraLinks**: `WorkProject.extraLinks`(label/href)로 목록 캡션 옆과 상세 팝업에 추가 링크 버튼을 띄운다. 디어틴트산타의 "쇼핑몰 기획전 페이지"(component-zip/0006)가 유일한 사용처이며, 별도 프로젝트로 두지 않고 버튼으로만 넣기로 했다.

- **힐미 지원 포장 전략 (2026-11-21)**: 이 페이지는 힐미 웹퍼블리셔/웹디자이너 공고용 지원 포트폴리오로 재편됐다(전략 문서 로컬 Downloads의 `힐미_지원_포장전략.md`). 포지셔닝 문구는 "카페24 스킨 구조를 이해하고, 구매 동선을 설계부터 구현·개선까지 끝내는 웹디자이너"(Hero·About). 섹션 순서는 home → **featured(대표 프로젝트, 디어틴트산타)** → work("More Work", 대표 제외 2개) → about → … . 대표 프로젝트는 공고의 3칸(배경과 목표 / 본인의 역할과 판단 / 결과와 배운 점)을 따르며 데이터는 `resume.json`의 `featuredProject`. "기여도 50%"는 담당 화면 서술로 교체했고, Skills는 Commerce → Design → Markup → Frontend 순(SCSS·Vue2는 Skills에서만 삭제).
- **지어내지 않는 원칙**: 수치·성과는 만들지 않고 기존 데이터로만 쓴다. 값이 비는 칸은 placeholder 없이 렌더하지 않는다. 디어틴트산타 기간은 "12일"(2026-12-25 사용자 수정, 20주·15일 아님), 폰트는 "Helvetica Neue와 Noto Sans KR"(Pretendard 아님), 카페24 스킨 리뉴얼은 **오픈 완료**("오픈했습니다", fc5c96d 푸시). 링크 `tintsanta.cafe24.com/skin-skin15`는 아직 그대로다.
- **사용자가 아직 줄 내용**: 대표 프로젝트의 구체적 문제·협업 역할·배운 점, 오엠티랩스(BBQ몰) 담당 화면 목록. "결과와 배운 점" 2번째 줄은 내가 덧붙인 문장이라 사용자 확인이 필요하다.
- **대표 프로젝트 보강 (2026-11-24, 커밋 8ac57e1·5540ffe)**: 사용자가 공고의 "이런 경험이 있다면 더 좋습니다"(D2C 자사몰, 사용자 행동 분석, 디자인 시스템·재사용 컴포넌트)에 맞춰 직접 어필할 내용을 지정했다. 배경에 "노후화된 쇼핑몰 화면 개선"과 "기여도 100%", 역할에 "공통 UI 컴포넌트화"와 "Google 애널리틱스(상세페이지 옵션·가격·혜택 동작 검수) + PostHog 세션 녹화로 행동 파악"을 넣었다. 앞서 "기여도 50%"를 담당 화면 서술로 바꿨던 것과 달리 이번엔 사용자가 100%를 직접 요청했다.
- **Figma 작업 흔적 (2026-11-24)**: `FeaturedProject.figmaShots?`(src·alt·caption·width·height, `FeaturedFigmaShot` 타입)를 `resume.json`에 두고 `FeaturedProjectSection`이 3칸 아래·링크 위에 "Figma에서 UX/UI를 고민한 흔적"으로 그린다. 이미지는 `public/reelsfactory/deartintsanta-figma-{system,detail}.webp`(1800px, cwebp -q 82). `images.unoptimized: true`라 원본 PNG(1.9MB)를 그대로 쓰면 무겁다 → 새 이미지는 미리 변환·리사이즈한다. 클릭하면 원본이 새 탭으로 열린다(화면 속 글씨가 작음).
- **사용자 확인 대기 (2026-11-24)**: 내가 지어 쓴 표현이라 실제와 다르면 고쳐야 한다 — "버튼·카드·배너 같은 UI"(실제 만든 컴포넌트 이름), "어디서 망설이고 이탈하는지 파악", Figma 캡션 2건, "작업 범위는 기여도 100%"(혼자 했다는 뜻으로 읽힐 수 있음). code-reviewer가 제안한 "Google Analytics" 영문 표기·"낡아 보이던" 중복 제거·분석으로 실제 개선한 한마디 추가는 미반영.
- **About의 하네스 어필 (2026-11-25, 미커밋)**: 사용자가 "Claude Code 위에 하네스를 설계해서 작업한다"를 어필하라고 요청해 `aboutParagraphs`의 AI 보조 문장을 지우고 하네스 문단을 4번째로 추가했다. "장바구니 화면…" 문장은 "메인·리스트·상세·장바구니 등 구매 동선 전반을 설계하고 구현해 왔습니다."로 고쳤다(방향은 내가 정함, 사용자 이견 없음). JSON엔 마크업이 안 들어가 `AboutSection.renderWithHighlight`가 "하네스"를 전부 `<strong>`으로 감싼다. 구조도 `HarnessDiagram.tsx`(인터페이스 ↔ 하네스 ↔ 모델)를 문단 아래에 두며, 사용자가 "모델 (Claude) / 텍스트만 출력하고, 실제 행동은 하네스가 실행"으로 수정을 승인했다(그림에 Claude 이름이 없어 무슨 뜻인지 모르겠다는 질문이 계기).
- **하네스 구조도 확인 대기 (2026-11-25)**: "내가 설계하는 층" 3항목(CLAUDE.md·전문 에이전트·검증 순서) 문구는 저장소 사실에서 옮겼지만 문구 자체는 내가 정했다. 모바일 줄바꿈·"하네스" 세 번 전부 굵게가 과한지·구조도 폭(`max-w-xl` 열 안)은 브라우저 미확인.
- **섹션 간격**: Featured와 More Work는 같은 cream 배경이라 `SectionShell`의 `className`(tailwind-merge)으로 맞닿는 여백을 줄였다(More Work는 `min-h-0 justify-start`). SideRail은 화면 중앙선 기준이라 짧은 섹션에선 활성 점이 한 박자 늦게 넘어간다.
- **Reels 섹션 (2026-12-24, 809e7e3 푸시)**: 사용자가 릴스 영상 편집 작업도 어필하길 원해 Work와 About 사이에 전용 섹션을 신설했다(외부 링크 방식, 영상 파일은 저장소에 안 넣음). 데이터는 `resume.json`의 `reelsIntro`·`reels`(4건: 연말 프로모션, 디어틴트산타 모바일/노트북 목업, 메리 크리스마스), 링크는 인스타 `gospelfix_creative` 계정 릴스 4개다. 사용자는 인스타 `share/` 링크를 주고, 나는 캡션으로 로컬 mp4와 대조해 정식 `/reel/<코드>/` URL로 바꿨다. 썸네일은 `public/reelsfactory/reels-*.jpg`(ffmpeg에 libwebp 없어 jpg), 노트북 카드는 인스타 커버 이미지다. 카드는 **썸네일+제목만** 보이고(사용자가 보조 문구 삭제 요청), `category`·`role`·`tools`·`summary`는 데이터에 남아 있으나 화면에 안 나온다(`role`·`tools`는 placeholder). `platform: "Instagram"`은 내 가정이고, `reelsIntro` 문구도 내가 임시로 쓴 것이라 사용자 검토 전이다. 사용자가 "자막"을 빼 달라 한 곳은 카드가 아니라 `reelsIntro`의 문구였다(처음 카드 문구로 오해해 한 번 어긋남).
- **sections.ts 번들 경계**: `SideRail`(클라이언트)이 import하는 `sections.ts`에 `resumeContent`를 import하면 이력서 JSON이 클라이언트 번들로 들어가 code-reviewer가 BLOCKED했다. `sections.ts`는 정적 목록으로 두고, `REELS`가 비면 `ReelsfactoryPage`(서버)가 reels 항목을 걸러 `SideRail`에 `sections` prop으로 넘긴다. 새 섹션을 조건부로 넣을 때도 같은 방식이다.
- **AI Work 섹션 (2027-01-01 신설, 01-02 푸시·갱신)**: 공고가 "AI 프로세스 개선 Before & After·사용 AI 툴·작업 시간 단축 성과"를 요구해 만들었다. `resume.json`의 `aiProcess`(tools·steps·timeComparison·pairs·reviewCriteria)가 하나라도 채워지면(`HAS_AI_PROCESS`) `AiBeforeAfterSection`이 Hero 바로 다음·Featured 위에 나타나고(`id="ai-work"`), 비면 섹션·레일·Hero 링크가 함께 빠진다. 01-02 기준 채움: 툴 Claude Code·Figma, 단계 4개, 검수 기준 4개(캡 상세페이지 기준: 로고·자수/형태·실루엣/버클·각인/색상), `pairs`는 비움. 작업 시간은 `beforeMinutes`·`afterMinutes`가 둘 다 0보다 크면 `TimeComparisonChart`(motion 막대, 75% 단축 배지), 아니면 글자 카드로 대체되며, `timeComparison.image`가 있으면 "작업물 보기" 버튼이 `TimeComparisonImageDialog`로 상세페이지 이미지(`deartintsanta-cap-navy-detail.webp`)를 연다.
- **⚠️ 작업 시간은 임시 예시 값 (2027-01-02)**: "약 4시간(240분) → 약 1시간 이내(60분)"와 note "임시 예시 값입니다…"가 공개 페이지에 그대로 보인다. 실측이 아니므로 사용자가 실제 작업 시간을 주면 값·note를 함께 교체하고, 아니면 분 값만 지워 글자 카드로 돌린다(배지도 사라짐). 수치·툴은 절대 지어내지 않는다. 캡 상세페이지는 디어틴트산타 실제 작업물이라 브랜드 이미지 사용 허락은 사용자 책임으로 넘겨 둔 상태다.
- **/maybins 페이지 삭제 (2027-01-02)**: 개인 연습작용 noindex 페이지(`MaybinsPage`, Detail·Banner·Cafe24 섹션, `maybinsContent.ts`, `maybins.json`, `MAYBINS_SECTIONS`)를 사용자 요청으로 전부 지웠다(d55013d·5bc6c45). 되살리지 않는다. `types/maybins.types.ts`는 AI Work가 쓰는 타입(`MaybinsImage`·`AiWorkContent`·`TimeComparison` 등) 때문에 남았고 이름만 옛것이다(`aiWork.types.ts`로 바꾸자는 리뷰어 제안은 사용자 답변 대기).

**Why:** 이력서 공개 수치라 사용자가 직접 정정하며 확정한 값이고, 분류 기준도 사용자 교정에서 나왔다.
**How to apply:** `/reelsfactory` 문구·경력·툴을 고칠 때 이 기준을 따른다. "총 8년"은 고정 문구라 달이 바뀌어 연차가 변하면 직접 갱신해야 한다. 새 툴은 데이터에 이름을 넣고, 디자인·LLM·커머스에 속하면 `ToolGroups.tsx` 집합에도 등록한다. 에이전트 반복 이슈는 `.claude/agent-memory/`를 참고. 관련: [[project-resources-route-merge-and-identity-2026-10-28]]
