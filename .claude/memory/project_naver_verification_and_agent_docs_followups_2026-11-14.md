---
name: project-naver-verification-and-agent-docs-followups-2026-11-14
description: 네이버 서치어드바이저 소유확인 meta의 환경변수명·Vercel 등록 대기 상태와, 기획용 에이전트 3종 추가 후 합의하고 미룬 후속 과제(M3·Minor)
metadata:
  type: project
---

## 1. 네이버 서치어드바이저 소유확인 (2026-11-14, 코드 반영 완료)

**2026-11-23 갱신: 소유확인 완료.** 서치어드바이저에 `https://가스펄픽스.com`이 등록돼 있고 요약·리포트·요청 메뉴가 열려 있다(제출 내역은 [[project_naver_searchadvisor_seo_fixes_2026-11-19]]). 따라서 아래 "Vercel 등록·재배포 대기"는 낡은 서술이다. 남은 것은 `.env.example`에 변수 한 줄 추가 여부(읽기 권한 거부라 미확인)뿐이다.

(아래는 2026-11-14 당시 기록)

- `src/app/layout.tsx`의 `metadata.other["naver-site-verification"]`에 `NEXT_PUBLIC_NAVER_SITE_VERIFICATION` 값을 넣는다(커밋 0587fcb). 값이 비어 있으면 태그 자체를 출력하지 않는다.
- 사용자가 로컬 `.env`에 값을 넣겠다고 했고, **Vercel Environment Variables 등록(Production 체크)과 재배포는 아직 안 한 상태**로 안내만 했다. `NEXT_PUBLIC_*`는 빌드 시점에 박히므로 등록만 하고 재배포하지 않으면 반영되지 않는다.
- `.env.example`에 `NEXT_PUBLIC_NAVER_SITE_VERIFICATION=` 한 줄 추가가 필요하다. 이 세션은 `.env.example` 읽기·수정 권한이 막혀 있어 사용자에게 직접 추가해 달라고 했다(반영 여부 미확인).

**Why:** 네이버는 실제 도메인을 크롤링해 소유확인을 하므로 프로덕션 빌드에 태그가 있어야 한다. 값만 저장하고 재배포를 빠뜨리기 쉽다.
**How to apply:** 사용자가 네이버 웹마스터/소유확인/SEO를 다시 언급하면 Vercel 등록·재배포·`curl -s <사이트URL> | grep naver-site` 확인 여부부터 묻는다. 환경변수 일반 규칙은 [[project-vercel-env-split-todo-2026-11-04]]와 함께 본다.

## 2. 기획용 에이전트 3종 추가 후 남은 과제 (커밋 7f3a154)

**2026-11-15 처리 완료·푸시됨(커밋 2d9ec0d)**: M3 프로젝트 컨텍스트 추가, 3종 description의 "Use proactively" 제거, 메모리 가이드를 `.claude/rules/agent-memory-guide.md`로 이동·프론트매터 형식 갱신, prd-validator tools에서 Edit/Write/NotebookEdit 제거, CLAUDE.md 문장 갱신. 아래 목록은 당시 기록이다.

`development-planner`, `prd-generator`, `prd-validator`와 `.claude/agents/docs/`를 한 커밋으로 올렸다. code-reviewer가 1차 BLOCKED(prd-validator의 모노레포·Supabase 서술, CLAUDE.md의 "에이전트 4개" 문장)를 냈고 둘을 고친 뒤 APPROVED를 받았다. 아래는 사용자와 합의해 **이번에 일부러 미룬 것**이다.

- **M3**: `development-planner.md`가 "DB·ORM 구축", "Playwright MCP 테스트 필수", "CI/CD"를 전제한다. 이 앱은 DB가 없고 BFF 구조이며 검증은 `tsc`·`lint`·`build`다. 로드맵을 만들게 하기 전에 프로젝트 컨텍스트 섹션을 추가해야 한다.
- 세 에이전트 description의 "Use proactively"는 자동 호출 오작동 소지가 있어 제거를 권장받았다.
- `docs/_shared-memory-guide.md`는 프론트매터가 없고 `.claude/agents/` 하위라 에이전트로 로드될 수 있다. `.claude/rules/`로 옮기면 prd-generator·prd-validator 끝의 참조 경로 두 곳도 고쳐야 한다. 가이드의 메모리 프론트매터(`type:` 최상위)도 현행(`metadata: type:`)과 다르다.
- CLAUDE.md "기타 주의"의 에이전트 목록 문장은 "기획용 3개(…, 공통 가이드는 `agents/docs/`)"로 읽혀 항목 수가 헷갈린다. 다듬을 여지가 있다.
- prd-validator·development-planner의 `tools`에 Edit/Write가 있다(검증용은 읽기 전용이면 충분).

**Why:** 이 에이전트들은 일반 신규 프로젝트용 템플릿이라, 그대로 쓰면 존재하지 않는 DB 작업이나 Playwright 의무가 로드맵에 들어간다.
**How to apply:** 사용자가 ROADMAP·PRD·기획 에이전트를 쓰려 하면 먼저 M3를 처리할지 묻는다. `.claude/agent-memory/`는 `.gitignore`에 없으므로 이 에이전트들이 메모리를 쓰기 시작하면 `git status`에 올라온다. 내용 확인 후 커밋한다([[feedback-work-on-main-directly]]).
