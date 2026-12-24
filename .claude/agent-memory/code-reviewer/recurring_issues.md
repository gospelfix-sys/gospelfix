---
name: recurring_issues
description: 코드 리뷰에서 반복 발견되는 이슈 패턴(번호별 규칙·재발 징후·올바른 방법)과 아키텍처 리뷰 포인트. 개별 리뷰 로그는 통합되어 삭제됨
type: feedback
---

개별 리뷰 이력(BLOCKED/APPROVED 진행 로그)은 버리고 패턴만 남겼다. 번호는 리뷰 보고에서 인용하기 쉽도록 새로 매겼다.
각 항목은 현재 코드에서 유효함을 확인한 것만 담았다. 컨벤션 원문은 루트 `CLAUDE.md`와 `.claude/rules/`가 우선이다.

## A. 반복 이슈 패턴

### 1. raw `<button>` 재발 (Major, 가장 많이 재발)
- 규칙: 클릭 UI는 `components/ui/button.tsx`(`Button`/`buttonVariants`), 토글·칩은 `ui/Chip.tsx`, 탭은 `ui/Tab.tsx`를 쓴다. 링크 버튼은 `<Link className={buttonVariants()}>`.
- 재발 징후: 신규·전면 재작성 파일의 닫기(X), 아코디언 더보기, 복사, 옵션 토글, 칩, 팝업 트리거. 같은 디렉토리에 Chip/Button 선례가 있어도 재발한다. `components/ui/` 내부 파일도 예외가 아니다(RouteModal 닫기 버튼 사례).
- 최근 재발: `upload/CoverUploadField.tsx` 미리보기 ✕ 삭제 버튼(같은 폴더 `DownloadFileField.tsx`에 `<Button variant="ghost" size="icon-xs">` 선례가 있었는데도 raw `<button>`, 리뷰 후 `Button`으로 수정 완료). `upload/` 안에 기존 raw `<button>`(UploadCanvas, CategoryDialog, DateTimeField)이 남아 있어 "이미 있으니 괜찮다"로 새 것이 따라 들어오기 쉽다.
- 예외 선례: variants 전파·layoutId가 필요한 `motion.button`은 `CategoryTabs`/`SortTabs`가 "왜 직접 쓰는지" 주석을 달고 허용됨. 주석 없는 `motion.button`(예: `QuoteFloatingButton`)은 Minor로 주석 요청.
- 방법: 리뷰 시작 때 `grep -rn "<button" src`로 전수 확인. 같은 마크업이 2곳 이상이면 먼저 `ui/`로 추출한다. 단일 위젯 전용 장식 요소(진행바 dot 등)는 Minor로 하향 가능.

### 2. 인라인 스타일 우회 (Critical)
- 규칙: `style=` 금지. `style={{` grep만으로는 부족하다. 서드파티의 `customStyle`/`contentStyle`/`wrapperStyle` 등 "Style" prop에 정적 값을 넣는 변형도 위반이다.
- 방법: 정적 값이면 라이브러리가 `className`을 DOM에 포워딩하는지 소스로 확인하고 Tailwind로 교체. 런타임 계산값(motion `MotionValue`, 에디터가 계산한 색, 라이브러리 테마 객체)만 예외이며 반드시 "style= 예외 허용" 사유 주석을 단다. 현재 예외: `TopBar.tsx`(MotionValue), `CodePreviewSection.tsx`(Prism 테마), `RichTextEditor.tsx`(선택 색 표시).

### 3. 공용 컴포넌트는 정의 파일을 고친다 + tailwind-merge 함정 (Major)
- 규칙: 호출부마다 같은 클래스를 반복하지 않는다(`.claude/rules/shared-component-changes.md`).
- 함정: 접두사 없는 `max-w-lg`가 같은 그룹의 모바일 여백 `max-w-[calc(100%-2rem)]`를 지운다. 그래서 `dialog.tsx`는 여백을 flex 래퍼 `p-4`(padding), 너비를 `sm:max-w-*`로 분리했다. 새 공용 프리미티브도 "여백"과 "최대 너비"를 서로 다른 CSS 속성으로 설계한다.
- 재발 징후: `ui/*`를 덮어쓰는 호출부 className, 같은 위젯이 분기마다 복제된 래퍼(예: 무료/유료 분기마다 반복되는 flex+LikeButton). "100% 동일 블록"만 추출하고 바깥 셸 중복을 방치하는 부분 추출도 같은 계열이다.

