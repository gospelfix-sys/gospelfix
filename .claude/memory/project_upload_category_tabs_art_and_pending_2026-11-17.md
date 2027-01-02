---
name: project-upload-category-tabs-art-and-pending
description: 2026-11-17 업로드 폼 "분야별 상세" 탭(웹 템플릿/미술·전시) 구성, moda_products 신규 컬럼 10개(SQL 실행 완료), 미결 결정 4건과 미답변 질문
metadata:
  type: project
---

업로드 폼 "분야별 상세"는 탭 2개: **웹 템플릿**(제작솔루션·디자인구분·사이트URL·AI 스타터 킷·코드 미리보기·무료일 때 다운로드 파일)과 **미술·전시**(작품/전시/에디션 필드 10개). "코드·파일" 탭은 사용자 요청으로 웹 템플릿에 흡수돼 없어졌다.

미술·전시 값은 `moda_products`의 신규 컬럼 10개(artwork_size … frame_included)에 저장하며, 사용자가 SQL을 실행해 성공 확인했다(2026-11-17). 배포 순서는 SQL → cms.api → 사용자 앱. 새 컬럼을 더 추가할 때 cms.api `products.my.ts`의 `MY_SELECT_COLUMNS` / `toPayload` / `toApiProduct` 세 곳을 모두 고쳐야 한다(하나라도 빠지면 수정 화면에서 값이 조용히 사라진다).

**Why:** 미술·전시 값은 아직 상세페이지(`ProductInfoTicket`)·관리자 상세/복제에 노출되지 않는다(의도적 범위 제한).

**미결(사용자 답변 대기):**
- 제품코드: 폼에서는 제거, 숨김 자동생성(`generateProductCode`)은 유지 중 — 계속 생성할지/중단할지/컬럼·티켓 표시까지 삭제할지 미정
- "AI 스타터 킷 포함": 유지 / 문구 변경 / 판매자 폼에서 제거 미정
- `https://gospelfix-dev.github.io/component-zip/0005/` 정적 웹 템플릿을 FREE로 등록: 라이선스(CC BY vs CC BY-NC)·등록 방식(zip 경로 vs 브라우저 자동 등록, 실데이터 생성이라 확인 필요) 미정. 무료 상품은 CC만 가능, 코드/템플릿은 CC BY-NC-ND 불가(license-counsel)
- 상세페이지 "미리보기 화면이 없다"는 질문: 대표 이미지/본문(`content_html`)이 비어서인지, demo_url 라이브 iframe(현재 없는 기능)을 원하는 건지 되물은 상태. 관련 이력은 [[project-detail-page-banner-image-migration]] 참고(demo_url iframe은 2026-08-24에 폐기됨)

**How to apply:** 위 항목을 사용자가 정하기 전에 임의로 구현하지 않는다. 사용자 앱의 리스트 hover는 cms.api 모든 리스트 테이블에서 제거됐으니(2026-11-17) 새 리스트에 다시 넣지 않는다.
