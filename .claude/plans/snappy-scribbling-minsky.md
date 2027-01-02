# 프로젝트 전체 리팩토링 + 문서·미사용 파일 정리

## Context

홈 개편(다크·상단 네비), 문의하기(quote) 전체 삭제, `/growth→/layer` 리네임, 정체성 재정의(브랜딩 디자인 소재 마켓),
Skeleton UI 전환 등 큰 변경이 연달아 있었다. 그 결과 (1) 아무도 import하지 않는 파일·export·에셋·패키지,
(2) 폐기된 모노레포/Supabase 전제의 에이전트·문서, (3) 삭제된 기능을 다룬 리뷰 로그가 쌓였다.
사용자 요청: "코드 리팩토링 + md 불필요한 것 삭제·요약 + 안 쓰는 파일 삭제".
사용자 결정(AskUserQuestion): 리팩토링 = **안전 정리 + 대형 파일 분리**, 낡은 에이전트 9개 = **삭제**,
리뷰 로그 = **요약 통합**, 패키지 = **제거하되 락파일 검증**.

원칙: 동작을 바꾸지 않는다. 단계마다 `tsc` → (필요 시) `lint`/`build`로 검증하고, 목적별로 커밋을 나눈다.
`.claude/memory/`, `.claude/plans/`, `.shrimp_data/`는 (당시) gitignore라 복구 불가 → **이번 정리 대상에서 제외**.

## 조사로 확인된 대상

**미사용 소스(import 0건, 확실)**: `components/layout/LeftSidebar.tsx`, `components/main/ScrollBadge.tsx`,
`components/ui/form.tsx`, `lib/axios/endpoints.ts`, `types/api.types.ts`.
**죽은 export(확실)**: `uiAtom`의 `sidebarOpenAtom`·`toastAtom`, `product.types.ts`의 `PRODUCT_CATEGORY_LABELS`·
`SUB_CATEGORY_LABELS`·`getSubCategoryLabel`, `routeModalBackdrop.ts`의 `ROUTE_MODAL_PANEL_CLASS`
(타입 export 약 20개는 "의심" → 제거 전 같은 파일 내 사용 여부 확인).
**중복 유틸**: `unwrapDetail`, `getErrorMessage`, `formatDate`가 각 2곳에 정의(본문 비교 후 `src/lib`로 통합).
**과대 파일**: `layer/UploadWorkEditor.tsx` 1579줄, `layer/RichTextEditor.tsx` 463줄.
**에셋·패키지**: `public/ad/cta-model-v1.png`(2.1MB), `public/logo_bk.webp` 미사용; `jspdf`, `html2canvas` 미사용.
**문서**: 낡은 에이전트 9개, 폐기 문서 `docs/cms-api-video-upload-handoff.md`, 모노레포 시절 `public/llms.txt`,
삭제된 기능 기준 리뷰 로그 약 40개 + `recurring_issues.md`(828줄).

## 실행 단계 (커밋 단위)

### 1. 미사용 코드·에셋 삭제 — `chore:`
- `git rm`: 위 미사용 소스 4개(`LeftSidebar`, `ScrollBadge`, `endpoints.ts`, `api.types.ts`), `public/ad/cta-model-v1.png`, `public/logo_bk.webp`.
- `ui/form.tsx`는 **삭제하지 않는다**(사용자 선택: 패키지 `react-hook-form`/`zod`/`@hookform/resolvers`와 함께 유지). CLAUDE.md의 "form.tsx는 수작업 구현" 문구도 그대로.
- 삭제 직전 각 파일을 `grep -rn`으로 재확인(동적 참조 방지). `rm -rf .next/types` 후 `npx tsc --noEmit`.
- 보존: `public/portfolio/*.jpg`(CMS 데이터가 로컬 경로를 가리킬 수 있어 확인 불가), Pretendard 등 폰트(참조됨).

### 2. 죽은 export 정리·중복 유틸 통합 — `refactor:`
- 값 export 6개 제거. 타입 export는 `grep`으로 파일 내부 사용 여부를 보고, 외부 사용이 없고 내부에서도 안 쓰면 제거(내부에서 쓰면 `export` 키워드만 제거).
- `unwrapDetail`/`getErrorMessage`/`formatDate`: 먼저 `grep -rn "function <이름>" src`로 위치·본문 비교 → 동일하면 `src/lib/` 공용 유틸 하나로 추출하고 호출부 교체(공용 정의를 고치는 원칙, `shared-component-changes.md`). 본문이 다르면 통합하지 않고 보고.
- API route 핸들러 21+19개 공통 래퍼는 **이번 범위 밖**(동작 변경 위험·BFF 관례 유지).

### 3. 대형 파일 분리 — `refactor:` (회귀 위험 가장 큼, 별도 커밋)
- `component-writer` 에이전트에 위임(구조·스타일만, 모션 없음). `UploadWorkEditor.tsx`(1579줄)를 폼 섹션·미디어 업로드·유효성/제출 로직 단위의 하위 컴포넌트 + 훅으로 분리(`components/layer/upload/` 하위, 도메인 훅은 `src/hooks/`). `RichTextEditor.tsx`(463줄)는 툴바와 에디터 본체 분리.
- 외부 인터페이스(props, export 이름, import 경로의 진입점)는 유지. `LayerSidebar` 직접 사용 등 기존 동작 보존.
- 검증: tsc/lint/build + Playwright(목 서버)로 `/upload` 에디터 렌더·입력·미디어 UI 확인.

