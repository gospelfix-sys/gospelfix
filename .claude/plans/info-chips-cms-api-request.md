# cms.api 요청서 — 상품 `info_chips` 추가

gospelfix(사용자 앱)는 이미 `info_chips`를 보내고 받도록 구현돼 있다. cms.api가 이 필드를 모르면
`toPayload` 화이트리스트에서 **조용히 버려지므로**, 아래를 모두 반영해야 저장·복원이 동작한다.
배포 순서: **SQL → cms.api → gospelfix**(앱은 값이 없으면 기본 6칩으로 폴백하므로 순서가 어긋나도 화면은 깨지지 않는다).

## 데이터 형태
```ts
// camelCase(API) ↔ snake_case(DB: info_chips)
infoChips: { id: string; label: string; value: string }[]
```
- 앱은 미입력 시 `null`이 아니라 `[]`를 보낸다.
- 앱 제한: 최대 10개, label ≤ 20자, value ≤ 60자 (서버에서도 동일하게 검증/절삭할 것)

## 1. SQL (`supabase-db-architect`)
- `moda_products.info_chips jsonb not null default '[]'::jsonb`
- `CHECK (jsonb_typeof(info_chips) = 'array')` — 마이그레이션 038(`code_preview`) 선례와 동일

## 2. cms.api 코드
- `products.my.ts`: `MY_SELECT_COLUMNS`, `toPayload`(sanitizer), `toApiProduct` **3곳 모두** — 하나라도 빠지면 수정 화면에서 값이 조용히 사라진다.
  - sanitizer: 배열 아님 → `[]`, 각 행 trim, label/value 빈 행 제거, `{id,label,value}`로 재구성, 개수·길이 제한, id 없으면 생성.
- `MyProductInput` 타입 + Zod/OpenAPI 스키마(`my-products.schema.ts`, `product.schema.ts`).
- `products.admin.ts`: `ADMIN_SELECT_COLUMNS` 및 복제(clone) 로직.
- 공개 상세 노출: `content_api_configs.select_columns` 화이트리스트에 `info_chips` 추가(없으면 공개 상세 응답에 안 나옴).

## 3. 검증
- 상품 등록(POST) → 칩 포함 저장 → GET `/api/v1/my-products/:id`에 `infoChips` 반환
- 수정(PATCH)으로 칩 삭제/추가 반영, 빈 배열 저장 가능
- 공개 `/api/v1/products/:slug` 응답에 `info_chips`(또는 `infoChips`) 포함 — 앱은 `Product.info_chips`(snake_case)로 읽는다. 공개 응답 키 이름을 확인하고 어긋나면 앱 쪽 키를 맞출 것.
