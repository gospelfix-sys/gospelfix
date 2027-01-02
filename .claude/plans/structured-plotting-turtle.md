# 소셜 로그인(구글·카카오) 우선 화면 + "다른 방법으로 로그인"

## Context
지금 로그인/회원가입 모달은 이메일·비밀번호 폼이 첫 화면이고 카카오는 하단 보조 버튼이다.
목표는 **구글·카카오 두 버튼을 첫 화면**으로 두고, "다른 방법으로 로그인"을 누르면 **기존 이메일
로그인 화면(회원가입 링크 포함)** 이 그대로 나오게 하는 것이다.

- 이메일 로그인/가입 폼과 cms.api의 이메일 엔드포인트는 **삭제하지 않는다.** 기존 이메일 회원이
  로그인할 방법을 유지하고, 모다(자매 서비스) 영향도 피한다.
- 구글 로그인은 코드에 없다(`OAuthProvider` 타입에만 `"google"` 선언). cms.api에도 사용자 앱용
  엔드포인트가 없다(관리자용 Supabase Google OAuth만 존재). → **두 저장소 모두 구현** (사용자 확정).
- 구글 Client ID/Secret은 **아직 미발급** (사용자 확정). 코드를 먼저 만들고 발급 가이드를 제공한다.

## 작업 순서
cms.api(B) → 사용자 앱 서버(A-server) → 사용자 앱 UI(A-ui). 저장소별·목적별로 나눠 커밋한다
(각 커밋 전 `code-reviewer` APPROVED 필요, `main` 직접 커밋·푸시).

## B. cms.api (`gospelfix.cms.api`)
카카오 구현을 그대로 본뜬다. 재사용: `issueSessionForEmail`
(`src/libs/supabase/queries/oauth-session.ts`), `applySignupBenefits`
(`queries/signup-benefits.ts`), `findProfileByEmail`(`queries/users.ts`),
`validateApiKey`/`requireAuthApiEnabled`(`libs/openapi/auth.ts`).

1. `src/libs/supabase/queries/google.ts` 신규 — `kakao.ts`와 같은 모양.
   - `exchangeGoogleCode(code, redirectUri)`: `https://oauth2.googleapis.com/token`
     (`GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`).
   - `fetchGoogleProfile(accessToken)`: `https://openidconnect.googleapis.com/v1/userinfo`
     → `{ googleId, email, emailVerified, name, avatarUrl }`.
2. `src/app/api/v1/auth/google/route.ts` 신규 — `kakao/route.ts` 미러.
   `requireAuthApiEnabled('google')` → body `{code, redirectUri, referralCode?}` 검증 →
   토큰 교환 → 프로필 → **`email_verified !== true`면 400**(이메일 기준 계정 연결이라 필수) →
   `findProfileByEmail`로 신규 판별 → 신규면 `admin.auth.admin.createUser`(`provider:'google'`) +
   `applySignupBenefits` → `issueSessionForEmail` → `{user, session, isNewUser}`.
3. OpenAPI 스키마(`libs/openapi/schemas/auth.schema.ts`의 kakao 항목 옆)에 google 요청·응답·경로 등록.
4. 관리자 토글: `components/admin/AuthApiConfigCard/index.tsx`의 `SLUG_META`에 `google` 추가,
   `auth_api_configs`에 `google` row를 넣는 마이그레이션 신규(`supabase/migrations/` 최신 번호
   규칙 확인 후). row가 없어도 fail-open이라 동작은 하지만 토글 카드 노출용.
5. `.env.example`에 `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` 키 이름 추가.

## A-server. 사용자 앱 OAuth 일반화
1. 쿠키/세션 일반화
   - `src/lib/cmsApi/cookies.ts`: `KAKAO_OAUTH_STATE_COOKIE`(`gf_kakao_oauth`) →
     `OAUTH_STATE_COOKIE`(`gf_oauth`), 옵션도 이름 변경. (`next/headers` import 금지 규칙 유지)
   - `src/lib/cmsApi/session.ts`: `KakaoOAuthState` → `OAuthState`에 `provider: "kakao" | "google"`
     추가, `set/consumeKakaoOAuthStateCookie` → `set/consumeOAuthStateCookie`.
     콜백은 `state.provider === 자기 provider`를 확인한다(교차 사용 방지).
2. 공통 헬퍼 추출 `src/lib/cmsApi/oauth.ts`(서버 전용): 에러 리다이렉트(`redirectToLogin`)와
   성공 처리(`setSessionCookies` + `next` 리다이렉트 + `newUser=1`)를 두 provider가 공유
   (현재 `kakao/callback/route.ts`의 로직을 옮김 — 같은 코드 2곳 반복 방지).
3. 구글 route 신규
   - `src/app/api/auth/google/route.ts`: `kakao/route.ts` 미러. `sanitizeInternalPath(next)`,
     UUID state, authorize URL `https://accounts.google.com/o/oauth2/v2/auth`
     (`scope=openid email profile`, `prompt=select_account`).
   - `src/app/api/auth/google/callback/route.ts`: 카카오 콜백 미러, cms.api
     `POST /api/v1/auth/google {code, redirectUri, referralCode}` 호출.
   - 카카오 route/callback도 위 일반화(쿠키·헬퍼)에 맞춰 수정. Route Handler 관례
     (try/catch, `CmsApiError`, `console.error("[api/auth/google/callback]")`) 준수.
4. 에러·신규가입 플래그 일반화
   - 리다이렉트 쿼리 `kakaoError` → `oauthError` + `provider`, `kakaoNewUser` → `newUser`.
   - `src/app/login/page.tsx`(메시지 "카카오" 하드코딩 → provider 라벨 치환),
     `components/auth/AuthProvider/index.tsx:17`(`newUser` 감지) 수정.
