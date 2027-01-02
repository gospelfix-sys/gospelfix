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
