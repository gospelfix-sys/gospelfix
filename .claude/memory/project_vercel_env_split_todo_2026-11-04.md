---
name: project-vercel-env-split-todo-2026-11-04
description: 2026-11-04 인스타 DM 썸네일 빈 칸 원인(SITE_URL 기본 도메인 404)과, Vercel Production/Preview(테스트) 주소·환경변수 분리를 추후로 미룬 결정
metadata:
  type: project
---

**1) 인스타 썸네일 원인과 조치 (2026-11-04, 코드 수정·푸시 완료 `8ea3ce2`)**

`layout.tsx`의 `SITE_URL` 기본값이 `https://gospelfix.vercel.app`이었는데 이 도메인은 `/og-image.v4.jpg`가 **404**였다. `og:image`는 절대 URL이라 인스타 DM 미리보기에서 이미지가 빈 칸으로 나왔다. 기본값을 실제 프로덕션 도메인 `https://gospelfix-ashy.vercel.app`으로 바꾸고, 빈 문자열·끝 슬래시를 방어하는 가드(`?.trim() || DEFAULT` + `.replace(/\/+$/, "")`)를 넣었다.

- Vercel에 `NEXT_PUBLIC_SITE_URL`이 예전 404 도메인으로 이미 설정돼 있으면 코드 기본값은 무시된다. 값을 바꾸면 재배포가 필요하다 (빌드 때 치환).
- 인스타·카카오는 OG를 캐시한다. 확인은 배포 후 새 링크로.
- 남은 정리: `README.md`, `public/llms.txt`에 구 도메인 `gospelfix.vercel.app`이 남아 있고, `/og-image.v4.jpg` 안 문구("AI Studio · Web APP · Brand")가 현재 포지셔닝(챗봇 홈페이지)과 안 맞는다.

**1-b) 2026-11-16: 운영 도메인이 한글 도메인으로 바뀜 (커밋 2180357)**

사용자가 `https://xn--o39aj34ba393o94b.com`(한글 도메인의 punycode)을 사이트 주소로 지정했다. `SITE_URL`은 `lib/siteMetadata.ts`로 옮겨 layout·`app/sitemap.ts`·`app/robots.ts`가 공유하고, 코드 기본값도 이 도메인이다(위 1)의 `gospelfix-ashy` 기본값은 이 날짜 **이전** 기준). `public/robots.txt`는 `robots.ts`로 대체해 삭제했다.

- 로컬 `.env`의 `NEXT_PUBLIC_SITE_URL`은 사용자가 직접 한글 도메인으로 수정함(Claude는 `.env` 편집이 권한 거부됨). **Vercel 값은 확인 못 했다** — 예전 `gospelfix-ashy` 값이 남아 있으면 코드 기본값을 덮어써 sitemap·robots·OG가 옛 주소로 나간다. 바꾼 뒤 재배포 필요.
- **2026-11-23 운영 점검(curl, 읽기 전용)**: sitemap·robots가 한글 도메인(punycode)으로 나오고, 카카오·구글 로그인 시작 시 `redirect_uri`가 새 도메인이며 두 제공자 모두 오류 없이 로그인 화면까지 도달(KOE006·redirect_uri_mismatch 없음) → Vercel `NEXT_PUBLIC_SITE_URL`·Redirect URI 등록은 정상으로 판단. `www.` 접속은 apex로 307 리다이렉트. 미확인: og:url/og:image 값, 실제 로그인 완료(콜백) 동작.
- (이전 미확인, 위로 해소) 카카오·구글 로그인 Redirect URI에 새 도메인이 등록돼 있는지, 새 도메인으로 접속할 때 `next.config.mjs`의 host 리다이렉트가 어떻게 동작하는지 ([[project-kakao-login-setup]], [[project-google-oauth-client-setup-2026-10-29]]는 gospelfix-ashy 기준).
- sitemap은 `force-dynamic`이라 크롤러 요청마다 cms.api를 호출하고, 실패 시 정적 경로 6개만 낸다(상품·블로그 URL 생성은 cms.api를 띄운 상태로 확인 못 함). 정적 경로 목록은 `layerNav.ts`와 따로 관리된다.

**2) Production/Preview 분리는 추후 작업 (사용자 결정)**

Vercel에서 운영 주소와 테스트 주소를 나누는 작업은 **지금 하지 않고 나중에 하기로 미뤘다.**

**Why:** 운영/테스트 분리 요구는 있었지만 당장 우선순위가 아니다. 지금은 `main` 푸시가 곧 Production 배포이고 브랜치 없이 작업한다 ([[feedback-work-on-main-directly]]).

**How to apply:** 사용자가 Vercel 환경·도메인 분리, 테스트 배포, Preview를 다시 꺼내면 아래 순서로 안내한다. 메뉴 이름이 달라졌다면 스크린샷을 요청한다.
1. `staging` 같은 테스트 브랜치 생성 (이때 "main 직접 작업" 규칙 문서도 함께 고친다)
2. Settings → Domains에 테스트 도메인(예: `gospelfix-test.vercel.app`) 추가 후 Git Branch 연결
3. Settings → Environment Variables에서 `NEXT_PUBLIC_SITE_URL`을 Production/Preview로 나눠 등록 (끝 슬래시 없이, 값 비우지 말 것)
4. 재배포
5. `CMS_API_BASE_URL`/`CMS_API_KEY`는 테스트용 cms.api가 생기기 전까지 All Environments 유지 — 안 나누면 Preview의 주문·가입이 운영 DB에 들어간다
6. 카카오·구글 로그인 Redirect URI에 테스트 도메인 추가 ([[project-kakao-login-setup]], [[project-google-oauth-client-setup-2026-10-29]])
