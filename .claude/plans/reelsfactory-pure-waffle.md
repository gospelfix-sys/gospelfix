# /reelsfactory — 릴스 영상 편집 작업 어필 섹션 추가

## Context
`/reelsfactory`는 웹디자이너 소윤호의 이력서·포트폴리오 페이지(noindex)다. 지금은 웹 작업(Work·Featured)과 경력·스킬만 있고,
릴스 영상 편집 작업은 어디에도 드러나지 않는다(영상 에셋·`<video>`·관련 문구 없음). 이를 함께 어필하려고
**전용 'Reels' 섹션**을 신설한다. 영상은 저장소에 넣지 않고 **외부 링크(Instagram/YouTube)** 로 연결한다.

## 결정 사항 (사용자 확인 완료)
- 배치: Work와 About 사이에 전용 섹션 신설, 세로형(9:16) 카드 그리드.
- 영상 소스: 외부 링크. mp4 업로드·임베드 없음 → 저장소 용량·저작권 부담 없음.

## 구현 범위

### 1. 데이터·타입
- `src/types/reelsfactory.types.ts`: `ReelProject` 추가
  `{ slug; title; category; role: string; tools: string[]; summary; thumbnail: string; thumbnailAlt; href: string; platform: string }`
  (`platform`은 JSON import라 리터럴 유니온 대신 string. 기존 `FeaturedFigmaShot.device` 방식과 동일)
- `src/lib/reelsfactory/data/resume.json`: 최상위에 `reelsIntro: string[]`, `reels: ReelProject[]` 추가
- `src/lib/reelsfactory/resumeContent.ts`: `REELS_INTRO`, `REELS` 내보내기 (기존 패턴 그대로)
- `resume.json`은 건드리는 부분만 Edit로 수정 (전체 prettier 금지)

### 2. 컴포넌트 (`components/reelsfactory/`, features 계층)
- `ReelsSection.tsx` (서버 컴포넌트): `SectionShell id="reels" tone="ink"` + `SectionTitle sectionId="reels"` + 소개 문단(`RevealGroup`/`RevealItem`) + 카드 그리드(`grid-cols-2 lg:grid-cols-4` 가이드, 카드 수에 맞춰 조정). `REELS`가 비면 섹션 자체를 그리지 않는다.
- `ReelCard.tsx`: 9:16 썸네일(`next/image`, `aspect-[9/16]`) + 제목·역할·툴 칩(`TONE_CLASSES.ink.chip`) + 외부 링크(`target="_blank" rel="noopener noreferrer"`, 플랫폼 라벨 표시, `FOCUS_RING` 적용). 재생 아이콘 오버레이로 "영상 보기" 어포던스.
- 호버/탭 피드백·등장 모션은 CLAUDE.md 규칙에 따라 **`motion-designer` 에이전트**가 담당(기존 `Reveal`·`revealPresets` 재사용). 구조·스타일은 `component-writer`.
- 두 에이전트가 같은 파일을 건드리지 않도록 순차 진행: component-writer(구조) → motion-designer(모션).

### 3. 페이지 조립
- `src/components/reelsfactory/sections.ts`: `SECTIONS`에 `{ id: "reels", label: "Reels", tone: "ink" }`를 `work` 뒤, `about` 앞에 삽입 (순서는 렌더 순서와 같아야 함 → SideRail·모바일 바 자동 반영).
- `src/components/reelsfactory/ReelsfactoryPage.tsx`: `<WorkSection />` 뒤에 `<ReelsSection />` 추가.
- 톤 주의: Reels(ink) 다음 About(ink)이 이어진다. 구분이 약하면 `ReelsSection` 하단에 `border-b` + `tone.rule` 구분선을 둔다. (전체 톤 교차를 바꾸지는 않는다.)

### 4. 문구·메타 동기화
- `README.md`, `public/llms.txt`의 `/reelsfactory` 한 줄 설명에 "릴스 영상 편집" 추가 (사이트 정체성 문구라 CLAUDE.md 규칙에 따라 함께 갱신).
- `AboutSection`/`SkillsSection`의 영상 툴 문구는 사용자가 사용 툴(Premiere, CapCut 등)을 알려주면 `resume.json`에 같이 반영.
- 페이지가 noindex라 `siteMetadata.ts`·가격표(`pricingData.ts`)는 변경하지 않는다.

## 구현 전 사용자에게 받을 것 (에셋·콘텐츠)
- 릴스 작업 목록: 제목, 한 줄 설명, 담당 역할(컷편집·자막·사운드 등), 사용 툴, 링크(Instagram/YouTube URL)
- 썸네일 이미지: `public/reelsfactory/reels-<slug>.webp` (9:16, 가능하면 720×1280 이하). 없으면 링크 영상에서 캡처 필요.
- 위 정보가 올 때까지는 플레이스홀더 없이 `reels: []`로 두면 섹션이 숨겨진다 → 허위 콘텐츠 노출 방지.
- 클라이언트 영상을 올리는 경우 제3자 저작권/초상권 확인 필요(공개 저장소·페이지이므로). 판단이 필요하면 `license-counsel`에 문의.

## 재사용할 기존 코드
- `SectionShell`, `TONE_CLASSES`, `FOCUS_RING` — `components/reelsfactory/SectionShell.tsx`
- `SectionTitle`, `RevealGroup`/`RevealItem`, `revealPresets` — 같은 폴더
- `SkillsSection.tsx`의 그리드·`RevealItem` 패턴
- `resume.json` → `resumeContent.ts` 내보내기 패턴

## 검증
1. `npx tsc --noEmit` → `yarn lint` → `yarn build`
2. `yarn dev` 후 `/reelsfactory`에서: 레일·모바일 바에 Reels 항목과 활성 표시, 카드 링크가 새 탭에서 열림, 키보드 포커스 링, 모바일(≤375px)에서 2열 그리드·가로 스크롤 없음, `reels: []`일 때 섹션 미노출.
3. 구현 후 `code-reviewer` APPROVED → 메인 세션이 `main`에 직접 커밋·푸시(한국어 `feat:` 메시지).
