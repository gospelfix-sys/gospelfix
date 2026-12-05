/** @type {import('next').NextConfig} */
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
        // GET으로 바꿔 유실시키고, vercel.app이 등록된 OAuth 콜백도 깨뜨릴 수 있다.
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "gospelfix-ashy.vercel.app" }],
        destination: "https://xn--o39aj34ba393o94b.com/:path",
        permanent: true,
      },
      {
        // 문의하기(견적) 기능 삭제 후 남은 외부 링크를 홈으로 돌린다. 기능이 되살아날 수 있어
        // 브라우저에 캐시되는 영구 리다이렉트는 쓰지 않는다.
        source: "/quote/:path*",
        destination: "/",
        permanent: false,
      },
      {
        // /about 페이지 삭제 후 남은 외부 링크·검색 색인을 서비스 소개로 돌린다. 되살아날 수 있어
        // 브라우저에 캐시되는 영구 리다이렉트는 쓰지 않는다.
        source: "/about",
        destination: "/introduce",
        permanent: false,
      },
      {
        source: "/mall",
        destination: "/",
        permanent: true,
      },
      {
        source: "/mall/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/free-resources",
        destination: "/resources",
        permanent: true,
      },
      {
        source: "/creator",
        destination: "/resources",
        permanent: true,
      },
      {
        source: "/growth",
        destination: "/layer",
        permanent: true,
      },
      {
        source: "/growth/:path*",
        destination: "/layer/:path*",
        permanent: true,
      },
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
