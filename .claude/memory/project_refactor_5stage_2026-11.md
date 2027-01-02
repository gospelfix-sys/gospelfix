---
name: project-refactor-5stage-2026-11
description: 2026-11-05~06 "프로젝트 전체 리팩토링" 5단계 계획의 진행 상황(1~4 푸시 완료, 5 대기)과 범위 제외 항목·결정 사항
metadata:
  type: project
---

컴포넌트 규칙(`.claude/rules/`) 기준으로 중복 통합·컨벤션·폴더 재배치를 하는 5단계 리팩토링. 계획 원본은 `.claude/plans/kind-fluttering-naur.md`(gitignore).

**진행 (모두 origin/main 푸시, 단계별 커밋)**
- 1 중복 통합: `CmsListResponse`(`lib/cmsApi/types.ts`), `PaymentAmountBox`, `LegalSection`, `serverFetchOr`, `getErrorMessage(…, networkFallback)`
- 2 컨벤션: `import type`, props `interface`, `GospelFix` alt → `GOSPELFIX`
- 3 폴더 재배치: `main/`→`marketing/`(히어로는 `marketing/hero/`), `layer/upload`+`UploadWorkEditor`→`upload/`, `RichText*`→`rich-text/`, `RouteModalLoading`→`layout/`. `components/layer/`는 LayerShell 계열만 남음
- 4 `marketing/FeatureCard`로 about·introduce·layer 카드 통합, `QuoteChatModal`에서 `ChatBrandHeader`·`TypingBubble` 분리
- 5 **대기**: `lib/cmsApi/routeError.ts`의 `handleCmsError(error, tag)`, 401 확인을 `request.json()` 앞으로(8곳), `[api/xxx]` 로그 접두사 통일(11곳), 동적 handler `force-dynamic`(23곳). `coupons/route.ts`의 `[]` 반환은 예외, `withAuth` 래퍼는 만들지 않음

**Why:** 사용자가 "모두 리팩토링 + 중복은 하나로"를 요청했고, 브랜드 표기 통일·Tailwind v4 문법(`ui/popover`·`ui/select`)·CSS keyframes→motion·animate-pulse 스켈레톤·Recoil auth atom·`docs/PRD.md`는 이번 범위 밖으로 확정했다.

**How to apply:**
- 5단계의 401 순서 변경은 "토큰 없음+잘못된 body"의 응답이 400→401로 바뀌는 의도된 변경이다.
- 300줄 넘는 `SignupForm`(386)·`LayerNavBar`(342)·`TermsContent`(421)는 위험/실익 때문에 일부러 안 나눴다.
- `rich-text/ColorControl.tsx`의 인라인 `style`은 런타임 임의 색상이라 정당화된 예외(코드 주석 있음); 컨벤션 문서에 명문화할지는 미정.
- 단계 커밋은 사용자가 "커밋/푸쉬해줘"라고 할 때만, `code-reviewer` APPROVED 후 수행. [[feedback-work-on-main-directly]]
