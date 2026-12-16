import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE } from "./cookies";

/** Route Handler에서 현재 로그인 사용자의 access_token을 읽는다. 로그인 화면이 없으니 보통 null이다. */
export async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}
