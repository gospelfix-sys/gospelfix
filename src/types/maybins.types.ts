/** 섹션에 넣는 이미지 한 장. next/image가 레이아웃 시프트 없이 비율을 잡도록 원본 픽셀 크기를 적는다 */
export interface MaybinsImage {
  /** public 기준 경로 */
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** AI 작업 단계 한 칸 */
export interface AiWorkStep {
  title: string;
  description: string;
}

/** 검수 기준 한 항목 */
export interface ReviewCriterion {
  label: string;
  description: string;
}

/** 작업 시간 비교. before와 after가 모두 채워져야 그린다 */
export interface TimeComparison {
  /** 기존 방식 라벨 (예: "기존 방식") */
  beforeLabel: string;
  /** 기존 방식 소요 시간 표기 */
  before: string;
  afterLabel: string;
  after: string;
  /** 그래프 막대 길이용 기존 방식 소요 분. 둘 다 0보다 커야 그래프로 그리고, 아니면 글자 카드로 대신한다 */
  beforeMinutes?: number;
  /** 그래프 막대 길이용 AI 활용 후 소요 분 */
  afterMinutes?: number;
  /** 어떤 작업을 기준으로 잰 값인지 설명 */
  note: string;
  /** 기준이 된 작업물. 설명 옆에 썸네일로 놓고, 누르면 원본을 연다. 없으면 그리지 않는다 */
  image?: MaybinsImage;
}

/** AI 적용 전후 이미지 한 쌍. 두 이미지는 같은 비율이어야 나란히 놓인다 */
export interface BeforeAfterPair {
  caption: string;
  before: MaybinsImage;
  after: MaybinsImage;
}

export interface AiWorkContent {
  intro: string[];
  /** 실제로 쓴 AI 툴만 적는다 */
  tools: string[];
  steps: AiWorkStep[];
  timeComparison: TimeComparison;
  pairs: BeforeAfterPair[];
  reviewCriteria: ReviewCriterion[];
}

/** 상세페이지 연습작 이미지. 긴 세로 이미지라 한 장씩 보여준다 */
export interface DetailPracticeShot extends MaybinsImage {
  caption: string;
}

export interface DetailPageContent {
  /** 연습작 제목 */
  title: string;
  /** 이미지 출처 표기 (예: 직접 촬영, AI 생성 샘플 등). 비어 있으면 그리지 않는다 */
  imageSource: string;
  practiceShots: DetailPracticeShot[];
  /** resume.json의 featuredProject.figmaShots 중 보조로 붙일 이미지의 src */
  figmaShotSrcs: string[];
}

export interface PromoItem {
  title: string;
  /** 발주처 또는 몰 이름 */
  client: string;
  /** `– CATEGORY` 캡션 */
  category: string;
  summary: string;
  image: MaybinsImage | null;
  /** 공개된 링크가 있을 때만 적는다 */
  href: string | null;
}

export interface PromoContent {
  intro: string[];
  items: PromoItem[];
  /** 배너를 여러 규격으로 나눠 만든 작업이 있을 때 그 내용 */
  resizeNote: string;
}

export interface ReelsExtra {
  /** 영상 작업에 실제로 쓴 툴만 적는다 */
  tools: string[];
}

export interface Cafe24SkinContent {
  /** resume.json workProjects의 slug */
  slug: string;
}

export interface MaybinsContent {
  heroTagline: string;
  aiWork: AiWorkContent;
  detailPage: DetailPageContent;
  promo: PromoContent;
  reels: ReelsExtra;
  cafe24Skin: Cafe24SkinContent;
}
