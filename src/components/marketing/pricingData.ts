export type PricingTabKey = "build" | "care";

export interface PricingPlan {
  name: string;
  price: string;
  // 구축은 일회성, 유지보수는 월 구독이라 단위 문구를 플랜에서 들고 있는다
  priceUnit: string;
  recommended?: boolean;
  // 오픈 특가 같은 한정 판매 안내. 값이 있으면 이름 옆에 알약으로 표시한다
  badge?: string;
  // 구축 3단계를 한 문장으로 묶는 메시지
  tagline?: string;
  // 하위 플랜을 포함하는 상위 플랜에서 "무엇 + 추가분"인지 강조하는 문구
  includes?: string;
  // 값이 없는 항목은 카드에서 생략한다
  // 배열이면 항목마다 한 줄씩 표시한다
  // emphasis는 value 안에서 굵게 강조할 부분 문자열(문자열 value에만 적용)
  features: { label: string; value: string | string[]; emphasis?: string }[];
}

export interface PricingTab {
  key: PricingTabKey;
  label: string;
  caption: string;
  // caption 안에서 형광펜으로 강조할 구간. caption에 그대로 들어 있어야 한다
  captionHighlight?: string;
  plans: PricingPlan[];
}

export const PRICING_TABS: PricingTab[] = [
  {
    key: "build",
    label: "구축",
    caption: "일회성 비용이며, 오픈 특가는 선착순 10곳 한정입니다.",
    captionHighlight: "선착순 10곳 한정",
    plans: [
      {
        name: "베이직",
        price: "10만",
        priceUnit: "원",
        badge: "오픈 특가 · 선착순 10곳",
        tagline: "만든 그대로 보여주는 홈페이지",
        features: [
          { label: "방식", value: "정적 웹사이트" },
          { label: "범위", value: "소개 · 문의 · 랜딩페이지" },
          { label: "제외", value: "DB, 로그인 기능 없음" },
        ],
      },
      {
        name: "프로",
        price: "20만",
        priceUnit: "원",
        recommended: true,
        badge: "오픈 특가 · 선착순 10곳",
        tagline: "방문자 데이터를 저장하고 관리합니다.",
        features: [
          { label: "방식", value: "동적 웹사이트 · DB" },
          { label: "범위", value: "소개 · 문의 · 랜딩페이지 +" },
          { label: "추가 기능", value: "로그인, 커뮤니티, 댓글, 쇼핑몰 등 DB 기반 기능 구현 가능" },
        ],
      },
    ],
  },
  {
    key: "care",
    label: "유지보수",
    caption: "월 구독이며 구축 비용과 별도입니다.",
    plans: [
      {
        name: "Care Basic",
        price: "8만",
        priceUnit: "원 / 월",
        features: [
          { label: "포함", value: "호스팅·도메인 관리" },
          { label: "관리", value: "SSL 인증서 갱신 · 정기 백업" },
          { label: "장애 대응", value: "접수 순서대로 대응" },
          { label: "수정", value: "월 1회", emphasis: "월" },
        ],
      },
      {
        name: "Care Standard",
        price: "12만",
        priceUnit: "원 / 월",
        recommended: true,
        badge: "프로 구축 고객 전용",
        includes: "Care Basic 전체 포함 +",
        features: [
          {
            label: "추가 포함",
            value: ["챗봇 답변 내용 업데이트", "문의·예약 현황 월간 요약"],
          },
          { label: "점검", value: "접속 장애·오류 정기 점검" },
          { label: "장애 대응", value: "우선 대응" },
          { label: "수정", value: "월 3회", emphasis: "월" },
        ],
      },
      {
        name: "Care Plus",
        price: "20만",
        priceUnit: "원 / 월",
        badge: "프로 구축 고객 전용",
        includes: "Care Standard 전체 포함 +",
        features: [
          {
            label: "추가 포함",
            value: [
              "광고 통계 리포트",
              "광고소재 제작 (월 횟수는 상담 후 결정)",
              "AI 검색 언급 여부 월간 점검",
            ],
          },
          { label: "성과 점검", value: "월간 리포트 기반 개선 제안" },
          { label: "장애 대응", value: "최우선 대응" },
          { label: "수정", value: "월 5회", emphasis: "월" },
        ],
      },
    ],
  },
];
