---
name: kakao-login-setup
description: 카카오 로그인 연동 진행 상황 — 콘솔 URI 설정 혼동 함정, scope=account_email만 요청하기로 한 결정과 이유
metadata:
  type: project
---

카카오 로그인 연동(`.claude/plans/cms-api-api-v1-auth-kakao-wobbly-peacock.md` 참고)은
2026-09-05 기준 코드 구현이 완료됐고, 이후 카카오 디벨로퍼스 콘솔 설정 단계에서 두 가지가
확정됐다.

## 1. 콘솔의 두 "리다이렉트 URI" 설정을 혼동하기 쉬움

카카오 디벨로퍼스 콘솔 "카카오 로그인" 섹션에는 이름이 비슷한 별개의 두 설정이 있다.

- **Redirect URI** — `GET /oauth/authorize`의 `redirect_uri`와 정확히 일치해야 하는,
  로그인 인가 코드 콜백 주소. `src/app/api/auth/kakao/route.ts`가 실제로 쓰는 값이자
  `KAKAO_REDIRECT_URI` 환경변수와 콘솔에 반드시 동일하게 등록해야 하는 값.
- **로그아웃 리다이렉트 URI** — "카카오계정과 함께 로그아웃" 부가 기능 전용 콜백. 이 저장소의
  카카오 **로그인** 흐름에서는 전혀 쓰이지 않는다.

**Why:** 사용자가 "redirect_uri mismatch" 계열 오류를 겪고 "로그아웃 리다이렉트 URI"
섹션에 콜백 URL을 등록했지만 동일한 문제가 재발했다 — 실제로 필요한 건 그 위/별도의
"Redirect URI" 섹션이었다. 콘솔 화면에서 두 섹션의 문구가 비슷해 혼동하기 쉽다.

**How to apply:** 카카오 로그인 관련 리다이렉트/콜백 오류를 디버깅할 때, 사용자가 콘솔
스크린샷을 보내면 어느 섹션인지("Redirect URI"인지 "로그아웃 리다이렉트 URI"인지) 먼저
확인한다. 코드(`src/app/api/auth/kakao/route.ts`, `callback/route.ts`)는 이미 올바른
`KAKAO_REDIRECT_URI` 값만 사용하므로, 이 오류는 거의 항상 콘솔 쪽 "Redirect URI" 섹션
누락/불일치가 원인이다.

## 2. scope는 account_email만 요청, 닉네임/프로필사진은 의도적으로 제외

`src/app/api/auth/kakao/route.ts`의 인가 URL에 `scope=account_email`만 명시한다(원래
계획 문서 설계와 동일 — 구현 중 누락됐던 걸 2026-09-05에 다시 추가함). 닉네임/프로필사진은
필수·선택 동의 어느 쪽으로도 요청하지 않기로 확정했다.

**Why:** (1) `profiles.full_name`/`avatar_url` 컬럼은 존재하지만 실제로 화면에 노출·활용하는
곳이 없고, 이메일/비밀번호 회원가입 폼도 애초에 이름을 받지 않아 두 경로 간 맞출 기준값이
없다. (2) "카카오로 1초만에 시작하기"라는 버튼 카피와 상충 — 필수 동의 항목이 늘수록 동의
화면 이탈률이 올라간다.

**How to apply:** 나중에 마이페이지 등에서 프로필 사진/닉네임을 실제로 보여줄 계획이 생기면
그때 "선택 동의" 항목으로 scope를 확장하는 걸 재검토한다. 그 전까지는 scope에 닉네임/프로필
항목을 추가하지 않는다.

## 3. 로컬/실서버(Vercel) 이중화 — `KAKAO_REDIRECT_URI` 한 값으로는 양쪽을 동시에 못 맞춘다

2026-09-06, 사용자가 "`.env`의 `KAKAO_REDIRECT_URI`가 `http://localhost:3000/...`로
박혀 있어 실서버(`https://gospelfix.vercel.app/`)에서 카카오 로그인이 안 된다"고 보고.

