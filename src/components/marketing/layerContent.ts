// 홈(/) 페이지 섹션 카피. 수치·약속은 pricingData.ts에 실제로 있는 사실만 근거로 쓴다.
// 가격표(pricingData.ts)를 고치면 이 파일의 수치도 함께 맞춘다.

export interface LayerFeatureItem {
  keyword: string;
  description: string;
}

export const LAYER_FEATURES: LayerFeatureItem[] = [
  {
    keyword: "50만 원~",
    description:
      "지금 50% 할인으로 선착순 10곳께만 진행합니다. 모든 가격은 세전(부가세 별도)입니다.",
  },
  {
    keyword: "정찰제",
    description: "구축·유지보수 가격을 처음부터 공개합니다.",
  },
  {
    keyword: "한 번에",
    description: "홈페이지 제작부터 유지보수 플랜까지 한 곳에서 이어서 진행합니다.",
  },
];

export interface LayerCompareRow {
  label: string;
  generic: string;
  gospelfix: string;
  // 표의 핵심 메시지라 가스펄픽스 칸을 크고 굵게 보여줄 행
  emphasized?: boolean;
}

export const LAYER_COMPARE_ROWS: LayerCompareRow[] = [
  {
    label: "가격",
    generic: "홈페이지 하나에 수백만 원\n수정할 때마다 10만 원은 기본",
    gospelfix:
      "지금 50% 할인 · 소규모 쇼핑몰/홈페이지 50만 원·브랜드 쇼핑몰/홈페이지 80만 원·맞춤형 쇼핑몰/홈페이지 150만 원(세전)을 사전 공개",
    emphasized: true,
  },
  {
    label: "브랜드 아이덴티티",
    generic: "업체마다 다름",
    gospelfix: "고유한 브랜드 아이덴티티를 정의하고 녹여냅니다",
    emphasized: true,
  },
  {
    label: "퍼널 및 카피라이팅 기획",
    generic: "별도 비용 또는 없음",
    gospelfix: "포함",
  },
  {
    label: "도메인·호스팅 연결",
    generic: "별도 비용",
    gospelfix: "월 호스팅 비용 0원 · 연결 무료",
  },
];

export const LAYER_QUALITY_POINTS: string[] = [
  "브랜딩 톤에 맞춘 일관된 디자인",
  "모바일 화면에 맞춘 구성",
  "챗봇으로 상담을 신청받는 문의 동선",
];

export interface LayerIncludedItem {
  title: string;
  description: string;
  // 카드 상단 알약. 모든 항목이 무료 제공이라 "무료"를 단다
  tag: string;
}

// 모든 패키지에 공통으로 무료 제공하는 항목
export const LAYER_INCLUDED_ITEMS: LayerIncludedItem[] = [
  {
    title: "도메인 연결",
    description: "연결·세팅 무료",
    tag: "무료",
  },
  {
    title: "호스팅 연결",
    description: "연결·세팅 무료",
    tag: "무료",
  },
  {
    title: "SEO",
    description: "무료 제공 · 서치콘솔 등록 포함",
    tag: "무료",
  },
  {
    title: "네이버 서치어드바이저",
    description: "등록 무료",
    tag: "무료",
  },
  {
    title: "데이터 분석 세팅",
    description: "GA4 · 앰플리튜드 · 믹스패널",
    tag: "무료",
  },
  {
    title: "소유권 · 소스코드",
    description: "제작물 전부 고객님 소유",
    tag: "무료",
  },
  {
    title: "관리자 페이지",
    description: "제공",
    tag: "무료",
  },
];

export interface LayerPromiseItem {
  title: string;
  description: string;
  // description 안에서 형광펜으로 강조할 구간. description에 그대로 들어 있어야 한다
  highlight?: string;
}