### 4. 패키지 제거 — `chore:`
- 기존 락파일을 지키기 위해 `yarn remove jspdf html2canvas` 실행 **전에** `cp yarn.lock <scratchpad>`로 백업.
- 제거 후 `git diff --stat yarn.lock`(변경이 jspdf/html2canvas 트리에 한정되는지), `yarn why @types/react`(한 벌), `npx tsc --noEmit`, `yarn build`.
- `@types/react`가 두 벌이 되거나 diff가 과하면 `git checkout yarn.lock package.json`으로 되돌리고 보고(패키지는 남김).
- `zod`·`@hookform/resolvers`·`shadcn`·`@tiptap/pm`은 건드리지 않는다.

### 5. 문서 정리 — `docs:`
- **에이전트 삭제**(git rm): `.claude/agents/{feedback-supabase-select,infra-architect,rbac-architect,development-planner,nextjs-style-auditor,router,llmstxt-writer}.md`, `.claude/agents/docs/{prd-generator,prd-validator}.md`(+`docs/_shared-memory-guide.md`는 남는 에이전트가 참조하는지 보고 판단), 해당 에이전트의 `.claude/agent-memory/<이름>/`.
  - 유지: `code-reviewer`, `component-writer`, `motion-designer`, `git-commit-pusher`.
  - `component-writer.md`의 모노레포 표현(`main/`, `admin/`, supabase) 8건을 이 저장소 기준으로 수정(Edit로 hunk만).
  - 삭제 전 CLAUDE.md·rules·skills에서 삭제 대상 이름을 가리키는 링크를 grep(감사 결과 직접 링크 없음, 재확인). CLAUDE.md "`.claude/agents/*`의 일부 문서는 과거 모노레포…" 주의 문구는 삭제 후 불필요하면 제거.
  - `skills/git-commit`은 `skills/commit`과 중복 → 한쪽만 남길지 diff 후 판단(우선 보고, 사용자 확인 없이 삭제하지 않음).
- **리뷰 로그 요약 통합**: `.claude/agent-memory/code-reviewer/`의 개별 `*_feature/_review.md`(약 40개)와 `recurring_issues.md`(828줄)를 읽고, 살아 있는 패턴(raw button 재발, `style=` 금지, 공용 컴포넌트 단일 소스, tailwind-merge 충돌 등)만 추려 `recurring_issues.md` 하나(약 150줄)로 재작성. 삭제된 기능(`/growth`·`/mall`·quote·download·Supabase `select('*')`)만 다룬 로그는 버린다. `MEMORY.md` 인덱스를 새 구성에 맞게 갱신. `component-writer`/`motion-designer` 메모리는 유지.
- **llms.txt**: `public/llms.txt`(공개 서빙)를 현재 라우트(`/`, `/blog`, `/layer`, `/introduce`, `/creator`, `/free-resources`, `/detail/[slug]`)·스택(cms.api BFF, Supabase 직접 호출 없음)·정체성(브랜딩 디자인 소재 마켓)으로 교체. 루트 `llms.txt`의 `/mall`·Supabase·Toss 잔재도 같은 기준으로 맞추고 두 파일의 역할을 정리(내용 일치).
- `docs/cms-api-video-upload-handoff.md`(스스로 [폐기됨]) 삭제.
- `docs/ROADMAP.md`의 "견적" 모순 줄, `docs/PRD.md`의 "장바구니 미구현" 상태 줄 수정. `ROADMAP.md` 상단의 로컬 절대경로(Downloads 폴더 경로)와 (당시) gitignore 대상인 `.claude/memory` 링크 제거(사용자 확정 내용·AI 빌더 계획은 보존, 삭제 금지). README의 quote/Supabase 언급 3건 점검.
- `.env.example`에 `KAKAO_CLIENT_ID`, `KAKAO_REDIRECT_URI`, `NEXT_PUBLIC_SITE_URL` 추가(값은 빈 문자열/예시, 시크릿 없음).

## 제외·보존

`.claude/memory/*`(당시 gitignore라 복구 불가), `.claude/plans/*`, `.shrimp_data/`, `ROADMAP.md`·`docs/ROADMAP.md`의 사업 계획 본문, `public/portfolio/*.jpg`, 폰트, `ui/form.tsx`와 폼 관련 패키지, API route 래퍼 통합(범위 밖).
커밋·푸시는 사용자가 요청할 때만 한다. 각 커밋 전 `code-reviewer` APPROVED 필요(CLAUDE.md).

## 검증

1. 각 단계 후 `pwd` 확인 → `rm -rf .next/types && npx tsc --noEmit`.
2. 단계 1·2·3·4 끝에 `yarn lint`, 최종 `yarn build`.
3. 단계 3: `CMS_API_BASE_URL=http://localhost:3999 CMS_API_KEY=dummy npx next dev -p 3100`(목 서버는 scratchpad의 `mock-cms.mjs`)로 `/upload` 렌더·입력 확인, 종료 시 `lsof -i :3100` PID로 kill(`pkill` 금지).
4. 단계 4: `git diff --stat yarn.lock`, `yarn why @types/react`.
5. 단계 5: 삭제한 md를 가리키는 링크가 남았는지 `grep -rn`(CLAUDE.md, `.claude/rules`, `.claude/skills`, README).
6. 최종 `git status`로 의도한 삭제/수정만 있는지, `.playwright-mcp/`·`.claude/memory/`가 스테이징되지 않았는지 확인.
