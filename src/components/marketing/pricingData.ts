export type PricingTabKey = "build" | "care";

export interface PricingPlan {
  name: string;
  price: string;
  // 할인 전 정가. 값이 있으면 현재가 위에 취소선으로 보여준다 (실제 정가와 일치해야 한다)
  originalPrice?: string;
  // 정가 대비 할인 폭을 알려 주는 강조 문구 (예: "지금 50% 할인")
  discountLabel?: string;
  // 구축은 일회성, 유지보수는 1~2년 계약에 월 단위로 납부해서 단위 문구를 플랜에서 들고 있는다
  priceUnit: string;
  recommended?: boolean;
  // 선착순 같은 한정 판매 안내. 값이 있으면 이름 옆에 알약으로 표시한다
  badge?: string;
  // 구축 3단계를 한 문장으로 묶는 메시지
  tagline?: string;
  // 하위 플랜을 포함하는 상위 플랜에서 "무엇 + 추가분"인지 강조하는 문구
  includes?: string;
  // 값이 없는 항목은 카드에서 생략한다
  // 배열이면 항목마다 한 줄씩 표시한다
  // emphasis는 value 안에서 굵게 강조할 부분 문자열(문자열 value에만 적용)
  // extraEditPrices는 true면 마지막 줄 옆에 초과 수정 단가 팝업 버튼을 붙인다
  features: {
    label: string;
    value: string | string[];
    emphasis?: string;
    extraEditPrices?: boolean;
  }[];
}

export interface PricingTab {
  key: PricingTabKey;
  label: string;
  caption: string;
  // caption 안에서 형광펜으로 강조할 구간. caption에 그대로 들어 있어야 한다
  captionHighlight?: string;
  plans: PricingPlan[];
  // 탭 버튼 바로 아래, 카드 위에 눈에 띄게 붙이는 핵심 혜택 안내(호스팅 0원, 계약 할인 등)
  headline?: string;
  // 카드 아래에 작게 붙이는 기준 안내. 항목마다 한 줄씩 표시한다
  footnotes?: string[];
}

export interface ExtraEditPrice {
  type: string;
  price: string;
}

// 월 수정 횟수를 넘겼을 때의 건당 단가. 유지보수 카드 "수정" 항목의 단가 보기 팝업에서 보여준다
export const EXTRA_EDIT_PRICES: ExtraEditPrice[] = [
  { type: "텍스트·이미지 교체 (기본 1회 기준)", price: "3만 원" },
  { type: "레이아웃 조정·섹션 단위 수정", price: "5만 원~ (견적)" },
  { type: "긴급 수정 (당일 접수·우선 착수 · 텍스트·이미지 교체 기준)", price: "4만 5천 원" },
  { type: "신규 페이지·기능 추가", price: "별도 견적" },
];