export const LAYER_PROMISE_ITEMS: LayerPromiseItem[] = [
  {
    title: "가격 사전 공개",
    description: "구축·유지보수 가격을 모두 공개하며, 표기 가격은 세전(부가세 별도)입니다.",
  },
  {
    title: "범위 사전 안내",
    description: "플랜별 제작 범위를 계약 전에 안내합니다.",
  },
  {
    title: "특가 조건 공개",
    description: "지금 50% 할인은 선착순 10곳 한정이며, 이후 가격은 오를 수 있습니다.",
    highlight: "선착순 10곳 한정",
  },
  {
    title: "유지보수 플랜 선택",
    description:
      "구축 후 Care Basic·Standard·Plus 중 필요한 플랜을 선택해 1년 또는 2년 단위로 계약합니다. Standard·Plus는 구축 고객 전용입니다.",
  },
];

export interface LayerFaqItem {
  question: string;
  answer: string;
}

export const LAYER_FAQ_ITEMS: LayerFaqItem[] = [
  {
    question: "왜 50% 할인인가요?",
    answer:
      "신규 서비스 런칭과 대표 포트폴리오 확보를 위해 선착순 10분께만 정가의 50% 할인가로 진행합니다. 포트폴리오가 쌓이면 가격은 오를 수 있습니다.",
  },
  {
    question: "어떤 플랜을 고르면 되나요?",
    answer:
      "대표 상품만 모아 바로 주문받으려면 소규모 쇼핑몰/홈페이지, 카테고리 분류·브랜드 소개·기획전이 필요하면 브랜드 쇼핑몰/홈페이지, 정기배송·회원 등급 같은 맞춤 기능이나 기업·병원 홈페이지가 필요하면 맞춤형 쇼핑몰/홈페이지를 선택하세요.",
  },
  {
    question: "가격은 어떻게 구성되어 있나요?",
    answer:
      "구축은 일회성 비용으로 지금 50% 할인가 기준 소규모 쇼핑몰/홈페이지 50만 원(정가 100만 원), 브랜드 쇼핑몰/홈페이지 80만 원(정가 160만 원), 맞춤형 쇼핑몰/홈페이지 150만 원(정가 300만 원)이며 월 호스팅 비용은 0원입니다. 유지보수는 Care Basic 월 15만 원, Standard 월 20만 원, Plus 월 30만 원이며 1년 또는 2년 단위 계약으로 진행하며, 2년 계약 시 월 요금이 10% 할인됩니다. 모든 가격은 세전(부가세 별도)입니다.",
  },
  {
    question: "유지보수는 구축 비용에 포함되나요?",
    answer:
      "아니요, 유지보수는 1년 또는 2년 단위 계약이며 구축 비용과 별도입니다. 구축 후 필요한 Care 플랜을 선택하실 수 있으며, Care Standard와 Care Plus는 구축하신 분께만 제공됩니다.",
  },
  {
    question: "유지보수의 '수정 1회'는 어디까지인가요?",
    answer:
      "텍스트·이미지 교체 기준으로 1회를 셉니다. 페이지 신규 제작이나 기능 추가는 별도 견적이며, 남은 수정 횟수와 소재 제작 건수는 다음 달로 이월되지 않습니다.",
  },
  {
    question: "상담이나 견적은 어떻게 받나요?",
    answer:
      "견적 챗봇에서 몇 가지 질문에 답하고 이름과 연락처를 남기면 상담을 신청할 수 있습니다. 화면의 '챗봇으로 상담신청' 버튼을 눌러 시작해 주세요.",
  },
];

// 고객 후기 섹션 id. 서버 컴포넌트(LayerTestimonials)와 클라이언트(LayerFloatingCta)가 함께 쓰므로
// "use client" 파일이 아닌 이곳에 둔다. 플로팅 바는 이 섹션이 보이는 동안 후기를 가리지 않게 숨는다
export const LAYER_TESTIMONIALS_ID = "layer-testimonials";

export interface LayerTestimonial {
  company: string;
  // 가운데 글자를 *로 가린 대표 이름
  maskedName: string;
  role: string;
  quote: string;
  // 카드 상단 사진 (0~2장). 가로 띠로 잘리므로 로고가 가운데 있는 포스터형은 focus "center", 기본은 윗부분
  images?: { src: string; alt: string; focus?: "top" | "center" }[];
  // 방문 정보 한 줄에 구분자로 이어 보여줄 작업 분야 (날짜·수치·성과는 쓰지 않는다)
  visitInfo?: string[];
  // 후기 내용에 근거한 키워드 칩 (2~3개)
  keywords: string[];
}

