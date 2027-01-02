# 상품 정보 칩 — 등록 시 직접 CRUD (`info_chips`)

## Context
상품 상세의 정보 칩 박스(`ProductInfoChips.tsx`)가 문구를 코드에 하드코딩하고 있다
(진행방식·결제수단·제공형태·콘텐츠·구매대상·진행현황). 앞으로 카테고리가 늘어나면 칩 구성이
카테고리·상품마다 달라지므로, 상품 등록/수정 폼에서 판매자가 `라벨 + 값` 행을 추가·수정·삭제해
상품별로 저장하도록 바꾼다.

결정 사항(사용자 확인 완료)
- 저장 방식: **상품별 `info_chips` jsonb** (카테고리 템플릿 방식은 채택하지 않음)
- 범위: **이 앱(gospelfix)을 먼저**, cms.api(SQL·API) 변경은 **별도 세션**에서 진행

## 제약 (조사 결과)
- cms.api `toPayload`는 필드 화이트리스트라 모르는 키는 **조용히 버려진다.** 기존 jsonb 컬럼
  (`options`, `code_preview`, `sub_categories`)은 용도가 달라 재사용 불가 → 새 컬럼 필요.
- 선례: cms.api 마이그레이션 038(`code_preview` jsonb, 배열 CHECK) — "항목 추가에 스키마 변경 불필요".
- 이 저장소에서 DB 스키마는 변경 불가(CLAUDE.md). 배포 순서는 **SQL → cms.api → 이 앱**.
- 따라서 이 앱은 `info_chips`가 없거나 빈 배열이어도 **현재 고정 6칩으로 폴백**해야
  cms.api 배포 전에도 화면이 깨지지 않는다.

## 데이터 형태
```ts
// src/types/product.types.ts
export interface ProductInfoChip { id: string; label: string; value: string }
// Product, SellerProduct(=extends), SellerProductInput에 info_chips 추가
info_chips?: ProductInfoChip[] | null;   // SellerProductInput은 info_chips: ProductInfoChip[]
```
- `SellerProductInput`은 "cms.api ProductForm과 1:1" 주석이 있으므로, 필드는 백엔드 명세와 함께 추가한다.
- cms.api nullable 필드도 NOT NULL일 수 있으므로 미입력은 `null`이 아니라 **`[]`**를 보낸다.

## 이 앱 변경 (이번 세션)
1. **타입** — `src/types/product.types.ts`: `ProductInfoChip`, `Product.info_chips`, `SellerProductInput.info_chips`.
   `PRODUCT_FORMAT_LABELS`는 기본값 템플릿용으로 유지(아래 3번).
2. **매퍼** — `src/lib/api/myProducts.ts`: `CmsMyProduct`(camelCase `infoChips`), `toSellerProduct`,
   `toCmsProductInput`에 `info_chips ↔ infoChips` 추가(create/update 공용 매퍼라 한 번에 반영).
   공개 상세 경로(`/api/products/[slug]`)는 매핑 없이 passthrough라 수정 불필요.
3. **기본값 템플릿** — `uploadEditorUtils.ts`에 `createDefaultInfoChips(category)`:
   현재 고정 6칩(제공형태는 `PRODUCT_FORMAT_LABELS[category]`)을 `{id,label,value}[]`로 반환.
   새 상품 등록 시 폼 초기값으로 채워 판매자가 수정·삭제·추가하게 한다.
   기존 `createEmptyPurchaseOption`/`createId` 패턴을 재사용.
4. **폼 상태** — `src/hooks/useUploadWorkForm.ts`: `infoChips` state 추가.
   수정 모드는 `product.info_chips?.length ? product.info_chips : 기본 템플릿`
   (`code_preview` 로드 방식 L140-163과 동일한 패턴).
5. **제출** — `src/hooks/useUploadWorkSubmit.ts`: 라벨·값이 비어 있는 행을 걸러낸 뒤
   `info_chips`로 payload에 포함(`code_preview` 처리 L196-199와 동일 위치).
