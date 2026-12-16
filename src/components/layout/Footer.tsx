"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import LegalDialogTrigger from "@/components/legal/LegalDialogTrigger";
import { MODA_URL } from "@/lib/siteMetadata";

// 소개·블로그·공지는 모다(서브도메인)로 옮겨졌다. 다른 호스트라 절대 URL로 연다.
const FOOTER_LINKS = [
  { href: `${MODA_URL}/introduce`, label: "서비스소개" },
  { href: `${MODA_URL}/blog`, label: "블로그" },
  { href: `${MODA_URL}/notice`, label: "공지사항" },
];

const FEED_LINKS = [{ href: "/sitemap.xml", label: "사이트맵" }];

// TODO: cms.api 연동 후 serverFetch로 조회한 값으로 교체
// [ ] 값은 확정 전 자리표시자다. 사이버몰 운영자 표시 항목이라 실제 값으로 채운 뒤 배포한다.
const BUSINESS_INFO = [
  { label: "상호", value: "가스펄픽스" },
  { label: "사업자 등록번호", value: "815-34-01726" },
  { label: "대표자명", value: "소윤호" },
  { label: "운영시간", value: "AM 09:00 - PM 18:00" },
  { label: "고객센터", value: "10:00 - 17:00" },
  { label: "통신판매업신고", value: "2026-GANGNAM-SEOUL-04440" },
  {
    label: "사업장 주소",
    value: "서울특별시 강남구 봉은사로 317, 논현동 2층 2432호(논현동, 아모제논현빌딩)",
  },
  { label: "이메일", value: "gospelfix.sys@gmail.com" },
  { label: "호스팅서비스 제공자", value: "Vercel Inc." },
];

export default function Footer() {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <footer className="hidden border-t border-gf-border bg-gf-white md:block">
      <div className="relative px-10">
        {/* 사업자 정보 패널 — 고정 바 위로 플로팅 */}
        {infoOpen && (
          <div className="absolute inset-x-0 bottom-full border-t border-gf-border bg-gf-white px-10 py-5 shadow-[0_-8px_16px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-gf-gray2">
              {BUSINESS_INFO.map((item) => (
                <span key={item.label}>
                  <span className="font-bold text-gf-gray1">{item.label}</span> {item.value}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-gf-gray2">
              © {new Date().getFullYear()} GOSPELFIX. All rights reserved.
            </p>
          </div>
        )}

        {/* 상단 바 — 브랜드 + 정보 토글 + 링크 */}
        <div className="flex h-[33px] flex-wrap items-center gap-x-5 gap-y-2 text-[11px]">
          <Link
            href="/"
            className="flex items-center gap-0.5 font-black tracking-[-0.03em] no-underline text-gf-black"
          >
            <span className="font-kr">GOSPEL</span>
            <span className="font-kr text-gf-orange">FIX</span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setInfoOpen((prev) => !prev)}
            aria-expanded={infoOpen}
            className="h-auto gap-1 rounded-none p-0 text-[11px] text-gf-gray2 hover:bg-transparent hover:text-gf-black aria-expanded:bg-transparent aria-expanded:text-gf-black"
          >
            사업자 정보
            {infoOpen ? (
              <ChevronUpIcon className="size-3.5" />
            ) : (
              <ChevronDownIcon className="size-3.5" />
            )}
          </Button>
          <span className="text-gf-border">|</span>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="no-underline text-gf-gray1 transition-colors hover:text-gf-black"
              >
                {link.label}
              </a>
            ))}
            <LegalDialogTrigger
              type="terms"
              className="text-gf-gray1 transition-colors hover:text-gf-black"
            >
              이용약관
            </LegalDialogTrigger>
            <LegalDialogTrigger
              type="privacy"
              className="text-gf-gray1 transition-colors hover:text-gf-black"
            >
              개인정보처리방침
            </LegalDialogTrigger>
            {/* XML 리소스라 Next 라우팅이 아닌 일반 a 태그로 새 탭에서 연다 */}
            {FEED_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline text-gf-gray1 transition-colors hover:text-gf-black"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