// 주의: 아래 문구는 초안이다. 실제 고객 확인·게시 동의를 받은 뒤 문구를 확정/교체해야 하며,
// 확정 전에는 배포하지 않는다. (허위·기만 후기 게시는 표시광고법 위반 소지)
// 이미지·방문 정보·키워드 칩도 후기 본문과 마찬가지로 고객 확인 대상이다.
// 작업 경험(소통·일정·결과물·수정 대응)만 쓰고, 수치 성과나 노출·결과 보장 표현은 쓰지 않는다.
export const LAYER_TESTIMONIALS: LayerTestimonial[] = [
  {
    company: "고품격대패",
    maskedName: "양*성",
    role: "대표",
    quote:
      "처음 요청드린 내용을 꼼꼼하게 정리해서 확인해 주셔서 소통이 편했습니다. 약속한 일정에 맞춰 결과물을 받아볼 수 있었고, 완성된 홈페이지도 만족스럽습니다. 업종 특성을 이해하고 제안해 주셔서 저희가 놓친 부분까지 챙길 수 있었습니다.",
    images: [
      {
        src: "/portfolio/gopoomgyeok-thumb.webp",
        alt: "고품격대패 홈페이지 작업 화면",
        focus: "center",
      },
    ],
    visitInfo: ["홈페이지 제작"],
    keywords: ["소통이 편해요", "일정을 잘 지켜요", "결과물이 만족스러워요"],
  },
  {
    company: "예작음악 신문사",
    maskedName: "김*은",
    role: "대표",
    quote:
      "수정 요청에도 꼼꼼하게 대응해 주셔서 믿고 맡길 수 있었습니다. 저희가 말로 설명하기 어려웠던 분위기까지 잘 살려 주셔서 결과물이 만족스럽습니다. 작업 방향도 미리 공유해 주셔서 진행 상황을 늘 알 수 있었습니다.",
    images: [
      {
        src: "/portfolio/yezakeumak-thumb.webp",
        alt: "예작음악 신문사 홈페이지 작업 화면",
        focus: "center",
      },
    ],
    visitInfo: ["홈페이지 제작"],
    keywords: ["수정 대응이 꼼꼼해요", "분위기를 잘 살려요"],
  },
  {
    company: "디어틴트산타",
    maskedName: "소*호",
    role: "대표",
    quote:
      "진행 과정을 중간중간 공유해 주셔서 불안하지 않았습니다. 결과물이 기대했던 느낌과 잘 맞아서 만족하고, 다음에 필요한 작업이 생기면 다시 의뢰할 생각입니다. 브랜드 분위기를 살리면서도 보기 편하게 구성해 주신 점이 특히 좋았습니다.",
    images: [
      {
        src: "/portfolio/deartintsanta-thumb.webp",
        alt: "디어틴트산타 쇼핑몰 메인 화면",
        focus: "center",
      },
    ],
    visitInfo: ["쇼핑몰 제작"],
    keywords: ["진행 공유가 잘돼요", "결과물이 만족스러워요", "재의뢰하고 싶어요"],
  },
  {
    company: "부터",
    maskedName: "백*진",
    role: "대표",
    quote:
      "일정도 잘 지켜 주셨고 궁금한 점은 바로바로 답해 주셔서 편하게 진행했습니다. 처음 해 보는 작업이라 걱정이 많았는데 차근차근 안내해 주셔서 안심하고 맡길 수 있었습니다. 다만 전문 용어는 조금 더 쉽게 풀어 설명해 주셨으면 하는 아쉬움이 있었습니다.",
    images: [
      {
        src: "/portfolio/buter-thumb.webp",
        alt: "부터 쇼핑몰 메인 화면",
        focus: "center",
      },
    ],
    visitInfo: ["쇼핑몰 제작"],
    keywords: ["일정을 잘 지켜요", "답변이 빨라요", "차근차근 안내해요"],
  },
];

// 오픈 특가 선착순 현황. 접수가 차면 remaining만 고친다 (실시간 집계가 아니라 수동 관리 값)
export const LAYER_OPEN_SPECIAL = {
  total: 10,
  remaining: 6,
};
