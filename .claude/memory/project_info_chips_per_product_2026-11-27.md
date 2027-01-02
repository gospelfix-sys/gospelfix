---
name: project_info_chips_per_product_2026-11-27
description: 상품 상세 정보 칩을 판매자가 상품별로 CRUD·드래그 정렬(info_chips jsonb) — 양쪽 저장소 배포 완료, 후속 미결(작업기간 잔존 데이터·드래그 브라우저 미검증)
metadata:
  type: project
---

2026-11-27 완료·푸시: 정보 칩(`{id,label,value}`, 최대 10개·라벨 20자·값 60자)을 `moda_products.info_chips` jsonb로 상품별 저장. 판매자가 등록 폼에서 추가·수정·삭제·드래그 정렬하고, 비어 있으면 상세가 기본 6칩으로 폴백. 구매항목 설명 줄도 드래그 정렬. SQL(`cms.api` 008)은 사용자가 실행했고 cms.api까지 배포됨(순서 SQL → cms.api → gospelfix). 같은 날 구매항목의 `작업기간` 입력칸도 삭제(gospelfix 5b3e58a).

**Why:** 카테고리가 늘면 하드코딩 칩으로는 대응할 수 없다는 사용자 판단. 상품별 저장 방식과 "앱 먼저, 백엔드 별도"를 사용자가 직접 선택했다.

**How to apply / 미결:**
- `work_period_days`는 `moda_products.options` jsonb 안의 필드라 컬럼이 아니다. 입력칸만 지워서 기존 저장값은 상세(`OptionToggle`)에 계속 표시되고 편집 불가 — 숨길지(`OptionToggle`) 데이터를 지울지(`009_*.sql`) 사용자 답변 대기. 정리하면 `ProductInfoChips.tsx` 주석, `formatWorkPeriodDays`, 매퍼·cms.api 타입도 함께.
- 드래그 정렬은 판매자 로그인이 필요해 브라우저로 실제 확인한 적 없음.
- 배포 후 `GET /api/v1/products/:slug`에 `info_chips`가 나오는지(`select_columns` 반영)는 사용자 확인 대기. 공개 응답은 snake_case `info_chips`, 내 상품 API는 camelCase `infoChips`.
- 후속(요청 안 함): `UploadCanvas`가 `useSortableSensors` 재사용, `SortableRow` 핸들 aria-label 구분, 기본 칩 정의 중복(`ProductInfoChips.defaultChips` vs `createDefaultInfoChips`) 정리.
- 관련: [[feedback_sql_goes_in_cms_api_migrations_dir]], [[project_upload_category_tabs_art_and_pending_2026-11-17]].
