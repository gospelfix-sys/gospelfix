// MODA와 분리되면서 이 앱에는 로그인 화면이 없다. 견적 Route Handler가 MODA 로그인 세션이
// 아닌 이 호스트의 gf_at만 읽으므로(없으면 비로그인), 쿠키 이름만 남겨 둔다.
export const ACCESS_TOKEN_COOKIE = "gf_at";
