---
name: project-resources-route-merge-and-identity-2026-10-28
description: 2026-10-28 기준점 — /creator·/free-resources가 /resources로 통합됐고, 서비스 최신 정체성은 "가스펄픽스 | 브랜딩 디자인 소재 마켓"(옛 AI 홈페이지·AI 챗봇·모다 서술은 낡음). 이 날짜 이전 메모리의 경로·카피 서술은 먼저 이 항목과 대조할 것.
metadata:
  type: project
---

## 라우트 통합 (c834af6)

- `/creator`, `/free-resources` 삭제 → `/resources` 하나로 통합. 둘 다 "준비 중" 플레이스홀더였다.
- `next.config.mjs`에 두 경로 모두 `/resources`로 가는 **영구(308) 리다이렉트** 추가.
- `layerNav.ts`는 `RESOURCES` 항목 1개로 줄었고 라벨은 영문(`BLOG`, `ABOUT`)로 통일됨.
  `LayerSidebar.tsx`, `TopBar.tsx`, `Footer.tsx`는 경로를 따로 하드코딩하므로 LayerShell 경로를
  바꿀 때 함께 고친다.

## 서비스 최신 정체성 (코드 기준)

- 홈 메타·히어로: **"가스펄픽스 | 브랜딩 디자인 소재 마켓"**, "Buy your brand".
  로고·목업·웹사이트·대시보드·이커머스 템플릿·광고 소재(PSD·AI)가 판매 대상.
- 카테고리는 대분류 3종(웹사이트 / UX·UI / 브랜딩). [[project-category-taxonomy-overhaul-2026-08-27]]
- `/introduce` 카피는 이 기준으로 갱신됨(55c04ec).
- [[project-business-model-vertical-ai-pivot]]의 "업종별 AI 홈페이지, AI 챗봇, 유지보수 MRR" 서술은
  **8월 피벗 기준이라 낡았다.** 카피를 쓸 때는 그 메모리가 아니라 홈 히어로/메타를 기준으로 삼는다.

**Why:** 소개 페이지가 옛 정체성(모다·AI 홈페이지)으로 남아 홈과 어긋나 있었고, 메모리를 믿고 쓰면 같은
어긋남이 재발한다. CLAUDE.md도 "실제 코드가 기준"이라고 안내한다.

**How to apply:** 마케팅 카피·메타를 쓰거나 고치기 전에 `HomeHero.tsx`와 홈 `page.tsx`의 `HOME_TITLE`
을 먼저 읽는다. 옛 경로(`/creator`, `/free-resources`)가 적힌 메모리는 이 날짜 이전 기록으로 본다.
