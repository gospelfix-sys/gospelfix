---
name: naver-searchadvisor-seo-fixes-2026-11-19
description: 네이버 서치어드바이저 SEO 진단 대응(2026-11-19, 12-05 갱신) — 설명 80자, h1 중복, /api/auth/me robots 허용(12-05 재추가), canonical·vercel.app 308, 수집 0건 원인 추적과 네이버 쪽 재수집 요청 대기
metadata:
  type: project
---

2026-11-19 네이버 서치어드바이저 진단 경고를 받아 4건을 수정·푸시했다(59619fd, 854374d, 5b9ad36, 0073da6, 16dc2b2).

- **설명 80자 제한**: 네이버는 페이지·OG 설명을 80자 이내로 권고한다. 홈 `HOME_DESCRIPTION`은 82→74자로 줄였다. 루트 `SITE_DESCRIPTION`은 79자라 한계에 가깝다 — 문구를 늘리면 다시 경고가 난다.
- **h1 2개**: `(public)/loading.tsx`(Suspense 폴백)와 `page.tsx`가 둘 다 `HomeHero`를 렌더하고, 스트리밍 SSR 초기 HTML에는 폴백과 본문이 함께 실린다. 폴백은 `isFallback`으로 `p`를 쓴다(h1의 `letter-spacing -0.03em`은 `globals.css` 기본 규칙이라 `tracking-[-0.03em]`로 맞춤). 새 loading.tsx가 `<h1>`을 가진 컴포넌트를 재사용하면 같은 경고가 재발한다.
- **접근 제한 리소스 `/api/auth/me`**: `robots.ts`가 `/api/`를 막는데 `AuthProvider`가 모든 페이지에서 이 경로를 호출한다. `allow`에 `/api/auth/me`만 추가했다. 크롤러는 쿠키가 없어 401만 받는다.
- **RSS**: `/rss.xml`(`src/app/rss.xml/route.ts`) 신설, 푸터(md 이상만 보임)에 RSS·사이트맵 링크 추가, `<head>` 자동 발견 링크 추가. sitemap은 기존 `/sitemap.xml`을 그대로 쓴다.

**Why:** 사용자가 서치어드바이저 화면 스크린샷을 주며 경고별로 수정을 요청했다. 근본 원인이 화면만 봐서는 안 보이는 구조(스트리밍 폴백, robots)에 있었다.

**How to apply:** SEO·크롤링 경고를 받으면 렌더 결과가 아니라 초기 HTML과 robots.txt를 먼저 본다. 새 공개 페이지는 `sitemap.ts`의 `STATIC_PATHS`와 80자 설명을 함께 확인한다.

**제출 완료 (2026-11-23 사용자가 서치어드바이저 화면으로 확인):** 사이트 `https://가스펄픽스.com` 등록·소유확인 완료. 사이트맵 `sitemap.xml`(11-19 21:44), RSS `https://xn--o39aj34ba393o94b.com/rss.xml`(11-19 22:10) 제출됨. 웹 페이지 수집 요청은 `/`로 11-16, 11-19(21:33, 21:56)에 했다. 따라서 아래 (1)(2)는 끝났다.

**남은 후속:** (4) 선택: RSS `atom:link rel="self"`·`lastBuildDate`·XML 제어문자 제거. (5) 11-19 이후 바뀐 페이지는 수집 요청을 다시 해야 반영된다.

## 2026-12-05 재진단 (사용자가 서치어드바이저·Vercel 화면 스크린샷 제공)

상태: 등록 11-14, 수집 현황(11.26~12.05) 수집 0·오류 0, 진단은 수집제한 1("접근 불가한 페이지") + SEO 1("접근 제한된 리소스"). 사용자가 준 README 진단(`/Users/mac/Downloads/README.md`)은 AI 추정이라 틀린 부분이 있었다.