5. `src/hooks/useAuth.ts:117-130` `signInWithOAuth`: `provider !== "kakao"` throw 제거,
   `/api/auth/${provider}?...`로 호출. `OAuthProvider` 타입은 이미 `"google"` 포함.
6. `.env.example`에 `GOOGLE_CLIENT_ID`, `GOOGLE_REDIRECT_URI` 추가(Secret은 cms.api에만).
   CSP/보안헤더 허용 목록은 이 앱에 없으므로 추가 작업 없음.

## A-ui. 모달 개편 (`src/components/auth/AuthModal/`)
뷰를 `"social" | "login" | "signup" | null`로 확장(`store/atoms/uiAtom.ts`).
- `openAuthModal`(`useAuth.ts:147`)은 외부 진입(TopBar·BuyButton 등 14개 호출부, `/login`,
  `/register`)을 **전부 `"social"`로 정규화** → 호출부는 수정하지 않는다.
  모달 내부 전환용 `switchAuthModalView(view)`를 별도로 추가(소셜 → login, login ↔ signup).
- `signInWithOAuth`가 서버에 넘기는 `view`는 `"social"`이면 `"login"`으로 보낸다.
- `AuthModal/index.tsx`: view에 따라 `SocialLoginView` / `LoginForm` / `SignupForm` 렌더.
- 신규 `SocialLoginView.tsx`: 로고, 제목, `GoogleLoginButton`, `KakaoLoginButton`,
  "다른 방법으로 로그인"(→ `switchAuthModalView("login")`), 하단 고지 "계속하면 이용약관·
  개인정보 처리방침에 동의" + 기존 `components/legal/LegalDialogTrigger`(terms/privacy) 재사용.
  `authModalError`(OAuth 실패 메시지) 표시, `referralCode` 유지.
- `KakaoLoginButton.tsx`: "또는" 구분선을 빼서 `LoginForm`/`SignupForm` 쪽으로 이동(소셜 화면에선
  구분선 불필요). 두 버튼은 공통 모양이라 `SocialButton` 공용 컴포넌트로 추출해 provider별 라벨·
  아이콘만 다르게 한다(같은 JSX 2곳 반복 금지 규칙). 구글 아이콘은 SVG, 구글 브랜드 가이드의
  흰 배경 버튼 + 공식 로고.
- `LoginForm.tsx`/`SignupForm.tsx`: 이메일 화면은 **기존 그대로**. 구분선 이동 외 변경 없음.
- 화면 전환 모션(소셜 ↔ 이메일 크로스페이드/높이 전환)은 CLAUDE.md 규칙상 **`motion-designer`
  에이전트**가 구현. 구조·스타일은 `component-writer`.
- 인라인 `style=`·`asChild` 금지, `cn()` 사용, 주석은 한국어.

## 문서 갱신
`CLAUDE.md`(인증 섹션: 쿠키 `gf_oauth`, 카카오·구글, `/login` 에러 표시)와
`.claude/rules/code-conventions.md`의 관련 문구를 맞춘다.

## 건드리지 않는 것
이메일 로그인/가입/인증메일 route·훅(`useAuth.signIn/signUp/sendEmailCode/verifyEmailCode`),
`SignupForm`, cms.api의 이메일 엔드포인트, 약관 컴포넌트, `/login`·`/register` 라우트(미들웨어·
401 인터셉터·추천 링크가 의존).

## 구글 자격증명 발급 가이드 (코드 완료 후 사용자에게 안내)
1. Google Cloud Console → 프로젝트 → **OAuth 동의 화면**(외부, 앱 이름 "가스펄픽스",
   scope: `openid`, `email`, `profile`) 설정. 게시 상태를 "프로덕션"으로 바꿔야 일반 사용자가 로그인.
2. **사용자 인증 정보 → OAuth 클라이언트 ID(웹 애플리케이션)** 생성.
3. 승인된 리디렉션 URI: `http://localhost:3000/api/auth/google/callback`, 운영 도메인의
   `https://<도메인>/api/auth/google/callback`.
4. 환경변수: 사용자 앱 `GOOGLE_CLIENT_ID`, `GOOGLE_REDIRECT_URI` / cms.api `GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`. Vercel은 변경 후 **재배포** 필요.

## 검증
1. 각 저장소에서 `pwd` 확인 후 `npx tsc --noEmit` → `yarn lint` → `yarn build`
   (cms.api도 동일 스크립트 확인).
2. 로컬 `yarn dev`(cms.api :3001 + 사용자 앱 :3000)에서 브라우저/Playwright로:
   - TopBar 로그인 클릭 → 소셜 화면(구글·카카오 + 약관 고지) 표시.
   - "다른 방법으로 로그인" → 기존 이메일 화면(스크린샷과 동일), "회원가입" → 기존 가입 폼.
   - 카카오 로그인 회귀: `/api/auth/kakao` 리다이렉트, 콜백 에러 코드별 `/login` 메시지.
   - 구글: 자격증명 없이는 `/api/auth/google` → `oauthError=config` 경로 확인, 자격증명을
     넣은 뒤 실제 로그인·신규 가입 쿠폰 모달(`newUser=1`)·`?next=` 복귀·`/register?ref=` 추천인
     코드 전달 확인.
   - `/mypage` 비로그인 접근 → 모달 → 로그인 후 복귀.
3. `BlogSignupTrigger`(`authModalView`를 읽음)가 새 뷰 값에서도 정상인지 확인.