export const PRICING_TABS: PricingTab[] = [
  {
    key: "build",
    label: "구축",
    caption: "일회성 비용이며, 지금 50% 할인은 선착순 10곳 한정입니다.",
    captionHighlight: "선착순 10곳 한정",
    headline: "월 호스팅 비용 0원",
    plans: [
      {
        name: "소규모 쇼핑몰/홈페이지",
        price: "50만",
        originalPrice: "100만",
        discountLabel: "지금 50% 할인",
        priceUnit: "원",
        badge: "선착순 10곳",
        tagline: "대표 상품만 모아 바로 주문받기",
        features: [
          {
            label: "방식",
            value: [
              "쇼핑몰 (동적 웹사이트 · DB)",
              "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
            ],
            emphasis: "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
          },
          { label: "범위", value: "대표 상품 소개 · 바로 주문받기" },
          { label: "호스팅", value: "월 0원" },
          { label: "수정", value: "2회 (초과 시 건당 추가)" },
        ],
      },
      {
        name: "브랜드 쇼핑몰/홈페이지",
        price: "80만",
        originalPrice: "160만",
        discountLabel: "지금 50% 할인",
        priceUnit: "원",
        recommended: true,
        badge: "선착순 10곳",
        tagline: "카테고리 분류 · 브랜드 소개, 기획전",
        features: [
          {
            label: "방식",
            value: [
              "쇼핑몰 (동적 웹사이트 · DB)",
              "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
            ],
            emphasis: "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
          },
          { label: "범위", value: "카테고리 분류 · 브랜드 소개 · 기획전" },
          { label: "호스팅", value: "월 0원" },
          { label: "수정", value: "2회 (초과 시 건당 추가)" },
        ],
      },
      {
        name: "맞춤형 쇼핑몰/홈페이지",
        price: "150만",
        originalPrice: "300만",
        discountLabel: "지금 50% 할인",
        priceUnit: "원",
        badge: "선착순 10곳",
        tagline: "정기배송, 회원 등급 · 기업과 병원까지",
        features: [
          {
            label: "방식",
            value: [
              "홈페이지·쇼핑몰 (동적 웹사이트 · DB)",
              "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
            ],
            emphasis: "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
          },
          { label: "범위", value: "정기배송 · 회원 등급 등 맞춤 기능, 기업·병원 홈페이지" },
          { label: "호스팅", value: "월 0원" },
          { label: "수정", value: "2회 (초과 시 건당 추가)" },
        ],
      },
    ],
  },
  {
    key: "care",
    label: "유지보수",
    caption: "1년 또는 2년 단위 계약으로 진행하며, 구축 비용과 별도입니다.",
    captionHighlight: "1년 또는 2년 단위 계약",
    headline:
      "2년 계약 시 아래 월 요금에서 10%가 추가 할인됩니다. (Care Basic 월 13.5만 원 / Standard 월 18만 원 / Plus 월 27만 원)",
    footnotes: [
      "구축 가격은 지금 50% 할인가이며, 유지보수에는 도메인 관리, 백업, 수정, 장애 대응이 플랜별로 포함됩니다. 호스팅 비용은 월 0원입니다.",
      "장애 대응 시간은 영업일 기준 접수 확인 시간이며, 해결 시간을 보장하는 것은 아닙니다.",
      "수정 1회는 텍스트·이미지 교체 기준입니다. 페이지 신규 제작이나 기능 추가는 별도 견적입니다.",
      "남은 수정 횟수와 소재 제작 건수는 다음 달로 이월되지 않습니다.",
      "월 수정 횟수를 넘는 추가 수정은 건당 단가로 청구되며, 작업 범위에 따라 견적이 달라질 수 있습니다. 긴급 수정은 당일 접수·우선 착수를 뜻하며 당일 처리를 보장하지는 않습니다.",
      "프로모션 콘텐츠 1건은 상세페이지 1페이지, 이벤트 페이지 1개, 배너·이미지 1종 기준이며, 초과 분량은 별도 견적입니다.",
    ],
    plans: [
      {
        name: "Care Basic",
        price: "15만",
        originalPrice: "30만",
        discountLabel: "15만 원 할인",
        priceUnit: "원 / 월",
        features: [
          { label: "포함", value: "도메인 관리" },
          { label: "관리", value: "SSL 인증서 갱신 · 정기 백업" },
          {
            label: "장애 대응",
            value: ["접수 순서대로 대응", "영업일 24시간 이내 접수 확인"],
          },
          {
            label: "수정",
            value: ["월 2회", "초과 시 건당 추가"],
            emphasis: "월",
            extraEditPrices: true,
          },
        ],
      },
      {
        name: "Care Standard",
        price: "20만",
        originalPrice: "40만",
        discountLabel: "20만 원 할인",
        priceUnit: "원 / 월",
        recommended: true,
        badge: "구축 고객 전용",
        includes: "Care Basic 전체 포함 +",
        features: [
          {
            label: "추가 포함",
            value: [
              "AI 검색용 브랜드 정보 세팅",
              "브랜드 가이드에 맞춘 프로모션 콘텐츠 디자인 월 1건",
              "(배너·SNS 이미지·이벤트 페이지·상세페이지 중 택 1)",
            ],
          },
          { label: "점검", value: ["접속 장애·오류 정기 점검", "월간 요약"] },
          {
            label: "장애 대응",
            value: ["우선 대응", "영업일 12시간 이내 접수 확인", "주문·결제 오류 우선 확인"],
          },
          {
            label: "수정",
            value: ["월 3회", "초과 시 건당 추가"],
            emphasis: "월",
            extraEditPrices: true,
          },
        ],
      },
      {
        name: "Care Plus",
        price: "30만",
        originalPrice: "60만",
        discountLabel: "30만 원 할인",
        priceUnit: "원 / 월",
        badge: "구축 고객 전용",
        includes: "Care Standard 전체 포함 +",
        features: [
          {
            label: "추가 포함",
            value: [
              "광고 통계 리포트",
              "광고소재·프로모션 콘텐츠 디자인 월 2건",
              "(Standard의 월 1건 포함)",
              "시즌별 기획전·신규 캠페인 페이지 제작 분기 1회",
              "AI(ChatGPT) 검색 언급 여부 월간 점검",
            ],
          },
          { label: "성과 점검", value: "월간 리포트 기반 개선 제안" },
          {
            label: "장애 대응",
            value: ["최우선 대응", "영업일 4시간 이내 접수 확인", "주문·결제 오류 최우선 확인"],
          },
          {
            label: "수정",
            value: ["월 5회", "초과 시 건당 추가"],
            emphasis: "월",
            extraEditPrices: true,
          },
        ],
      },
    ],
  },
];
