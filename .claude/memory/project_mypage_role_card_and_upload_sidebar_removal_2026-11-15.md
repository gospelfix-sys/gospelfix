---
name: project-mypage-role-card-and-upload-sidebar-removal-2026-11-15
description: 판매자 신청 UI를 /mypage 권한 카드로 이전(settings에서 제거)하고 /upload 좌측 사이드바(LayerSidebar)를 영구 삭제한 결정, 남은 Minor·미확인 마이그레이션
metadata:
  type: project
---

2026-11-15에 푸시한 두 변경(커밋 d5cb1ad, 8c51a6f)의 결정과 후속 과제.

- **판매자 신청은 `/mypage`의 `RoleCard`에만 둔다.** `/mypage/settings`에는 두지 않는다(사용자 지시). 신청 버튼은 판매자 칼럼 안(일반 사용자에게만 노출)에 붙인다 — 혜택을 읽은 자리에서 바로 신청하게 하려는 배치이고 사용자가 이 추천을 승인했다. 신청은 `seller_requested_at` 신호만 남기며 role 전환은 관리자가 수동으로 한다.
- **`/upload` 좌측 사이드바(`LayerSidebar`, `SidebarProfileMenu`)는 "안 쓸 UI"라 영구 삭제했다.** 되살리지 않는다. 이제 `/upload`의 이탈 경로는 헤더 `닫기`(→ `/`) 하나뿐이다.

**Why:** 사용자가 직접 "이 UI는 안 쓸 것 같으니 완전히 영구 삭제"를 지시했다. 판매자 신청을 설정 화면에 두면 권한 설명과 떨어져 흐름이 끊긴다.
**How to apply:** `/upload`에 네비게이션을 다시 넣어 달라는 요청이 오면 삭제가 의도된 결정이었음을 먼저 상기시킨다. 판매자 전환 UI를 settings에 다시 만들지 않는다. 연관: [[project-product-crud-migration-to-mypage]].

**2026-11-16 추가:** 신청 완료 문구에 "약 7일 정도 걸릴 수 있어요"를 넣었다(`SellerRequestButton.tsx`, 9c7cbf7). 7일은 사용자가 준 운영 기준이고 코드에 근거는 없다. 리뷰어 지적에 따라 "승인돼요" 같은 확정 표현은 피하고(반려 가능) 어조는 해요체로 통일했다. 검토 기간이 바뀌면 이 문구도 같이 고친다.

**남은 것**
- cms.api 마이그레이션 057(`seller_requested_at`) 실행 여부 미확인(2026-08-26 기준 미실행으로 기록). 안 돼 있으면 신청 버튼이 실패한다.
- 리뷰 Minor: 아래 파일 주석이 "사이드바+상단바"라는 옛 구조를 말한다 — `upload/page.tsx`, `upload/loading.tsx`, `resources/loading.tsx`, `@modal/loading.tsx`, `layer/loading.tsx`, `RouteModalLoading.tsx`. 신청 후에도 카드 제목·"현재" 배지는 role 기준이라 "일반 사용자"로 보인다.
