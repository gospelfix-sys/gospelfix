// /layer 페이지 섹션 카피. 수치·약속은 pricingData.ts에 실제로 있는 사실만 근거로 쓴다.
// 가격표(pricingData.ts)를 고치면 이 파일의 수치도 함께 맞춘다.

export interface LayerFeatureItem {
  keyword: string;
  description: string;
}

export const LAYER_FEATURES: LayerFeatureItem[] = [
  {
    keyword: "10만 원~",
    description: "오픈 특가로 선착순 10곳께만 진행합니다. 모든 가격은 세전(부가세 별도)입니다.",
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
}

export const LAYER_COMPARE_ROWS: LayerCompareRow[] = [
  {
    label: "가격",
    generic: "홈페이지 하나에 수백만 원\n수정할 때마다 10만 원은 기본",
    gospelfix: "오픈 특가 베이직 10만 원·프로 20만 원(세전)을 사전 공개",
  },
  {
    label: "퍼널 및 카피라이팅 기획",
    generic: "별도 비용 또는 없음",
    gospelfix: "포함",
  },
  {
    label: "도메인·호스팅 연결",
    generic: "별도 비용",
    gospelfix: "무료",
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
    description: "정적·동적 방식과 소개·문의·랜딩페이지 범위를 계약 전에 안내합니다.",
  },
  {
    title: "특가 조건 공개",
    description: "오픈 특가는 선착순 10곳 한정이며, 이후 가격은 오를 수 있습니다.",
    highlight: "선착순 10곳 한정",
  },
  {
    title: "유지보수 플랜 선택",
    description:
      "구축 후 Care Basic·Standard·Plus 중 필요한 플랜을 선택해 1년 또는 2년 단위로 계약합니다. Standard·Plus는 프로 구축 고객 전용입니다.",
  },
];

export interface LayerFaqItem {
  question: string;
  answer: string;
}

export const LAYER_FAQ_ITEMS: LayerFaqItem[] = [
  {
    question: "왜 10만 원인가요?",
    answer:
      "신규 서비스 런칭과 대표 포트폴리오 확보를 위해 선착순 10분께만 최저시급 수준의 정찰제로 진행합니다. 포트폴리오가 쌓이면 가격은 오를 수 있습니다.",
  },
  {
    question: "정적 웹사이트와 동적 웹사이트는 뭐가 다른가요?",
    answer:
      "정적 웹사이트는 만든 그대로 보여주는 홈페이지입니다. 동적 웹사이트는 DB를 연결해 방문자 데이터를 저장하고, 로그인·커뮤니티·댓글 같은 기능을 넣을 수 있습니다. 베이직은 정적, 프로는 동적입니다.",
  },
  {
    question: "가격은 어떻게 구성되어 있나요?",
    answer:
      "구축은 일회성 비용으로 오픈 특가 베이직 10만 원, 프로 20만 원입니다. 유지보수는 Care Basic 월 15만 원, Standard 월 20만 원, Plus 월 30만 원이며 1년 또는 2년 단위 계약으로 진행하며, 2년 계약 시 월 요금이 10% 할인됩니다. 모든 가격은 세전(부가세 별도)입니다.",
  },
  {
    question: "유지보수는 구축 비용에 포함되나요?",
    answer:
      "아니요, 유지보수는 1년 또는 2년 단위 계약이며 구축 비용과 별도입니다. 구축 후 필요한 Care 플랜을 선택하실 수 있으며, Care Standard와 Care Plus는 프로로 구축하신 분께만 제공됩니다.",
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

// 오픈 특가 선착순 현황. 접수가 차면 remaining만 고친다 (실시간 집계가 아니라 수동 관리 값)
export const LAYER_OPEN_SPECIAL = {
  total: 10,
  remaining: 7,
};
