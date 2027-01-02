---
name: project-dark-theme-token-cleanup-2026-11-07
description: 다크 테마 전환 중이라 하드코딩 bg-white/text-white가 어색해지는 곳을 gf 토큰으로 바꾸는 작업 진행 상황. 갤러리 화살표는 완료, QuoteFloatingButton CTA 알약은 미착수
metadata:
  type: project
---

앱이 다크 테마로 전환되면서 `globals.css`의 `--gf-white`/`--gf-black`/`--gf-border` 등이 다크에서 **값이 뒤집힌다** (`--gf-white: #1b1b1d`, `--gf-black: #f5f5f5`). 그래서 Tailwind 기본 `bg-white`/`text-white`를 하드코딩한 곳만 다크에서 혼자 튄다. 사용자가 화면을 보고 "다크모드와 안 어울린다"고 짚는 방식으로 하나씩 발견 중.

- 완료 (2026-11-07, 7ec8ab0): `NewsImageGallery.tsx` 화살표 버튼 → `bg-gf-white border-gf-border text-gf-black`, hover/disabled도 토큰화.
- 문구 변경 (63b3b8e): QuoteFloatingButton CTA "챗봇으로 의뢰하기" → "챗봇으로 상담신청". [[project-quote-chat-modal-feature]]
- **미완료 (code-reviewer Minor, 사용자에게 후속 제안만 하고 답 못 받음)**: `QuoteFloatingButton.tsx` CTA 알약이 `bg-gf-black text-white`라 다크에서 밝은 배경+흰 글자가 된다 (106~107행 근처). 같은 파일의 `bg-white` 카드(81·117행 근처)도 다크에서 흰색 그대로. 스크린샷상 알약은 어두워 보였으니 실제 렌더 확인 후 `text-gf-white` 등으로 수정할 것.

- 2026-11-13 홈(`/`) 필터 줄 정리: `CategoryTabs`의 우측 스크롤 화살표 버튼 삭제(우측 페이드·`pr-16`은 "더 있음" 힌트로 유지, 미커밋). `FilterDropdown` 메뉴는 모바일에서 `right-0`이 stretch된 래퍼 끝에 붙던 버그라 `left-0 lg:left-auto lg:right-0`으로 수정(미커밋).
- **미결 (사용자 답변 대기)**: "정렬 탭(추천·인기·최근)을 카테고리 칩(전체·웹사이트…) 글자 크기와 동일하게" 요청. 실측(390px)상 둘 다 14px/600/Pretendard로 **이미 동일**해서 코드는 안 고침. 달라 보이는 원인은 비활성 글자색(`text-gf-gray2` vs 칩의 `text-gf-black`)과 박스 높이(`py-1.5`+`p-1` vs `py-2`). 3안(비활성 글자 밝게 / 정렬 탭 높이 맞춤 / 둘 다 `text-base`) 제시했고 선택 대기. 글자 크기가 같다고 판단하기 전에 computed style부터 재볼 것.

**Why:** 라이트/다크를 클래스로 분기하지 않고 시맨틱 토큰만으로 대응하는 게 이 프로젝트 방식이고, 하드코딩 색이 남아 있으면 다크에서 깨진다.
**How to apply:** UI에서 `bg-white`/`text-white`/`text-black`/`bg-black` 같은 고정 색을 발견하면 `gf-*` 토큰으로 교체. 새 UI도 처음부터 토큰으로 작성. `gf-border`, `gf-text-black`처럼 globals.css 커스텀 클래스와 `border-gf-border`, `text-gf-black` 같은 Tailwind 토큰 유틸이 혼용되고 있으니 주의.
