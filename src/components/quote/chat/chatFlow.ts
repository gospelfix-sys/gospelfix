export type ChatStepId =
  | "target"
  | "site"
  | "response"
  | "branding"
  | "care"
  | "features"
  | "budget"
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

// target 단계에서 브랜딩 디자인만 고른 경우. 홈페이지 관련 질문(형태·문의 응대·유지보수·기능)은 건너뛴다
export const TARGET_LABEL_BRANDING_ONLY = "브랜딩 디자인만 필요해요 (CI 로고·목업·배너·광고소재)";

// 브랜딩과 홈페이지를 함께 고른 경우. 접수 카테고리를 둘 다 붙이는 기준이다
export const TARGET_LABEL_BOTH = "브랜딩부터 홈페이지까지 한 번에 필요해요";

// site 단계의 두 선택지. 유지보수 단계에서 어떤 플랜을 보여줄지 이 답변으로 가른다
export const SITE_LABEL_BASIC = "소개·문의만 받는 간단한 홈페이지 (베이직)";
export const SITE_LABEL_PRO = "로그인·게시판 등 기능이 있는 홈페이지 (프로)";
export const SITE_LABEL_SHOP = "상품을 판매하는 쇼핑몰 (프로)";
export const SITE_LABEL_NONE = "홈페이지는 필요 없어요";

// 브랜딩 전용이거나 홈페이지가 필요 없다고 답한 경우 — 문의 응대·유지보수·기능 질문을 건너뛴다
export function skipsHomepageSteps(answers: {
  target: string | null;
  site: string | null;
}): boolean {
  return answers.target === TARGET_LABEL_BRANDING_ONLY || answers.site === SITE_LABEL_NONE;
}

// 프로로 구축한 고객에게만 제공하는 유지보수 선택지
export const PRO_ONLY_CARE_LABELS = [
  "Care Standard (프로 전용 · AI 검색용 브랜드 정보 세팅·월간 요약·프로모션 콘텐츠 디자인 월 1건·주문/결제 오류 우선 확인)",
  "Care Plus (프로 전용 · 광고 통계 리포트·광고소재·프로모션 콘텐츠 디자인 월 2건·시즌별 기획전·신규 캠페인 페이지 제작 분기 1회·AI(ChatGPT) 검색 언급 여부 월간 점검·주문/결제 오류 최우선 확인)",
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
    question: "어떤 서비스가 필요하신가요?",
    options: [
      { label: TARGET_LABEL_BRANDING_ONLY },
      { label: "홈페이지·쇼핑몰이 필요해요 (예약 챗봇·알림·예약관리)" },
      { label: TARGET_LABEL_BOTH },
      { label: "아직 잘 모르겠어요" },
    ],
  },
  site: {
    id: "site",
    question: "어떤 형태의 홈페이지를 생각하고 계세요?",
    options: [
      { label: SITE_LABEL_BASIC },
      { label: SITE_LABEL_PRO },
      { label: SITE_LABEL_SHOP },
      { label: SITE_LABEL_NONE },
    ],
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

// 예산은 선택지가 아니라 숫자 입력이라 CHAT_STEPS에 넣지 않고 따로 둔다
export const BUDGET_QUESTION = "예산은 어느 정도로 생각하고 계세요?";
export const BUDGET_SKIP_LABEL = "아직 잘 모르겠어요";

// 입력 단위는 만원이다. DB 컬럼(integer)이 담을 수 있는 범위 안에서 10억원까지만 받는다
export const BUDGET_MAX_MAN_WON = 100_000;
export const WON_PER_MAN_WON = 10_000;

export function getStepQuestion(step: Exclude<ChatStepId, "result" | "done">): string {
  return step === "budget" ? BUDGET_QUESTION : CHAT_STEPS[step].question;
}

// "features" 단계는 다중 선택이다. 이 두 라벨은 구체적 기능 선택과 양립할 수 없는
// 단독 선택지라 — 하나를 고르면 나머지 선택(구체적 기능 포함)이 모두 해제된다.
export const EXCLUSIVE_FEATURE_LABELS = ["잘 모르겠어요", "필요 없어요"];

// answers를 넘기면 홈페이지가 필요 없는 경우 site·response를 건너뛰고, branding 다음에 바로 예산으로 간다
export function getNextStep(
  current: ChatStepId,
  answers?: { target: string | null; site: string | null },
): ChatStepId {
  switch (current) {
    case "target":
      return answers?.target === TARGET_LABEL_BRANDING_ONLY ? "branding" : "site";
    case "site":
      return answers?.site === SITE_LABEL_NONE ? "branding" : "response";
    case "response":
      return "branding";
    case "branding":
      return answers && skipsHomepageSteps(answers) ? "budget" : "care";
    case "care":
      return "features";
    case "features":
      return "budget";
    case "budget":
      return "result";
    case "result":
      return "done";
    case "done":
      return "done";
  }
}
