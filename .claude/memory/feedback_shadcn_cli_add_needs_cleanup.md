---
name: feedback-shadcn-cli-add-needs-cleanup
description: `npx shadcn add`로 받은 base-nova 컴포넌트는 이 저장소에 그대로 쓰면 안 된다 — cn import 오류로 package.json에 가짜 의존성 추가, 인라인 style·Tailwind v4 문법·Radix 속성 혼입
metadata:
  type: feedback
---

2026-12-04 `npx shadcn add toggle-group`을 돌렸더니 (1) `import { cn } from "cn"`으로 npm 패키지 `cn`이 `package.json`·`yarn.lock`에 추가됐고, (2) 인라인 `style=`, `gap-[--spacing(var(--gap))]` 같은 Tailwind v4 문법, Radix식 `data-[state=on]`이 들어 있었다. 모두 이 저장소 규칙(Tailwind 3.4, 인라인 style 금지, base-ui는 `data-pressed`) 위반이라 고쳤다(커밋 ad6287f).

**Why:** CLAUDE.md는 락파일이 바뀌면 되돌리라고 하고(`@types/react` 이중 설치 방지), 인라인 style과 v4 문법을 금지한다. CLI 산출물을 검토 없이 커밋하면 규칙 위반과 엉뚱한 의존성이 섞인다.
**How to apply:** shadcn CLI로 컴포넌트를 추가한 직후 `git status`·`git diff package.json yarn.lock`부터 보고, 변경되면 `git checkout package.json yarn.lock` 후 `yarn install --frozen-lockfile`. 생성 파일의 `cn` import를 `@/lib/utils`로, 인라인 style·v4 문법·Radix 속성을 제거하고 새 파일에만 `prettier --write`. base-ui 눌림 상태는 `data-[pressed]`. 토글 그룹은 단일 선택이면 `onValueChange`의 빈 배열을 무시해 항상 하나가 켜지게 한다(가격표 `PricingSection.tsx` 사례).
