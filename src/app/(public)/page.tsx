import type { Metadata } from "next";
import Link from "next/link";
import { HeroIntroLayer } from "@/components/marketing/hero/HeroIntroLayer";
import { HeroRollingWord } from "@/components/marketing/hero/HeroRollingWord";
import { HeroShowcase } from "@/components/marketing/hero/HeroShowcase";
import { LayerClosingCta } from "@/components/marketing/LayerClosingCta";
import { LayerCompare } from "@/components/marketing/LayerCompare";
import { LayerFaq } from "@/components/marketing/LayerFaq";
import { LayerFeatures } from "@/components/marketing/LayerFeatures";
import { LayerFloatingCta } from "@/components/marketing/LayerFloatingCta";
import { LayerIncluded } from "@/components/marketing/LayerIncluded";
import { LayerPromise } from "@/components/marketing/LayerPromise";
import { LayerQuality } from "@/components/marketing/LayerQuality";
import { LayerTestimonials } from "@/components/marketing/LayerTestimonials";
import { SnowEffect } from "@/components/marketing/SnowEffect";
import { PricingSection } from "@/components/marketing/PricingSection";
import PortfolioSwiper from "@/components/marketing/PortfolioSwiper";
import { serverFetch } from "@/lib/serverFetch";
import { sanitizeContentHtml } from "@/lib/sanitizeHtml";
import { SITE_DESCRIPTION } from "@/lib/siteMetadata";
import type { PortfolioListItem } from "@/types/portfolio.types";

export const metadata: Metadata = {
  // 네이버에서 "가스펄픽스"로 검색하는 사람이 많아 한글 브랜드명을 제목 앞에 둔다
  title: "가스펄픽스 GOSPELFIX | 공식홈페이지",
  description: SITE_DESCRIPTION,
};

// 히어로 알약 안에서 순서대로 롤링되는 단어. 가장 긴 단어 기준으로 알약 너비가 정해진다
const HERO_ROLLING_WORDS = [
  "CI 로고",
  "MOCKUP",
  "배너",
  "상세페이지",
  "광고소재",
  "챗봇",
  "알림",
  "예약관리",
  "홈페이지",
  "쇼핑몰",
  "AI검색",
] as const;

export default async function OfficialHomePage() {
  const rawPortfolios = await serverFetch<PortfolioListItem[]>("/api/portfolios");
  const portfolios = rawPortfolios.map((item) => ({
    ...item,
    // CMS 본문의 "[<a>SERVICE</a>]" 대괄호는 링크를 버튼으로 보여주는 지금 디자인에 불필요해 걷어낸다
    description: item.description
      ? sanitizeContentHtml(item.description).replace(/\[\s*(<a\b[^>]*>.*?<\/a>)\s*\]/g, "$1")
      : item.description,
  }));

  return (
    <div className="flex flex-col">
      {/* 히어로 — 화면 높이(100svh)를 꽉 채운다. 배경 쇼케이스는 그 안에서 잘리고 스크롤과 함께 올라간다 */}
      <section className="relative h-svh">
        <HeroShowcase />

        {/* 텍스트 레이어: 히어로 전체에 겹친다(오버레이·스크롤 페이드 포함) */}
        <HeroIntroLayer>
          {/* 배지 — data-snow-surface: 윗면에 눈이 쌓이는 표면(SnowEffect) */}
          <div
            data-snow-surface
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gf-white border border-gf-border text-gf-black text-sm font-bold shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-gf-orange shrink-0" />
            GOSPELFIX 브랜딩부터 챗봇 홈페이지까지
          </div>

          {/* 헤드라인 */}
          <h1 className="text-6xl sm:text-8xl font-black tracking-tight text-gf-white leading-none uppercase">
            브랜딩부터
            <br />
            온라인까지
            <br />
            <HeroRollingWord words={HERO_ROLLING_WORDS} />
            <br />한 번에.
          </h1>

          {/* 설명 */}
          <div className="flex flex-col items-center">
            {/* 두 문단 공통: text-balance로 줄 길이를 고르게 하고 break-keep으로 한글 단어 중간 끊김을 막는다.
                "드립니다."만 홀로 남는 줄바꿈을 방지하기 위함 */}
            <p className="text-gf-white text-base font-bold text-center text-balance break-keep">
              로고·목업·배너·광고소재부터 예약 챗봇이 달린 홈페이지·쇼핑몰까지
            </p>
            <p className="text-gf-white leading-relaxed text-center text-balance break-keep sm:whitespace-nowrap">
              사업에서 필요한 요소들 GOSPELFIX 함께 만들어 드립니다.
            </p>
          </div>

          {/* 버튼 */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="#pricing"
              data-snow-surface
              className="px-7 py-3.5 rounded-full border border-gf-orange text-gf-orange text-sm font-bold no-underline flex items-center justify-center backdrop-blur-md"
            >
              솔루션 보기
            </Link>
          </div>
        </HeroIntroLayer>
      </section>

      {/* 핵심 특징 */}
      <LayerFeatures />

      {/* 일반 제작업체 vs 가스펄픽스 */}
      <LayerCompare />

      {/* 퀄리티 자기증명 */}
      <LayerQuality />

      {/* 포트폴리오 */}
      <section className="pt-20 pb-24 bg-gf-white overflow-hidden">
        {portfolios.length > 0 ? (
          <PortfolioSwiper portfolios={portfolios} />
        ) : (
          <p className="px-6 text-gf-gray2 text-sm">준비 중입니다.</p>
        )}
      </section>

      {/* 고객 만족도 후기 */}
      <LayerTestimonials />

      {/* 가격 — 구축/유지보수 탭 */}
      <PricingSection />

      {/* 구축 플랜 포함 항목 */}
      <LayerIncluded />

      {/* 약속 */}
      <LayerPromise />

      {/* 자주 묻는 질문 */}
      <LayerFaq />

      {/* 마감 CTA */}
      <LayerClosingCta />
      <LayerFloatingCta />

      {/* 홈에만 띄우는 눈 내림·쌓임 효과 */}
      <SnowEffect />
    </div>
  );
}