6. **편집 UI** — 새 `src/components/upload/InfoChipEditor.tsx`(도메인 컴포넌트):
   `PurchaseOptionEditor`와 같은 구조(`Button`/`Input` 재사용, `+ 항목 추가`, 행별 X 삭제).
   행당 입력 2개(라벨·값), 최대 개수 상수(예: 10)와 글자수 제한 적용.
   `UploadInfoPanel.tsx`에 접이식 섹션으로 배치(구매항목 섹션과 동일 방식).
   - 모션이 필요하면 `motion-designer`, 구조·스타일은 `component-writer` 에이전트 사용(CLAUDE.md 규칙).
7. **표시** — `ProductInfoChips.tsx`:
   - props: `chips?: ProductInfoChip[] | null`, `category`, `mode`, `hasAiStarterKit` 유지.
   - `chips`가 비어 있으면 **현재 6칩 폴백**(기존 `allChips` + `mode="free"`의 결제수단 숨김 로직 유지).
   - `chips`가 있으면 판매자 입력값을 그대로 표시. 아이콘은 라벨별 매핑이 불가능하므로
     공통 아이콘 1종(lucide)을 사용하고, 기존 6개 라벨은 기존 아이콘 매핑 재사용.
   - "AI 확장" 칩(`has_ai_starter_kit`)은 다운로드 링크가 필요해 **계산 칩으로 끝에 추가** 유지.
   - 호출부 `ProductOptionsSection.tsx` 2곳(L25, L132)에서 `product.info_chips` 전달.
8. **문서** — 백엔드 요청서를 `.claude/plans/`(gitignore 대상)에 별도 파일로 작성(아래 "별도 세션용").

## 별도 세션용 (cms.api) — 이 저장소에서 하지 않음
`gospelfix.cms.api`의 CLAUDE.md를 먼저 읽고 `supabase-db-architect`로 진행. 순서: SQL → cms.api.
- SQL: `moda_products.info_chips jsonb not null default '[]'` + `jsonb_typeof = 'array'` CHECK (038 선례).
- `products.my.ts`: `MY_SELECT_COLUMNS`, `toPayload`(sanitizer: trim·빈 행 제거·`{id,label,value}` 재구성·개수/길이 제한),
  `toApiProduct` 3곳 모두 — 하나라도 빠지면 수정 화면에서 값이 조용히 사라짐.
- `MyProductInput`, Zod/OpenAPI 스키마(`my-products.schema.ts`, `product.schema.ts`).
- `products.admin.ts`: `ADMIN_SELECT_COLUMNS` 및 복제(clone) 로직.
- 공개 노출: `content_api_configs.select_columns` 화이트리스트에 `info_chips` 추가(없으면 공개 상세에 안 나옴).

## 검증
1. `npx tsc --noEmit` → `yarn lint` → `yarn build` (테스트 스위트 없음).
2. cms.api 배포 **전**: 상품 상세가 기존 6칩으로 정상 표시되는지(폴백), 폼에서 칩을 편집해 저장해도
   에러 없이 통과하는지(값은 백엔드가 버리므로 재진입 시 기본값으로 돌아오는 것이 정상).
3. cms.api 배포 **후**(`yarn dev` + cms.api :3001): 상품 등록 → 칩 추가/수정/삭제 → 저장 →
   상세에 반영, 수정 화면 재진입 시 유지, 빈 배열 상품은 폴백, 무료 상품 동작 확인.
4. 커밋 전 `code-reviewer` APPROVED. 이 앱 변경은 목적별(타입·매퍼 / 폼 UI / 표시)로 나눠 커밋.

## 열린 이슈
- 아이콘: 판매자 입력 칩은 공통 아이콘 1종으로 통일(라벨별 아이콘 선택 UI는 범위 밖).
- 무료/유료(`mode`) 구분은 폴백 6칩에서만 유지. 커스텀 칩은 판매자가 직접 결정.
