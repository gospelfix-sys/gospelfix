---
name: project-followups-after-resources-merge-2026-10-28
description: 2026-10-28 작업 후 남긴 후속 과제 3건 — "모다" 표기 잔존 페이지, BlogSignupTrigger 이름 불일치, /creator 영구 리다이렉트 확정 여부. 해당 영역을 건드릴 때 먼저 확인.
metadata:
  type: project
---

1. **"모다(MODA)" 표기 잔존** — `about/page.tsx`, `layer/page.tsx`(크로스링크),
   `detail/[slug]/page.tsx`(`| 모다` 메타)에 남아 있다. 브랜드 한글 표기("가스펄픽스") 전환
   진행 중이므로 [[project-gospelfix-korean-brand-display]]와 함께 grep으로 최신 목록을 확인한다.
2. **`BlogSignupTrigger` 이름 불일치** — b90a833에서 로그인 팝업(`openAuthModal("login", next)`)으로
   바뀌었지만 컴포넌트명·props·sessionStorage 키(`gf_blog_signup_prompt_shown`)는 "signup" 그대로.
   키를 바꾸면 이미 본 사용자에게 팝업이 다시 뜨므로 **키는 유지**하고 컴포넌트명만 바꾸는 방안
   (`NewsDetailContent.tsx` import 동반 수정)을 쓴다.
3. **`/creator` 영구(308) 리다이렉트** — 크리에이터 페이지를 되살릴 계획이면 브라우저 캐시 때문에
   `permanent: false`가 안전하다. 완전 통합이 확정이면 현 상태 유지. 사용자 확정 대기.

**Why:** 이번 세션에서 범위 밖이라 의도적으로 남겼거나 사용자 판단이 필요한 항목이다.

**How to apply:** 위 파일들을 수정하거나 브랜드 표기 정리를 요청받으면 이 목록부터 확인하고,
처리한 항목은 이 파일에서 지운다. 관련: [[project-resources-route-merge-and-identity-2026-10-28]]
