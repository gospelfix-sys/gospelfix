---
name: check-conventions-workflow-gotchas
description: .claude/workflows/check-conventions.js 사용·수정 시 함정 — 이름 실행은 세션 시작 때 읽은 옛 버전, 위반 판정은 자유 텍스트 대신 스키마, 큰 폴더는 비용이 큼
metadata:
  type: project
---

`.claude/workflows/check-conventions.js`(컨벤션 점검 워크플로, 2027-01-02 기준 `5ebc419`에서 스키마 방식으로 확정)를 쓰거나 고칠 때 알아야 할 것.

- **이름으로 실행(`/check-conventions`)하면 세션 시작 때 읽어 둔 옛 버전이 돈다.** 스크립트를 고친 직후에는 `Workflow({scriptPath: ".claude/workflows/check-conventions.js", args: "src/components/xxx"})`로 경로를 직접 지정해야 수정본이 실행된다. 새 세션이나 `/reload-skills` 뒤에는 이름 실행도 반영될 것으로 보이나 아직 확인하지 않았다.
- **에이전트 응답을 자유 텍스트로 받아 "위반 없음" 문자열을 비교하면 오탐이 난다.** 에이전트가 설명 뒤에 "위반 없음"을 붙여 답해서 실제로 `Footer.tsx`가 위반으로 잡혔다. `schema: {violations: string[]}`로 받고 빈 배열이면 통과로 본다.
- 실패·건너뛴 에이전트는 report가 null이라 `failedCount`/`failed`로 따로 센다(위반 없음과 섞지 않기).
- 스크립트 반환값이 아니라 Workflow 런타임이 붙이는 완료 요약의 `agents_empty_result`는 위반 0건으로 빈 배열을 돌려준 에이전트도 센다. 실패가 아니다.
- 파일당 에이전트 1개라 비용이 크다(reelsfactory 27개 파일 ≈ 207만 토큰). 폴더를 좁혀 쓴다.
- 점검 대상은 `.tsx`만이고, "위반 없음"은 grep으로 한 번 교차 확인해 두면 안전하다.

**Why:** 첫 실행에서 오탐과 옛 버전 실행 두 가지를 모두 겪었고, 결과를 믿고 넘어가면 "수정이 반영된 줄 알았는데 안 됨"이 반복된다.
**How to apply:** 워크플로 스크립트를 수정하면 `scriptPath`로 작은 폴더(`src/components/layout`)에 시험 실행해 결과 필드(`failedCount` 등)를 확인하고 커밋한다. 커밋 전 `code-reviewer` APPROVED는 기존 규칙 그대로.
