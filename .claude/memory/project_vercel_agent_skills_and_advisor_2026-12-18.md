---
name: project-vercel-agent-skills-and-advisor
description: vercel-labs/agent-skills 9개를 .claude/skills에 설치하고 읽기 전용 vercel-advisor 에이전트를 추가함(2026-12-18, 78fde6f·8d764f2). 안 쓰는 스킬 2개 정리 여부 미결
metadata:
  type: project
---

2026-12-18에 `vercel-labs/agent-skills`를 프로젝트 범위(`.claude/skills/`)로 전체 설치하고 `skills-lock.json`과 함께 커밋·푸시했다(78fde6f). 이어서 자문 에이전트 `.claude/agents/vercel-advisor.md`를 추가하고 CLAUDE.md 에이전트 목록에 "자문용 1개"로 등록했다(8d764f2). code-reviewer는 조건부 APPROVED(Critical·Major 없음).

- `vercel-advisor`는 읽기 전용 점검·권고 전담. 스킬 라우팅: react-best-practices(성능), web-design-guidelines(UI 접근성), composition-patterns(구조), vercel-optimize(비용·캐싱), writing-guidelines(문체). 수정은 `component-writer`·`motion-designer`가 한다.
- 에이전트가 의도적으로 쓰지 않는 스킬: `deploy-to-vercel`·`vercel-cli-with-tokens`(배포·토큰은 메인 세션이 사용자 확인 후), `vercel-react-native-skills`(해당 없음), `vercel-react-view-transitions`(모션은 `motion/react`로 통일 규칙과 충돌).

**Why:** Vercel 배포 앱이라 성능·비용 점검 기준을 스킬로 표준화하려는 요청이었다. 스킬 권고와 프로젝트 규칙(asChild·인라인 style 금지, BFF, `images.unoptimized`, `serverFetch`가 Next fetch 캐시를 안 탐)이 어긋나면 프로젝트 규칙이 우선이다.

**How to apply:** 성능·접근성·Vercel 비용 점검 요청은 `vercel-advisor`로 보낸다. 미결: (1) `vercel-react-native-skills`·`vercel-react-view-transitions`는 커밋돼 스킬 목록에 계속 노출됨 — 지울지 사용자 결정 대기, (2) `vercel-advisor`의 "읽기 전용"은 Bash가 있어 프롬프트로만 보장됨(CLAUDE.md 문구를 "프롬프트로 제한"으로 고칠지 미정), (3) `vercel-cli-with-tokens` 스킬은 `.env`를 grep하라고 안내하므로 쓸 때 `CMS_API_KEY` 값이 출력되지 않게 변수명만 확인한다. 관련: [[project-vercel-image-optimization-402]]
