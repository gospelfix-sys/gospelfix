---
name: feedback-work-on-main-directly
description: 1인 프로젝트라 브랜치·PR·worktree 없이 main에서 직접 커밋/푸시한다 (2026-10-24 사용자 지시)
metadata:
  type: feedback
---

작업마다 새 브랜치를 만들거나 PR을 열지 말고, `main`에서 직접 커밋하고 `origin/main`으로 푸시한다. PR 생성은 사용자가 명시적으로 요청할 때만 한다.

**Why:** 사용자가 혼자 진행하는 프로젝트라 브랜치 분리와 PR 머지 절차가 오버헤드다 (2026-10-24: "나 혼자하는 프로젝트라서 main에서만 작업을 하고 싶어"). Claude Code 기본 지침의 "default branch면 먼저 브랜치 생성"보다 이 지시가 우선한다. 이 지시에 맞춰 브랜치 격리용 `worktree-runner` 에이전트와 `git-commit-pusher`의 main 직접 커밋 금지 규칙을 삭제했다(커밋 685405e, 70dc9f8).

**How to apply:** 커밋/푸시 요청이 오면 현재 브랜치가 main이 아니어도 main으로 옮겨 작업한다. 다만 커밋 전 `code-reviewer` APPROVED 게이트(CLAUDE.md)는 유지한다. 별건 변경은 목적별로 나눠 커밋한다.

**리뷰 후 즉시 진행 (2026-12-16):** 커밋/푸시를 요청받으면 `code-reviewer`가 APPROVED를 내린 즉시 추가 확인 없이 커밋·푸시하고 `git log`로 검증한다 (사용자: "리뷰 끝나면 바로 커밋 푸시해줘"). BLOCKED면 멈추고 보고한다. 커밋 직전에 `git diff --stat`으로 범위만 확인한다.