### 4. Tailwind opacity 모디파이어 + CSS 변수 색 토큰 (Major)
- 현상: `tailwind.config.ts`의 색 토큰이 `var(--x)` 순수 값이라 `bg-primary/10`, `ring-foreground/10`, `ring-ring/50`, `bg-destructive/10` 같은 `/N` 클래스가 조용히 생성되지 않을 수 있다. 현재도 `card.tsx`, `select.tsx`, `popover.tsx`, `checkbox.tsx`, `MypageSidebar.tsx` 등에 남아 있다(`bg-muted/50`, `bg-primary/10`, `ring-ring/50` 등).
- 방법: 새 코드에서 `/N`을 CSS 변수 토큰에 쓰면 실제 CSS가 생성됐는지 확인한다(`yarn build` 후 확인하거나 hex/rgba 임의값 사용). 근본 해결은 토큰을 `rgb(var(--x) / <alpha-value>)` 형식으로 바꾸는 것이다. "N건 모두 수정했다"는 보고는 같은 grep을 다시 돌려 검증한다(실제로 누락이 나온 적 있음).
- 연관: `gf-*` 토큰과 값이 같은 임의값(`border-[#e8e5df]` 등)은 토큰(`border-gf-border`)으로 쓴다(Minor).

### 5. className 조합은 `cn()` (Major)
- 템플릿 리터럴(`className={`a ${b}`}`)이나 `.join(" ")` 금지. 상태·카테고리별 색 매핑 `Record<string,string>`을 문자열에 끼워 넣는 코드에서 자주 나온다. 현재 `className={\`` 사용 0건.

### 6. 루트 레이아웃 상주 모달의 종료 처리 (Critical)
- 규칙: `CartProvider`/`BatchPaymentModal`처럼 루트에 상주하는 모달은 페이지 이동만 하지 말고 완료·취소·닫기 등 **모든 종료 경로에서 `onClose`** 를 호출한다. 이동만 하면 모달이 영구히 남는다.
- 연관: 공용 모달 셸이 복제되면(결제 안내 모달 2개 등) 셸 컴포넌트로 추출한다. 헤더 배지처럼 마운트 시 조회가 필요한 상태는 마운트-fetch 여부를 확인한다.

### 7. 마운트-fetch와 클릭 낙관적 업데이트의 레이스 (Major)
- 징후: `useEffect`로 초기 상태를 조회하는 컴포넌트(`LikeButton.tsx`)에서 사용자가 응답 전에 토글하면 늦게 온 stale 응답이 최신 상태를 덮어쓴다. 언마운트용 `cancelled` 가드만으로는 부족하다.
- 방법: 클릭 시 `hasInteractedRef.current = true`를 세우고 fetch 콜백에서 스킵하거나, 요청 세대 카운터/AbortController로 최신 요청만 반영한다(현재 `LikeButton.tsx`가 전자로 처리).
- 연관: 렌더 중 `array[index]`를 읽는 회전 UI는 배열이 줄면 `undefined`가 된다. 인덱스를 렌더 시점에도 클램프한다. `useEffect` deps에 state 전체 객체를 넣고 effect 안에서 setState하면 불필요한 재실행·무한루프 위험이 있으니 실제로 읽는 필드만 deps에 둔다.

### 8. IME 조합 중 실시간 필터링 (Major)
- 규칙: slug/아이디/코드처럼 "허용 문자만 + 실시간 필터링" input은 한글 조합 중 매 keystroke 필터링하면 입력이 깨진다.
- 방법: `onChange`에서 `isComposing`이면 원본 값을 그대로 두고, `onCompositionEnd`에서 정리한다. 기준 구현은 `UploadWorkEditor.tsx`와 `hooks/useUploadWorkForm.ts`의 `handleSlugChange`. Enter 전송 키 처리는 `e.nativeEvent.isComposing`(`ChatPanel.tsx` 선례).

### 9. `next/link` + `download` 속성 (Critical)
- `Link`는 `download`를 검사하지 않고 클릭을 클라이언트 라우팅으로 가로챈다(`node_modules/next/dist/client/link.js`의 `isModifiedEvent` 확인). 파일 다운로드는 plain `<a href download>`를 쓴다. `ProductInfoChips.tsx`가 올바른 예다. 리뷰 시 `grep -rn "download" src`로 `<Link ... download>` 조합을 확인한다.

