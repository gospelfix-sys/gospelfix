---
name: feedback-playwright-mcp-dir-is-tracked
description: .playwright-mcp/ 에는 git에 추적되는 로그가 있어 rm -rf 금지 — 내가 만든 새 로그 파일만 개별 삭제
metadata:
  type: feedback
---

브라우저 검증(Playwright MCP) 뒤 정리할 때 `.playwright-mcp/` 디렉토리를 통째로 `rm -rf` 하지 않는다. 저장소에 `.playwright-mcp/console-2026-10-23T14-46-14-190Z.log`가 추적(tracked)되어 있어서, 2026-10-26에 통째로 지웠다가 `git checkout`으로 복구했다.

**Why:** 검증 중 생기는 `console-*.log`는 untracked라 지워도 되지만 같은 폴더의 과거 로그는 추적 대상이다. 삭제는 `git status`에 ` D`로 남아 커밋에 섞일 뻔했다.

**How to apply:** 정리는 내가 만든 파일만 이름을 지정해 지우고(`rm -f .playwright-mcp/<방금 생긴 파일>`), 끝나면 `git status --short`로 기존 변경(`.gitignore`, `.shrimp_data/WebGUI.md` 등) 외 삭제가 없는지 확인. 임시 스크립트·모킹 서버는 scratchpad에 둔다.
