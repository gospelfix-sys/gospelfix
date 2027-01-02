# 상세페이지 이미지 슬라이더 (업로드 에디터 → 사용자 상세)

## Context
업로드 화면(`작업 파일을 올려주세요`)의 **이미지** 버튼은 지금 선택한 파일마다 별도 이미지 블록을 만든다.
판매자가 여러 장을 올리면 상세페이지에서 세로로 길게 이어지기만 한다. 여러 장을 한 묶음으로 올리면
상세페이지에서는 **좌우로 넘기는 슬라이더**로 보여주는 것이 목표다.

확정된 결정(사용자 답변):
- 구성 방식: 이미지 블록 안에서 **"+ 사진 추가"** 로 직접 구성 (여러 장 한 번에 선택해도 한 묶음)
- 상세 모양: **한 장씩 크게 + 좌우 화살표 + 페이지 점**, 모바일은 스와이프

## 접근 방식

### 1. 저장 형식 (`content_html`)
기존 `<img src="..." alt="" />` 형식은 그대로 두고, 묶음은 새 래퍼로 표현한다.
```html
<div class="image-gallery"><img src="a" alt="" /><img src="b" alt="" /></div>
```
- cms.api는 `content_html`을 그대로 저장하므로 **cms.api 변경 없음**.
- 기존 상품(단일 `<img>`)은 영향 없음. 이미지가 1장뿐인 묶음은 저장 시 일반 `<img>`로 직렬화.
- `sanitizeContentHtml` 화이트리스트가 div+class를 허용하는지 확인하고, `image-gallery`가 걸러지면 허용 목록에 추가(`src/lib/sanitizeHtml.ts`).

### 2. 에디터 (업로드)
- `src/components/upload/uploadEditorUtils.ts`: `ContentBlock`에 `gallery`(images: string[]) 추가, `parseContentBlocks`/`CONTENT_BLOCK_PATTERN`이 `<div class="image-gallery">…</div>`를 gallery 블록으로 복원(수정 화면 라운드트립).
- `src/hooks/useUploadWorkForm.ts` `handleImagePick`: 2장 이상 선택 시 gallery 블록 1개, 1장이면 기존 image 블록. gallery 블록에 사진 추가/개별 삭제 핸들러 추가. 기존 `uploadImage`(4MB 가드) 재사용.
- `src/components/upload/UploadCanvas.tsx`: gallery 블록 렌더(썸네일 가로 나열, 각 썸네일 삭제 버튼, "+ 사진 추가" 버튼, 블록 삭제). 버튼은 `buttonVariants`/`Button` 사용(raw `<button>` 금지, `asChild` 금지). 구조·스타일은 `component-writer`.
- `src/hooks/useUploadWorkSubmit.ts`: gallery 블록을 위 HTML로 직렬화.

### 3. 상세페이지 렌더링
`ProseHtml`은 `dangerouslySetInnerHTML`이라 안에 Swiper를 넣을 수 없다. 서버에서 sanitize된 HTML을 **세그먼트로 분리**한다.
- `src/lib/sanitizeHtml.ts`(또는 인접 util)에 `splitContentSegments(html)` 추가: `image-gallery` div 단위로 `{type:"html"|"gallery", ...}[]` 반환.
- 신규 `src/components/products/ProductImageSlider.tsx`(`"use client"`): `AppSwiper`(+ Navigation/Pagination) 재사용, `NewsImageGallery`의 `onSwiper` 전까지 `opacity-0` FOUC 처리 패턴 참조, `slidesPerView={1}`, 이미지 `w-full h-auto`. 화살표·점의 등장/호버 모션이 필요하면 `motion-designer` 담당.
- `src/components/products/ProductDetailView.tsx`: `<ProseHtml html=…/>` 한 줄을 세그먼트 map으로 교체 (html → `ProseHtml`, gallery → `ProductImageSlider`). `isContentHtmlEmpty` 판정은 기존 유지.

### 4. 범위 밖 (이번에 하지 않음)
- 영상/에디터 블록 변경, `ProductDetailSkeleton` 정리, FormatGuideDialog 4MB 문구 등 기존 후속 건.
- 기존 글을 자동으로 슬라이더로 변환하지 않음.

## 재사용
`AppSwiper`(`components/ui/AppSwiper.tsx`), `NewsImageGallery.tsx`(패턴), `uploadImage`/`MAX_UPLOAD_IMAGE_BYTES`, `parseContentBlocks`, `sanitizeContentHtml`, `ProseHtml`, `cn()`.

## 검증
1. `npx tsc --noEmit` → `yarn lint` → `yarn build`
2. `yarn dev`(+cms.api :3001)에서 업로드 화면: 이미지 버튼으로 3장 선택 → gallery 블록 1개, "+ 사진 추가"·썸네일 삭제 동작, 1장만 남기면 일반 이미지로 저장.
3. 등록 후 상세페이지: 슬라이더 좌우 화살표·점·모바일 스와이프, 슬라이더 앞뒤 텍스트/이미지 순서 유지.
4. 수정 화면 재진입 시 gallery 블록 복원(라운드트립), 기존 단일 이미지 상품 무변화.
5. 모달(`(.)detail/[slug]`)과 풀페이지 양쪽 확인(둘 다 `ProductDetailView` 공용).
6. `code-reviewer` APPROVED 후에만 커밋(사용자 요청 시). 이 플랜 파일은 커밋하지 않음.
