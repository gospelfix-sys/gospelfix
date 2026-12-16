import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteMetadata";

// 이 앱의 공개 페이지는 에이전시 홈뿐이다. 상품·블로그 문서는 모다(서브도메인)의 sitemap이 담당한다.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }];
}