- **robots 예외 재발 확정**: 11-21 4fcfc07이 `/api/auth/me` 허용을 뺀 뒤 "접근 제한된 리소스: https://xn--o39aj34ba393o94b.com/api/auth/me"가 다시 잡혔다. 12-05 96f9153에서 `allow: ["/", "/api/auth/me"]`로 복구. Yeti는 페이지를 열고 렌더링까지 한다(AuthProvider의 fetch를 따라감) — "로봇이 안 온다"가 아니다. 이 예외를 다시 빼지 말 것. Allow를 Disallow보다 위에 둬서 "먼저 맞는 규칙 우선" 해석이어도 열리게 했다.
- **Vercel 방화벽은 원인 아님**: Bot Protection Off, Rules None, AI Bots Allow. Verified Bot 목록(googlebot, meta-webindexer 등)에 Yeti는 안 보이지만 검증 봇만 집계해서일 수 있다.
- **README의 "클라이언트가 /api로 가격을 받아온다"는 틀림**: 홈은 서버 컴포넌트 렌더. "불러오는 중"은 `(public)/loading.tsx`의 SkeletonRegion 라벨이다. 스트리밍 첫 조각에 스켈레톤만 실려 빈 문서로 보일 가능성은 **가설일 뿐 미검증**(Yeti 검증 결과가 "내용 없음"일 때만 loading 없이 완성 HTML로 내리는 방안 검토).
- **canonical 추가**: 루트 `alternates.canonical: "./"`(metadataBase와 합쳐져 페이지별 경로·쿼리 제외). 배포 후 `curl`로 확인됨.
- **vercel.app → 정식 도메인 308**: `next.config.mjs`에서 host `gospelfix-ashy.vercel.app`, source `/:path((?!api/).*)`, destination `https://xn--o39aj34ba393o94b.com/:path` (508c9a2 이후 수정, 새 해시는 아래 메모 참고). `/api/*`는 POST 유실·OAuth 콜백 때문에 제외. **README가 적은 `gospelfix.vercel.app`은 프로덕션 도메인이 아니다** — 실제는 `gospelfix-ashy.vercel.app`(code-reviewer가 저장소 문서로 잡아냄). llms.txt·README·resume.json도 정식 punycode 도메인으로 교체(resume 391행 `gospelfiprofile.vercel.app`은 다른 프로젝트라 유지).
- **배포 확인 완료**: 정식 도메인 200, canonical·robots.txt 반영, vercel.app 308 동작.

**Why:** 수집 0건이 계속돼 사용자가 진단 화면과 README를 주며 코드 수정을 요청했다. 막힌 곳이 코드가 아니라 네이버 수집 큐일 수 있어 사용자 쪽 행동이 필요하다.

**How to apply — 대기 중인 사용자 확인 항목:** (a) 서치어드바이저에서 robots.txt 재수집·사이트맵 재제출·메인 URL 웹페이지 수집 요청을 했는지, (b) 등록 사이트가 한글 도메인(`가스펄픽스.com`)인지 punycode인지 — 한글 등록이면 canonical·sitemap(punycode)과 어긋나 punycode 사이트를 새로 등록해야 한다, (c) 하루 이틀 뒤 "접근 제한된 리소스" 소멸·수집 현황 상승 여부, (d) "접근 불가한 페이지 1건"의 정확한 URL·사유(vercel.app 호스트면 308로 해결됐을 것), (e) 그래도 0이면 Vercel Runtime Logs에서 User-Agent `Yeti` 요청과 응답 코드 확인. 네이버가 "가장 긴 경로 우선"을 안 따르면 로봇 접속 시 `/api/auth/me` 호출을 건너뛰는 코드로 바꾼다. 신규 도메인은 수집에 며칠~몇 주 걸릴 수 있다.

관련: [[project_naver_verification_and_agent_docs_followups_2026-11-14]], [[project_vercel_env_split_todo_2026-11-04]]

## 2026-12-17 재진단: "/rss.xml 못 읽음"의 진짜 원인과 "수집됨·미색인"

- **원인**: 957da99(모다 분리)가 `/rss.xml`을 모다 서브도메인으로 301하는 리다이렉트를 `next.config.mjs`의 `MODA_PATHS`에 넣었다. `redirects()`는 Route Handler보다 먼저 실행돼 `src/app/rss.xml/route.ts`가 있어도 무시됐고, 네이버 RSS는 **같은 호스트**여야만 수집된다. 756a660에서 그 항목을 지우고 `force-static` 자체 피드(홈 1개 항목)로 되돌렸다. 한글 브랜드를 홈 `<title>`("가스펄픽스 GOSPELFIX | 공식홈페이지")·루트 title에 추가했다(OG/Twitter 제목은 영문 그대로).
- **현황**: 문서 상태 확인이 "수집됨 / 미색인"이고 `site:` 검색은 몇 달째 0건. 수집은 됐는데 색인하지 않는 것이라 품질·페이지 수 판단이며 코드로는 더 못 푼다. 사용자에게 안내한 방향: 수집 재요청, 색인 가능한 공개 페이지 늘리기(서비스·포트폴리오 상세 — 제안만 했고 사용자 선택 없음), 외부 백링크.
- **⚠️ 모다 서브도메인 사망**: `https://moda.xn--o39aj34ba393o94b.com`이 `DEPLOYMENT_NOT_FOUND`. `MODA_PATHS` 301 전부와 Footer의 서비스소개·블로그·공지사항 링크가 죽은 호스트를 가리킨다. 사용자에게 알렸지만 수정은 안 했다(모다 배포 여부가 정해져야 함).

**How to apply:** 사이트 소개·피드 경로를 바꾸거나 리다이렉트를 추가할 때는 `redirects()`가 라우트를 가린다는 점과, RSS·사이트맵이 정식 호스트 안에 있어야 한다는 점을 먼저 확인한다.
