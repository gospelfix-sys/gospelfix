---
name: shared-header-section-toggle-2026-10-29
description: 2026-10-29 "/"와 "/layer" 계열 헤더를 검정 알약 공통 헤더 + 에이전시/모다 스위치 토글(SectionToggle)로 통일한 작업의 결정 사항과 아직 안 한 후속 과제
metadata:
  type: project
---

2026-10-29, `/`(TopBar)와 LayerShell 페이지(LayerNavBar)의 헤더를 `/layer` 스타일의 검정 알약 헤더로 통일했다.
커밋 `89c7f1a`(feat), `804fa8a`(chore). 에이전시(`/layer`) ↔ 모다(`/`) 전환은 `components/layout/SectionToggle.tsx`
하나를 두 헤더가 공유한다.

사용자가 확정한 범위: HOME/RESOURCES/BLOG/ABOUT 링크는 토글 옆에 유지, 검색·작품 업로드·장바구니·프로필 메뉴도 전부 유지.
토글 모양은 사용자가 첨부한 "BBQ주문/BBQ몰" 같은 **트랙 안에서 흰 알약이 미끄러지는 스위치형**을 원했다.

**Why:** "/layer 헤더를 공통으로 써먹으려는 것"이 사용자의 의도. 헤더가 `fixed`가 되어 LayerShell과
LayerShellLoading에 `pt-24`(20+64+12)를 같은 값으로 넣었다(한쪽만 바꾸면 로딩↔본문 레이아웃 점프).

**How to apply:**
- 헤더·토글을 또 고칠 때 `SectionToggle`을 호출부가 아니라 정의 파일에서 고친다. 호출부에서 `hidden md:flex`처럼 display를
  바꾸면 tailwind-merge가 base의 `grid`를 지워 폭이 깨진다(이번 리뷰 BLOCKED 사유). 표시 제어는 `hidden md:grid`.
- 에이전시와 모다는 서로 다른 헤더 컴포넌트라 이동 시 토글이 재마운트된다. 슬라이드는 클릭 직후 pendingKey로만 보이는 것이 의도.
- **미확인**: 개발 서버를 띄운 시각 검증을 하지 못했다. 특히 1024~1100px에서 로그인한 판매자 상태 오버플로, `작품 업로드`
  비활성 티커(`top-full`) 잘림, `HeaderProfileMenu` 아바타의 검정 배경 스타일.
- 리뷰어 권장 사항 중 미반영: 인디케이터 인라인 `style`→`className`, 토글 `focus-visible` 스타일, 드로어 `<nav>` 중첩,
  `TopBar` 숨김 조건을 `isModaSection`으로 정리(MODA_SHELL_PATHS export 제거 가능).

관련: [[project-growth-route-renamed-to-layer-2026-09-01]]
