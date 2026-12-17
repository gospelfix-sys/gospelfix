import { SITE_DESCRIPTION, SITE_URL } from "@/lib/siteMetadata";

// 빌드 시점에 한 번 만들어 정적으로 서빙한다. pubDate가 요청마다 바뀌면 수집기가 매번 새 글로 본다.
export const dynamic = "force-static";

const FEED_TITLE = "가스펄픽스 GOSPELFIX";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// 네이버 RSS 수집은 사이트와 같은 호스트의 피드만 받는다. 예전에는 /rss.xml이 모다(서브도메인)로
// 301 되어 수집에 실패했으므로, 이 앱이 자기 공개 페이지(홈)만 담은 피드를 직접 내려준다.
export function GET() {
  const now = new Date().toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(FEED_TITLE)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>ko-KR</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <item>
      <title>${escapeXml(`${FEED_TITLE} | 공식홈페이지`)}</title>
      <link>${SITE_URL}</link>
      <guid isPermaLink="true">${SITE_URL}</guid>
      <pubDate>${now}</pubDate>
      <description>${escapeXml(SITE_DESCRIPTION)}</description>
    </item>
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