**Why:** 이 앱은 Next.js + Vercel 배포다. 로컬 `.env`(`.env.local` 포함)는 로컬
`yarn dev`에만 적용되고, Vercel에 올라간 실서버는 Vercel 대시보드의 Environment
Variables 값을 쓴다(대시보드 값이 `.env` 파일보다 우선). 게다가 카카오 OAuth는
①인가 요청과 토큰 교환 요청의 `redirect_uri`가 정확히 일치해야 하고, ②그 값이 콘솔
"Redirect URI"(위 1번 항목) 목록에 등록돼 있어야 한다 — 이 두 요구사항이 겹쳐서, 로컬과
실서버가 서로 다른 도메인을 쓰는 이상 값 하나로는 양쪽 다 만족시킬 수 없다.

**How to apply:** 로컬/실서버 카카오 로그인을 동시에 되게 하려면 세 곳을 모두 맞춰야
한다(코드 수정 불필요 — `route.ts`/`callback/route.ts`는 이미 `process.env.KAKAO_REDIRECT_URI`를
올바르게 참조함).
1. 로컬 `.env`: `KAKAO_REDIRECT_URI=http://localhost:3000/api/auth/kakao/callback` 유지
2. Vercel 프로젝트 → Settings → Environment Variables(Production)에
   `KAKAO_REDIRECT_URI=https://gospelfix.vercel.app/api/auth/kakao/callback` 추가 후 재배포
3. 카카오 디벨로퍼스 콘솔 "Redirect URI" 목록에 위 두 URI를 **모두** 등록

**미확인 상태:** 이 세션에서는 코드 확인·설명만 진행했고, 2번(Vercel 대시보드)·3번(카카오
콘솔)이 실제로 설정됐는지는 확인하지 못했다. 다음에 카카오 로그인 관련 문의가 오면 이 세
곳이 실제로 반영됐는지부터 물어볼 것. (→ 아래 4번에서 2026-10-29에 일부 확인됨)

## 4. 2026-10-29 프로덕션 점검 결과 (KOE006 미해결)

실서버 도메인은 `gospelfix-ashy.vercel.app`. 이날 확인된 사실:

- Vercel `KAKAO_REDIRECT_URI`가 처음엔 `http://localhost:3000/...`로 남아 있었다. 그러면 운영 도메인에서 받은 `gf_oauth`
  state 쿠키가 localhost로 돌아올 때 없어 모달에 "요청이 만료되었습니다"(`oauthError=state`)가 뜬다. 사용자가 Vercel 값을
  `https://gospelfix-ashy.vercel.app/api/auth/kakao/callback`으로 고친 뒤 curl로 정상 전송을 확인했다.
- 이후 카카오가 **KOE006**(앱 관리자 설정 오류)을 냈다. 앱·cms.api·실서버의 `KAKAO_CLIENT_ID`는 모두 `e71e534d…`로 동일하고
  사용자는 콘솔 설정이 다 맞다고 했다. 로그인 전 상태로 같은 URL을 요청하면 KOE006 없이 로그인 페이지로 가므로 앞단 검증은 통과.
  **원인 미확정** — 다음 확인 후보: 새 콘솔에서 Redirect URI가 `앱 → 플랫폼 키 → REST API 키` 상세로 옮겨졌을 가능성,
  이메일 동의항목/비즈 앱, 사이트 도메인 등록, 오류 화면 "왜 에러가 발생하나요?" 문구.
- 새 카카오 콘솔은 `카카오 로그인` 하위가 `일반/동의항목/간편가입/고급`이고 "보안" 메뉴가 없다. 클라이언트 시크릿은 `플랫폼 키 →
  REST API 키` 쪽일 것으로 안내했으나 사용자 화면으로 확정하지 못했다.
- 시크릿은 토큰 교환을 하는 cms.api에만 필요하다(앱 `.env`에 없는 것이 정상). 구글 설정과의 관계는 [[google-oauth-client-setup-2026-10-29]].
