export type ChatStepId =
  | "target"
  | "site"
  | "response"
  | "branding"
  | "care"
  | "features"
  | "result"
  | "done";

export interface ChatOption {
  label: string;
}

export interface ChatStepConfig {
  id: ChatStepId;
  question: string;
  options: ChatOption[];
}

// site 단계의 두 선택지. 유지보수 단계에서 어떤 플랜을 보여줄지 이 답변으로 가른다
export const SITE_LABEL_BASIC = "정적 웹사이트 (베이직)";
export const SITE_LABEL_PRO = "동적 웹사이트·DB (프로)";

// 프로로 구축한 고객에게만 제공하는 유지보수 선택지
export const PRO_ONLY_CARE_LABELS = [
  "Care Standard (프로 전용 · 챗봇 답변 업데이트·문의 월간 요약)",
  "Care Plus (프로 전용 · 광고 통계 리포트·광고소재 제작·AI 검색 언급 여부 월간 점검)",
];

// 문의 내역 저장·결제처럼 DB가 있어야 하는 문의 응대 선택지
const PRO_ONLY_RESPONSE_LABELS = ["챗봇 24시간 + 문의 내역 확인", "챗봇 24시간 + 결제·쇼핑몰 기능"];

// 베이직(정적)을 고른 경우 숨기는 선택지 전체
export const PRO_ONLY_OPTION_LABELS = [...PRO_ONLY_RESPONSE_LABELS, ...PRO_ONLY_CARE_LABELS];

// 선택지 문구는 pricingData.ts의 가격표 항목(방식·범위·유지보수)과 같은
// 표현을 쓴다. 가격표를 고치면 여기도 함께 맞춘다. 중간 단계에서는 가격을 노출하지 않는다.
export const CHAT_STEPS: Record<
  "target" | "site" | "response" | "branding" | "care" | "features",
  ChatStepConfig
> = {
  target: {
    id: "target",
    question: "어떤 상황의 사업장이신가요?",
    options: [
      { label: "소개·문의용 홈페이지가 필요한 가게" },
      { label: "로그인·커뮤니티 등 DB 기능이 필요한 업체" },
      { label: "아직 잘 모르겠어요" },
    ],
  },
  site: {
    id: "site",
    question: "어떤 형태의 홈페이지를 생각하고 계세요?",
    options: [{ label: SITE_LABEL_BASIC }, { label: SITE_LABEL_PRO }],
  },
  response: {
    id: "response",
    question: "고객 문의는 어떻게 받고 싶으세요?",
    options: [
      { label: "카카오 채널 + 하단 고정 바" },
      { label: PRO_ONLY_RESPONSE_LABELS[0] },
      { label: PRO_ONLY_RESPONSE_LABELS[1] },
    ],
  },
  branding: {
    id: "branding",
    question: "브랜딩은 어느 정도까지 필요하세요?",
    options: [
      { label: "로고·컬러·폰트 간이 가이드" },
      { label: "로고 + 정식 브랜딩 가이드" },
      { label: "정식 브랜딩 가이드 + 광고소재 초기 세트" },
    ],
  },
  care: {
    id: "care",
    question: "제작 후 유지보수도 필요하신가요?",
    options: [
      { label: "Care Basic (호스팅·도메인·백업)" },
      { label: PRO_ONLY_CARE_LABELS[0] },
      { label: PRO_ONLY_CARE_LABELS[1] },
      { label: "필요 없어요" },
    ],
  },
  features: {
    id: "features",
    question: "함께 필요한 기능이 있다면 모두 선택해주세요.",
    options: [
      { label: "관리자 화면" },
      { label: "광고·유입 통계 리포트" },
      { label: "광고소재 제작" },
      { label: "잘 모르겠어요" },
      { label: "필요 없어요" },
    ],
  },
};

// "features" 단계는 다중 선택이다. 이 두 라벨은 구체적 기능 선택과 양립할 수 없는
// 단독 선택지라 — 하나를 고르면 나머지 선택(구체적 기능 포함)이 모두 해제된다.
export const EXCLUSIVE_FEATURE_LABELS = ["잘 모르겠어요", "필요 없어요"];

export function getNextStep(current: ChatStepId): ChatStepId {
  switch (current) {
    case "target":
      return "site";
    case "site":
      return "response";
    case "response":
      return "branding";
    case "branding":
      return "care";
    case "care":
      return "features";
    case "features":
      return "result";
    case "result":
      return "done";
    case "done":
      return "done";
  }
}
