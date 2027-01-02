---
name: project-modal-loading-followups-2026-10-26
description: @modal 슬롯 loading을 null로 막은 뒤 남은 후속 과제 — 상품 상세 모달 로딩 피드백 없음, detail/[slug] 직접 진입 시 사이드바 노출 가능(미재현)
metadata:
  type: project
---

2026-10-26 커밋 4759202로 `(public)/@modal/loading.tsx`(null)와 `blog/[slug]/loading.tsx`를 추가해, 블로그 카드 클릭 시 마켓플레이스 사이드바 스켈레톤이 잠깐 비치던 문제를 막았다(블로그는 브라우저로 검증). 리뷰(code-reviewer, APPROVED 조건부)에서 Minor로 남기고 **의도적으로 미처리**한 것:

1. `@modal/loading.tsx`가 `(.)detail/[slug]`(상품 상세 모달)에도 적용돼, 응답이 느리면 클릭 후 모달이 뜰 때까지 아무 피드백이 없다. 필요하면 이 파일에 스피너/오버레이를 넣는다(모션이면 `motion-designer` 에이전트).
2. `detail/[slug]`에는 전용 `loading.tsx`가 없어 직접 URL 진입 시 상위 `(public)/loading.tsx`의 사이드바가 비칠 가능성이 높다. **재현은 안 해봤다**(블로그와 같은 구조라는 추정).

**Why:** `loading.tsx`는 자식에 없으면 가장 가까운 상위 파일을 쓰고, 병렬 라우트 슬롯도 마찬가지다. 사이드바는 `<main>`이 아니라 레이아웃의 `{modal}` 자리에 붙어 있었다(부모 체인 조사로 확인). `layer/loading.tsx` 주석에도 같은 종류의 드리프트가 적혀 있다.

**How to apply:** 상품 상세 모달/직접 진입에서 깜빡임이나 "반응 없음" 제보가 오면 위 두 항목부터 본다. 새 `(public)` 하위 라우트나 인터셉트 모달을 만들 때는 상위 `(public)/loading.tsx`를 물려받는지 먼저 확인. 함께 대기 중인 한글 slug 문제는 [[project-blog-korean-slug-404-2026-10-26]].
