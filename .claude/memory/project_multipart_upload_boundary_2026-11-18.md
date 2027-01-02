---
name: project-multipart-upload-boundary-2026-11-18
description: 운영에서만 "Failed to parse body as FormData"로 업로드가 깨진 원인(앱→cms.api FormData 재직렬화 시 boundary 유실)과 해결 방식, 남은 후속 3건
metadata:
  type: project
---

2026-11-18, 운영(Vercel)에서만 이미지 업로드가 cms.api에서 `Failed to parse body as FormData.`(cause: `no boundary found in multipart body`)로 500이 났다. 1.9MB 이미지, 로컬은 정상. 앱 Route Handler가 `request.formData()`로 파싱한 뒤 `fetch(body: formData)`로 재직렬화해 넘기던 구간에서 `Content-Type`의 boundary가 사라진 것으로 판단했고, 원본 `arrayBuffer`와 원본 `Content-Type`을 그대로 넘기는 `src/lib/cmsApi/proxyMultipart.ts`로 바꾸자(앱 `c9d29a4`) 운영에서 해결됐다. 정확한 유실 지점(Next 14 패치 fetch, undici 등)은 끝내 확인하지 못했다.

**Why:** 처음엔 크기(Vercel 4.5MB 한도), 한글 파일명, Node 버전, cms.api 미들웨어 matcher를 의심했지만 모두 아니었다. 미들웨어 제외(cms.api `3c457f3`)는 이번 원인이 아니었고 무해해서 그대로 뒀다. 로컬에서 재현되지 않아 두 단계 중계 시험도 기존 방식이 통과해 증명이 못 됐다. 결정적 단서는 cms.api가 한국어 메시지로 바뀐 뒤에도 `console.error`로 남긴 cause 스택이었다.

**How to apply:**
- 앱에서 multipart를 cms.api로 중계하는 새 라우트는 `FormData`를 다시 만들지 말고 `proxyMultipart`를 쓴다(현재 `my-products/images`, `my-products/files`, `auth/avatar`).
- 로컬은 되고 운영만 깨지는 업로드 문제는 cms.api 로그의 cause 스택과 요청 `Content-Type`부터 본다.
- 후속(미요청, 미완료): ① `FormatGuideDialog`의 "이미지 20MB" 문구가 실제 클라이언트 제한 4MB(`MAX_UPLOAD_IMAGE_BYTES`)와 다름 ② zip 업로드는 Vercel 본문 한도(약 4.5MB)를 넘으면 라우트 도달 전 413인데 클라이언트 크기 가드가 없음 ③ 리뷰어 Minor: `proxyMultipart`에 환경변수 가드·응답 변환 통합, `multipart/form-data` 아닌 요청 400 처리.