### 10. 라우트·값 리네이밍 후 잔존 참조 (Major)
- 내부 참조: 라우트 경로와 enum성 값(`?category=`)은 라벨 매핑만 고치지 말고 `href`/쿼리스트링에 하드코딩된 옛 값까지 전수 grep. 가능하면 `CategoryTabs`처럼 상수 배열에서 `map()`으로 생성한다.
- 외부 참조: 서비스된 적 있는 라우트를 지우거나 리네임하면 `next.config.mjs` `redirects()`에 이전 경로를 넣는다(현재 `/mall`, `/growth`, `/quote` 처리 있음). 영구(308)는 되돌릴 수 없으니 되살아날 수 있는 경로는 `permanent: false`.
- 동기화 대상: 루트 `CLAUDE.md` 라우트 설명, `layerNav.ts`의 `LAYER_NAV_ITEMS`(LayerShell 페이지 신규 시 미등록하면 고아 라우트), `llms.txt`, `public/llms.txt`.

### 11. 문서-코드 불일치 (Major)
- 징후: 컴포넌트 삭제, 타입 필드 리네임, 의존성 교체(예: iconoir→lucide), 기능 삭제·재도입, 비즈니스 모델 변경 때 `CLAUDE.md`, `.claude/agents/*.md`, `llms.txt`, `public/llms.txt`, `README.md`, `docs/`, 약관 조항(`TermsContent`의 정의 조항 포함)이 옛 서술을 유지한다.
- 방법: 삭제·변경 대상 이름을 `src`뿐 아니라 저장소 루트의 문서 전체에 `grep -rln`으로 전수 검색한다. 에이전트 지침 문서가 stale이면 에이전트가 정답을 반대로 오탐하므로 일반 오탈자보다 우선순위가 높다. 법적 문서의 약속(라이선스 설명, 결제 서술)이 서로 모순되지 않는지도 본다.

### 12. 컴포넌트 삭제·레이아웃 개편 시 부속 파일 동기화 (Major/Minor)
- `loading.tsx` 스켈레톤: 카드 비율·섹션 패딩·레이아웃 셸을 바꾸면 같은 세그먼트의 `loading.tsx`도 맞춘다(CLS). 전면 재설계일수록 놓친다. 권장: fetch와 무관한 실제 셸 컴포넌트를 `loading.tsx`가 그대로 재사용하고 데이터 영역만 스켈레톤으로 둔다(`LayerShellLoading.tsx` 선례).
- 고아 CSS: 컴포넌트를 지우면 `globals.css`의 전용 클래스·`@keyframes`도 확인한다(Minor).

### 13. 전체 폭 fixed 오버레이의 클릭 가로채기 (Critical)
- `fixed inset-x-0 ... flex justify-center` 컨테이너는 투명한 좌우 여백도 히트박스라서, z-index가 높으면 아래 요소(모달 닫기 버튼 등)의 클릭을 가로챈다. 컨테이너에 `pointer-events-none`, 실제 보이는 자식에 `pointer-events-auto`를 준다(올바른 예: `ProductVisitNav.tsx`).
- 하단 고정 요소(네비, 쿠키 배너, 플로팅 버튼)를 새로 놓거나 옮길 때는 서로 겹치는지(`bottom-*`, z-index, 모바일 폭)를 같이 본다.

### 14. Swiper loop 최소 슬라이드
- `loop` + `centeredSlides` + 소수점 `slidesPerView`는 슬라이드가 적으면 마지막→처음에서 멈춘다. 슬라이드 배열 자체를 반복한다(최소 5개 이상 확보). breakpoints를 바꾸면 반복 횟수를 재검토한다. `slideToLoop`는 첫 반복 구간으로만 이동하니 활성 인덱스와 같은 dot 클릭은 가드한다. 현재 코드에 loop 사용처는 없고(홈 히어로가 교체됨) 일반 패턴으로만 유효.

