/** @type {import('next').NextConfig} */

// 디자인 소재 마켓(모다)은 서브도메인의 별도 앱으로 옮겨졌다. 예전 주소로 들어온 검색 유입·
// 외부 링크를 새 호스트로 영구 이전한다. lib/siteMetadata.ts의 MODA_URL과 같은 값이어야 한다
// (next.config는 TS를 import할 수 없어 값을 복제한다). 쿼리스트링은 Next가 그대로 넘긴다.
const MODA_URL = (
  process.env.NEXT_PUBLIC_MODA_URL?.trim() || "https://moda.xn--o39aj34ba393o94b.com"
).replace(/\/+$/, "");

// [예전 경로, 모다 쪽 경로]
const MODA_PATHS = [
  ["/detail/:path*", "/detail/:path*"],
  ["/blog/:path*", "/blog/:path*"],
  ["/notice/:path*", "/notice/:path*"],
  ["/mypage/:path*", "/mypage/:path*"],
  ["/resources", "/resources"],
  ["/introduce", "/introduce"],
  ["/guide", "/guide"],
  ["/upload", "/upload"],
  ["/pay", "/pay"],
  ["/login", "/login"],
  ["/register", "/register"],
  ["/rss.xml", "/rss.xml"],
  // 과거 이름들
  ["/mall", "/"],
  ["/mall/:path*", "/:path*"],
  ["/free-resources", "/resources"],
  ["/creator", "/resources"],
  ["/about", "/introduce"],
];

// 예전 홈(/)이 모다였다. 카테고리·정렬·가격 필터가 붙은 홈 주소는 모다 홈으로 보낸다.
const MODA_HOME_FILTER_KEYS = ["category", "sort", "price"];

const nextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.(?<host>.*)",
          },
        ],
        destination: "https://:host/:path*",
        permanent: true,
      },
      {
        // Vercel 기본 도메인으로 들어온 요청(검색 로봇 포함)을 정식 도메인으로 모아 중복 문서를 막는다.
        // 정식 도메인은 punycode로 적어야 host 매칭이 된다. /api/*는 제외한다 — 301은 POST를
        // GET으로 바꿔 유실시킨다.
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "gospelfix-ashy.vercel.app" }],
        destination: "https://xn--o39aj34ba393o94b.com/:path",
        permanent: true,
      },
      {
        // /layer는 에이전시 홈이 / 로 승격되며 사라졌다. /growth는 과거 이름이다.
        source: "/layer",
        destination: "/",
        permanent: true,
      },
      {
        source: "/growth/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/growth",
        destination: "/",
        permanent: true,
      },
      {
        // 문의하기(견적) 기능 삭제 후 남은 외부 링크를 홈으로 돌린다. 기능이 되살아날 수 있어
        // 브라우저에 캐시되는 영구 리다이렉트는 쓰지 않는다.
        source: "/quote/:path*",
        destination: "/",
        permanent: false,
      },
      ...MODA_PATHS.map(([source, destination]) => ({
        source,
        destination: `${MODA_URL}${destination}`,
        permanent: true,
      })),
      ...MODA_HOME_FILTER_KEYS.map((key) => ({
        source: "/",
        has: [{ type: "query", key }],
        destination: `${MODA_URL}/`,
        permanent: true,
      })),
    ];
  },
  transpilePackages: ["swiper"],
  images: {
    // Vercel Image Optimization이 402(Payment Required)를 반환해 임시로 비활성화함.
    // 결제수단 등록 후 재활성화 검토. remotePatterns는 그때를 위해 유지.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "i.vimeocdn.com",
      },
    ],
  },
  webpack: (config) => {
    config.cache = false;
    return config;
  },
};

export default nextConfig;
