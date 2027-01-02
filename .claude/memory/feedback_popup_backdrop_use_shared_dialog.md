---
name: feedback-popup-backdrop-use-shared-dialog
description: 모든 팝업 배경은 공용 Dialog의 블러(bg-black/10 + backdrop-blur-[20px])로 통일 — 직접 만든 fixed 모달·bg-black/60 금지, 새 팝업은 반드시 components/ui/dialog.tsx 사용
metadata:
  type: feedback
---

팝업(모달) 뒤 배경은 **블러 방식 하나로 통일**한다. 불투명 어두운 오버레이(`bg-black/60`)와 블러를 섞어 쓰지 않는다. 새 팝업은 직접 `fixed inset-0` 래퍼나 `createPortal`로 만들지 말고 공용 `components/ui/dialog.tsx`의 `Dialog`/`DialogContent`를 쓴다(`RouteModal`도 같은 블러 클래스).

**Why:** 2026-11-17, 사용자가 팝업마다 배경이 달라(입금 안내는 어둡게, 다른 건 블러) 통일을 요청했다("blue으로 모두 통일해줘" = blur). 같은 날 "이미 구매한 상품입니다" 팝업이 코드 블록 아래에 깔린 버그도 직접 만든 `fixed z-50` 모달이 transform 조상의 stacking context에 갇혀서 생겼다. 공용 Dialog는 포털이라 둘 다 한 번에 해결된다.

**How to apply:** 팝업을 새로 만들거나 고칠 때 직접 만든 오버레이가 있으면 `Dialog`로 옮긴다. 닫지 못하게 할 화면은 `onOpenChange`에서 막고 `showCloseButton={false}`를 쓴다. 제목·설명은 `DialogTitle`/`DialogDescription`. 의도적으로 남긴 예외: `LayerNavBar` 모바일 드로어 오버레이(`bg-black/60`)는 팝업이 아니라 메뉴라 그대로 — 바꾸려면 모션 요소라 `motion-designer`가 맡는다. 원칙은 [[shared-component-changes]] 문서(공용 정의를 고친다)와 같다.