### 15. 서버/클라이언트 경계의 무거운 라이브러리
- `sanitize-html` 같은 서버향 파서는 `"use client"` 컴포넌트 안에서 import하지 않는다. async Server Component에서 먼저 처리하고 결과만 prop으로 넘긴다(`PortfolioSwiper.tsx`는 호출부에서 사전 살균된 값만 받도록 정리됨). 사용자·관리자 HTML은 `lib/sanitizeHtml.ts`(`sanitizeContentHtml`)를 거치며, `a`의 `rel`/`target`은 강제 덮어쓴다. `<img src>`를 정규식으로 따로 뽑아 쓰면 스킴 검증을 우회하니 일관되게 검증한다. 외부 URL(`demo_url` 등)을 `href`/`src`에 쓸 때는 `https?` 화이트리스트로 프로토콜을 검증한다.
- `sanitizeContentHtml` 소비자는 `.prose-gf`(ProseHtml: NewsDetailContent, ProductDetailView)만이 아니다. `/layer`의 `PortfolioSwiper`(`.description`, prose-gf 아님)도 쓴다. 이 함수의 출력을 바꾸는(예: `<p><br></p>`→`<p></p>` 정규화) 변경은 `.prose-gf` 전용 CSS 보완이 다른 소비자에는 없어 회귀가 난다. 출력 변경 시 소비자 전수 확인.

### 16. 상세 페이지 grid 안/밖 섹션 배치
- sticky 사이드 패널이 있는 grid의 형제 섹션(grid 뒤에 오는 `ReviewSection` 등)은 패널 높이 때문에 빈 공간이 생길 수 있다. 섹션을 grid 안/밖으로 옮기는 diff는 두 컬럼 높이 차에서 빈 공간이 생기는지 본다.

### 17. 작은 UI·구현 컨벤션
- 활성 Tab/Chip: `border-gf-orange bg-gf-orange-bg text-gf-orange`(비활성은 `border-gf-border bg-gf-white text-gf-black`). 오렌지 pill은 시그니처 스타일로도 쓰이니 사용자 확인 없이 다른 기능 버튼에 소급하지 않는다.
- `/mypage` 최대 너비 `max-w-[1200px]`는 `DashboardHeader.tsx`와 `(mypage)/layout.tsx` 두 파일에 있으므로 함께 바꾼다. 여러 경로에서 진입하는 페이지의 뒤로가기는 고정 href가 아니라 `router.back()`(`BackButton.tsx`).
- 팝업의 초기 포커스는 더블 rAF 해킹 대신 base-ui `initialFocus`(`LegalDialogTrigger.tsx`). 모달은 `aria-label`/`aria-labelledby`를 갖고 ESC·포커스 트랩이 동작해야 한다.
- 요청에 없는 기존 데이터 전체에 소급되는 렌더링 변경, 작업 중 범위가 바뀐 뒤 갱신되지 않은 메모리·문서 서술은 Major로 지적한다.
- cms.api가 지원하지 않는 값을 클라이언트가 계산해 금액·상태로 보내지 않는다. 서버가 재검증하는 값은 클라이언트 계산을 신뢰 근거로 쓰지 않는다. 5xx 구분 없는 2단계 호출(생성→후속)은 단계별 실패 메시지를 분리한다.

