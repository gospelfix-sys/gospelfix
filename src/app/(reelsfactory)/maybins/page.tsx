import type { Metadata } from "next";
import MaybinsPage from "@/components/reelsfactory/MaybinsPage";

export const metadata: Metadata = {
  title: "소윤호 | 이커머스 웹디자이너 포트폴리오",
  description:
    "상품이 팔리는 화면을 AI로 빠르게 만드는 이커머스 웹디자이너 소윤호의 포트폴리오입니다.",
  // 링크로만 공유하는 개인 연습작이라 검색 노출을 막는다
  robots: { index: false, follow: false },
};

// 콘텐츠가 정적이고 cms.api를 호출하지 않아 force-dynamic이 필요 없다
export default function MaybinsRoute() {
  return <MaybinsPage />;
}