### 18. 최상위 `"use client"` 페이지 컴포넌트가 서버 섹션을 삼킴 (Major)
- 징후: 페이지 래퍼가 IntersectionObserver/상태 하나 때문에 `"use client"`가 되면, 거기서 import한 훅 없는 섹션·정적 콘텐츠 모듈(`resumeContent` 등)까지 전부 클라이언트 번들이 된다. 주석에는 "서버 컴포넌트로 둔다"고 써 있어도 실제로는 아니다(`ReelsfactoryPage.tsx` 사례).
- 방법: 상태·옵저버는 그것을 쓰는 가장 작은 클라이언트 컴포넌트(예: `SideRail`)로 내리고, 페이지 래퍼는 서버 컴포넌트로 둔다.
- 현황(2026-11 리뷰): `ReelsfactoryPage`는 서버 컴포넌트로 정리됨(옵저버는 `SideRail`). 새 섹션은 `sections.ts`(SECTIONS)와 렌더 순서를 함께 맞춰야 하고, 데이터 파일(`resume.json`)의 문구가 섹션 이름 변경(Work→More Work 등)을 따라가는지 grep으로 확인한다.
- 재발(2026-12-24, Reels 섹션 신설): 클라이언트 `SideRail`이 import하는 `sections.ts`가 `REELS.length` 조건 때문에 `resumeContent`(전체 `resume.json`)를 import해 이력서 전체가 클라이언트 번들로 들어감. 클라이언트가 import하는 설정 모듈(`sections.ts`)은 콘텐츠 모듈을 import하지 않는다. 서버(`ReelsfactoryPage`)에서 필터링해 prop으로 내리거나 불리언만 넘긴다. BLOCKED.
- 연관: cms.api 값(`site_url` 등)을 병합해 `href`로 쓰는 매퍼(`mergeWorks`)는 `https?` 검증을 누락하기 쉽다(#15).

### 19. base-ui Dialog 닫힘 애니메이션 중 내용 변형 + RouteModal Esc 충돌 (Major)
- `ui/dialog.tsx`는 `open=false` 후에도 닫힘 애니메이션(0.2초)이 끝날 때까지 마운트를 유지한다. 그래서 `open={a || b}`처럼 "종류 플래그"가 곧 open인 구조에서 닫기 핸들러가 플래그를 모두 false로 만들면, 페이드아웃 중에 제목·설명·버튼이 다른 분기로 바뀐다(`BuyButton.tsx` 완료 팝업, 현재는 `completionOpen` 분리로 수정 완료). 종류(kind)는 유지하고 `open`만 끄는 구조로 분리한다.
- `RouteModal.tsx`는 document `keydown`으로 Esc를 직접 처리하며 다른 Dialog가 떠 있는지 보지 않는다. RouteModal 안(`BuyButton` → `PaymentModal`)에서 연 `Dialog`는 Esc 한 번에 둘 다 닫힐 수 있고, "Esc로 안 닫힘"을 의도한 팝업도 소용이 없다. Dialog를 RouteModal 하위에서 새로 쓰는 변경은 정의 파일(RouteModal)에서 가드한다.
- 호출부 반복: `showCloseButton={false} className="gap-0 p-6 ... sm:max-w-sm"`이 3곳(`PaymentPreparingDialog`, `BuyButton`, `PaymentInstructionModal`)에 있다. `sm:max-w-sm`은 기본값과 같아 중복. 4번째가 생기면 `ui`에 알림형 variant로 추출.

### 20. 사이트 테마(gf-themed) 토큰 반전 리뷰 포인트
- `body.gf-themed` + `html[data-gf-theme="dark"] .gf-themed`가 `--gf-black`/`--gf-white` 등을 뒤집는다. body가 스코프라 포털(Dialog/RouteModal)·전 페이지가 다크를 따른다. 그래서 LayerShell/Footer/RouteModal 패널에 다시 단 `gf-themed`와 "포털이라 스코프 밖" 주석은 중복·stale이다.
- 점검: `bg-gf-black`+흰 글씨(대신 `bg-black text-white`), `bg-white`+토큰 글씨, `bg-gf-black/N`·`hover:bg-gf-black/N`(#4 알파 모디파이어 미생성 가능), 옛 `gf-dark` 주석·셀렉터 잔존. `THEME_INIT_SCRIPT`와 `resolveTheme`/`parseThemeChoice`는 규칙을 함께 고쳐야 한다(2026-11 리뷰 시점 일치 확인).
- 서비스된 라우트(`/about`) 삭제 때 `next.config.mjs` redirects 누락이 재발하기 쉽다(#10).

### 21. 사용자 입력 문자열을 plain object 룩업 키로 사용 (Major)
- 징후: 판매자 입력(칩 라벨 등)으로 `Record<string, X>[userInput] ?? fallback`을 하면 `"constructor"`/`"toString"` 같은 프로토타입 키가 함수로 잡혀 렌더가 깨진다(`ProductInfoChips.tsx`의 `LABEL_ICONS[chip.label]`, 2026-11 리뷰 지적). 사용자 값 → 키 매핑은 `Map` 또는 `Object.hasOwn` 가드를 쓴다.
- 연관: 사용자 입력 라벨을 React `key`로 쓰면 중복 입력 시 key 충돌. id나 index를 섞는다. 같은 기본 문구 목록이 표시 폴백(`ProductInfoChips`)과 폼 기본값(`createDefaultInfoChips`)에 이중 정의돼 있어 드리프트 위험이 있다.

### 22. 마케팅 카피: 근거 없는 사실·가짜 희소성·참고 사이트 문구 복제 (Major)
- 징후(2026-12 `/layer` 개편): 카피 모듈 주석은 "pricingData.ts에 있는 사실만"이라 해놓고 실제로는 참고 사이트(23studio)의 항목(무료 8종, "49만 원 상당", 퍼널·카피 기획 포함, 소유권 문구)을 그대로 이식. "이번 달 마감까지 N일"을 `new Date()`로 매월 자동 갱신 + "N곳 남음"을 수동 상수로 고정 → 실제 정책 근거 없는 상시 긴박 표시(표시광고 리스크). 소유권·라이선스 문구는 `license-counsel` 대상.
- 방법: 카피 수치·약속이 pricingData/약관/실제 서비스 범위에 있는지 대조하고, 없으면 사용자 확인을 요구한다. 참고 문서(`docs/`)의 "그대로 옮기지 않는다" 규칙 위반(구문 일치)도 확인. 경쟁사 관리자 URL 등을 공개 저장소 문서에 적지 않는다.
- 같은 개편에서 `LayerFaq`가 "ui에 아코디언이 없다"는 주석으로 raw `<button>`을 정당화 → #1 재발. 필요한 원자가 없으면 `ui/`에 먼저 만든다. 섹션 교체 시 `loading.tsx` 스켈레톤·고아 컴포넌트(`ReservationAiShowcase`)도 확인(#12).

- 후속(2026-12-06): "마감까지 N일" 말풍선은 삭제됨, 선착순은 `LAYER_OPEN_SPECIAL`(total 10, remaining 8 수동값)만 남음. 견적 챗봇 선택지(`chatFlow.ts`)의 "(프로)" 표기는 `pricingData.ts` 범위(DB 기반 기능)에 쇼핑몰이 명시되지 않아 근거가 약하다. 접수 요약은 `endsWith(": ")` 빈 줄 필터에 의존하고, 브랜딩 전용도 `selectedCategories: ["homepage"]` 고정이다.

- 후속(2026-12-07): `ui/HighlightMark`(HighlightMark/HighlightedText) 도입 리뷰 APPROVED(조건부). `HighlightedText`는 구간 미발견 시 원문 폴백, 바깥 `motion.mark`가 whileInView 트리거. 잔여 Minor: `PricingSection.EmphasizedText`와 indexOf+slice 로직 중복, "선착순 10곳" 문구가 `LAYER_OPEN_SPECIAL.total`과 별개 하드코딩(드리프트 위험).

- 후속(2026-12-09): Care 15/20/30만·2년 10% 할인 개편 리뷰. 가격↔chatFlow 라벨·할인 계산(13.5/18/27)은 일치. 지적: "AI(ChatGPT)에 브랜드 등록"은 실제로 존재하지 않는 절차를 암시(작업 표현이어도 사실성 근거 필요), `LayerIncluded`에서 "무료" 알약만 빼고 섹션 제목("모든 패키지에 무료로 포함")·"49만 원 상당"(23studio 복제)은 그대로 남아 메시지 모순. 카피 변경 리뷰 때는 알약·배지 같은 부분 삭제가 섹션 제목·주석과 어긋나는지 본다.

- 후속(2026-12-10): 초과 수정 단가 팝업(`ExtraEditPriceDialog`)·`PricingPlanCard`/`PricingPlanSlider` 분리 리뷰. 카드·footnote는 "초과 시 별도 견적"인데 팝업은 고정 단가(3만/4.5만 원)라 문구 모순, "당일 긴급 수정"은 이행 약속이라 사용자 확인 필요. 새 팝업·카드를 붙일 때는 기존 문구(카드 텍스트·footnotes·`layerContent.ts` FAQ)와 모순 여부를 grep으로 확인. `ui/badge`가 없어 `rounded-full bg-gf-orange(-bg) px-2 py-0.5` 알약 span이 3곳(LayerIncluded, PricingPlanCard x2) 반복 중. Swiper(overflow hidden) 안 카드의 큰 box-shadow는 잘린다. 모바일 Swiper와 데스크톱 그리드를 `md:hidden`/`hidden md:grid`로 둘 다 렌더하므로 카드·Dialog 인스턴스가 2벌이다(동작 문제 없음).

- 후속(2026-12-15): 후기 WebP·가격표 할인 모션·오픈특가 플로팅 바(`LayerFloatingCta`/`OpenSpecialBanner`) 리뷰 APPROVED(조건부). 위반 없음(style=/asChild/any/raw button 0). 잔여 Minor: "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다" 문구가 pricingData(value+emphasis x2)·layerContent에 5회 리터럴 중복(emphasis는 value 부분 문자열이어야 해 드리프트 위험, 상수 추출 권장), chatFlow `SITE_LABEL_PRO`="홈페이지 (프로)"는 pricing 프로=쇼핑몰과 어긋남, `/layer`에 `QuoteChatModal`이 3곳(ClosingCta·FloatingCta·QuoteFloatingButton)에 독립 인스턴스, `LAYER_OPEN_SPECIAL.remaining` 수동값("N곳 남음" 근거 필요). Bash 없는 세션이라 tsc/lint 미실행.

- 후속(2026-12-16): 마퀴 터치 정지(pointerType 분기+window up/cancel 해제)·플로팅 바 스크롤 모핑(`LayerFloatingCta`)·포트폴리오 정리 리뷰 APPROVED(조건부). 판단 선례: motion `styleEffect`로 DOM에 imperative 적용하는 스크롤 연동 값은 JSX `style=`이 아니므로 허용(주석으로 사유 명시). 마감 CTA 뒤에는 `(public)/layout`의 Footer가 이어지므로 "페이지 맨 아래"가 아니다. 데스크톱(합치기)은 마감 CTA 통과 후 플로팅 바가 안 돌아오고 모바일(비합치기)은 Footer 위에 다시 뜬다. 잔여 Minor: 훅 `useOpenSpecialMergeEnabled`가 `src/hooks/`가 아닌 컴포넌트 파일에 있음, `LAYER_OPEN_SPECIAL_ID`와 `LAYER_TESTIMONIALS_ID` 정의 위치 불일치, `LAYER_OPEN_SPECIAL.remaining` 8→6 변경은 사용자 확인 필요(#22), `.description` 전역 클래스명이 일반적.

- 후속(2026-12-16): MODA 저장소 분리 diff 리뷰 BLOCKED. 저장소를 쪼갤 때 (a) 리다이렉트로 외부 호스트로 보낸 경로(`/login`)를 남은 코드(`oauth.ts` redirectToLogin, axios 401, `signOut` 기본값)가 여전히 자기 앱 경로로 가정, (b) 호출부가 사라진 인증 스택(`AuthProvider`/`AuthModal`/`api/auth/*`)이 루트 레이아웃에 상주하며 매 페이지 `/api/auth/me`·`refresh` 호출, (c) 루트 `ROADMAP.md`가 삭제된 `docs/PRD.md`·`docs/ROADMAP.md`를 링크하고 공개 저장소에 수수료율(70/30)을 담음, (d) `CLAUDE.md`·`rules/code-conventions.md`·`cookies.ts` 주석이 삭제된 middleware/`openAuthModal`/쿠폰 흐름을 서술. 분리 리뷰 때는 "리다이렉트 대상이 된 경로를 참조하는 잔존 코드"와 루트 문서 링크를 먼저 grep한다.

### 23. 캔버스 장식 효과(SnowEffect) 리뷰 포인트 (2026-12-17 APPROVED 조건부)
- 순수 시각 효과라 쿠키 동의 게이팅 대상 아님(추적 SDK 아님). `data-snow-surface/-shape/-glyphs` 표식은 공용 마케팅 컴포넌트(OpenSpecialBanner·LayerFloatingCta·LayerClosingCta·HeroRollingWord)에 흩어져 있어 표식 이름이 바뀌면 조용히 눈이 안 쌓인다.
- 확인 완료: rAF·리스너(resize·visibility·matchMedia 2종·fonts loadingdone) 전부 cleanup, `disposed` 가드, reduced-motion 즉시 정지, aria-hidden+pointer-events-none, style= 0건.
- 잔여 Minor: 매 프레임 `readEffectiveAlpha`가 조상 체인 getComputedStyle를 표면마다 호출, 900줄 단일 파일(순수 함수는 lib로 분리 가능), paintGlyphCaps/paintSnowCap 그라디언트·그림자 중복, `SHOW_CONSULT_CARD=false`로 QuoteFloatingButton이 도달 불가 코드, 시즌 효과가 만료·토글 없이 상시 노출, 모바일 주소창 resize마다 캔버스 재할당, `border-[1.5px]` 리터럴과 `OPEN_SPECIAL_BORDER_WIDTH` 이중 정의.

- 후속(2026-12-21): 히어로 알약(`HeroRollingWord`)·"솔루션 보기" 버튼에 `backdrop-blur-md` 추가 리뷰 APPROVED(조건부). SnowEffect는 지오메트리·elementFromPoint·getComputedStyle(opacity/radius)만 읽고 캔버스가 위에 따로 그려져 backdrop-filter와 무관. 주의: `HeroIntroLayer`의 content div가 스크롤 페이드(styleEffect opacity 1→0, 구간 0.05~0.5) 중 opacity<1이 되면 Backdrop Root가 돼 자식의 backdrop-blur가 뒤 쇼케이스를 못 보고 사라진다(스크롤 시작 직후 블러가 툭 꺼짐, 스펙 기반 추정·미실측). 히어로 위 요소에 backdrop-filter를 달 때는 조상 opacity 페이드를 확인한다.

## B. 아키텍처 메모

### BFF 데이터 흐름
- cms.api는 `src/app/api/*/route.ts`에서만 `cmsApiFetch()`로 호출. Server Component는 `serverFetch()`(자기 `/api/*` 호출), 브라우저는 `axiosInstance`. 둘은 `CMS_API_KEY` 보안 경계 때문에 합치지 않는다.
- `serverFetch`는 axios 기반이라 Next fetch 캐시와 Request Memoization을 타지 않으므로 `cache(serverFetchImpl)`로 요청 내 dedupe를 복원했다(`src/lib/serverFetch.ts`). 같은 인자(문자열)면 `getMe()`, `generateMetadata`+페이지의 중복 호출이 한 번만 나간다. 옵션 객체는 참조 동일성으로 키가 잡히므로 POST를 새 리터럴로 호출하면 항상 miss(안전). 옵션 객체를 변수로 재사용하는 POST가 생기면 의도치 않은 dedup을 점검한다. 새 getter는 서로 다른 엔드포인트를 몇 번 부르는지 본다.
- `cmsApiFetch`는 항상 `CmsApiError`로 감싸 던지고 인증 헤더가 에러 로그로 새지 않는다. 호출자 `headers`가 인증 헤더를 덮어쓰지 않는 병합 순서를 유지한다. 로그에 키·Authorization·body를 남기지 않는다.
- 새 Route Handler 확인: `getAccessToken()`→401, 수동 검증→400, `cmsApiFetch`, `catch`에서 `CmsApiError` 상태 전달, 동적 handler는 `force-dynamic`.
- cms.api 필드(nullable 포함)는 DB가 NOT NULL일 수 있다. `null` 대신 `[]`/`0`/`false`. DB·cms.api 변경은 cms.api 저장소 소관이며 이 앱은 Supabase를 호출하지 않는다(`next.config.mjs`의 `images.remotePatterns`에 `**.supabase.co`는 이미지 호스팅용으로 남아 있다).

### 쿠키·middleware
- 쿠키 상수는 `lib/cmsApi/cookies.ts`(Edge에서도 import하므로 `next/headers` 금지), 서버 헬퍼는 `session.ts`. 보호 경로는 `/mypage`뿐.
- middleware matcher는 `/api`를 제외한다(`serverFetch` self-call마다 refresh가 중복·경합하는 것을 막기 위해). middleware가 갱신한 쿠키는 다음 요청부터 반영되며 같은 렌더 중에는 이전 토큰을 쓴다(만료 마진 300초라 정상). 이를 회귀로 오인하지 않는다. 추가 refresh는 `/api/auth/refresh`(AuthProvider).
- `/login`, `/register`는 `openAuthModal()`을 연 뒤 `/`로 replace. 인증 상태에서 자동 리다이렉트하는 서술을 문서에 쓰지 않는다. 카카오 scope는 `account_email`만.

### 모달 병렬 라우트
- `(public)/@modal`의 `(.)detail/[slug]`, `(.)blog/[slug]`는 `RouteModal`이 가로채고 전체 페이지도 별도 존재(SEO·직접 진입). `RouteModal`은 exit 애니메이션이 끝난 뒤 `onExitComplete`에서 `router.back()`. 브라우저 뒤로가기로 닫으면 슬롯이 즉시 언마운트돼 fade-out이 없는 것은 프레임워크 한계. 슬롯용 `default.tsx`는 필수. 활성 탭 판정용 값과 링크 이동용 값을 같은 prop으로 쓰면 활성 상태가 어긋난다(href/linkHref 분리). 모달과 전체 페이지가 같은 렌더 컴포넌트(`NewsDetailContent` 등)를 공유한다.

### 검증 환경
- Bash가 없는 세션이면 tsc/lint/build를 못 돌렸다는 사실을 보고에 명시한다(`no_bash_tool_constraint.md`). 의존성 락파일이 재생성돼 `@types/react`가 두 벌 설치되면 `ReactNode` 타입 에러가 난다(`yarn install --frozen-lockfile`).
