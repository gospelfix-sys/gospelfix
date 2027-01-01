import type { WorkProject } from "@/types/reelsfactory.types";
import type {
  AiWorkContent,
  Cafe24SkinContent,
  DetailPageContent,
  PromoContent,
  ReelsExtra,
} from "@/types/maybins.types";
import maybins from "@/lib/reelsfactory/data/maybins.json";
import { WORK_PROJECTS } from "@/lib/reelsfactory/resumeContent";

// /maybins(이커머스 웹디자이너 채용용) 페이지의 정적 콘텐츠는 data/maybins.json에 있다.
// 사용 툴·작업 단계·시간 수치·이미지처럼 확인되지 않은 사실은 지어내지 않으려고 비워 뒀고,
// JSON에는 주석을 쓸 수 없어 "무엇을 채우면 무엇이 나타나는지"를 여기에 적는다.
// 모든 블록은 값이 비어 있으면 그리지 않는다.
//
// [aiWork] AI Work 섹션은 검수 기준(reviewCriteria)이 있어 항상 나타난다. 아래는 채울 때만 나타난다.
// - tools: 실제로 쓴 AI 툴 이름 목록 (문자열 배열) → "사용 툴" 칩
// - steps: { title, description } 배열, 작업 순서대로 → "작업 단계" 번호 목록
// - timeComparison: before와 after를 모두 채워야 나타난다 (beforeLabel/afterLabel은 "기존 방식"처럼
//   라벨, note는 어떤 작업을 기준으로 잰 값인지) → "시간 비교"
// - pairs: { caption, before, after } 배열. before/after는 { src, alt, width, height }이고
//   src는 public 기준 경로, 두 이미지는 같은 비율로 준비한다 → Before & After 이미지 쌍
//
// [detailPage] practiceShots가 1장 이상이어야 Detail 섹션이 나타난다. 실제 브랜드 이미지·자산은 쓰지 않고
// 직접 촬영했거나 사용 권한이 있는 이미지 또는 AI 생성 샘플만 쓴다.
// - title: 연습작 제목, imageSource: 이미지 출처 표기 (예: "AI 생성 샘플")
// - practiceShots: { src, alt, width, height, caption } 배열
// - figmaShotSrcs: 보조로 붙일 Figma 화면. resume.json featuredProject.figmaShots에 있는 src만 쓴다
//
// [promo] items가 1개 이상이어야 Banner 섹션이 나타난다 (삼성 패밀리몰 기획전, 디어틴트산타 배너 등).
// - items: { title, client, category, summary, image(없으면 null), href(없으면 null) } 배열
// - resizeNote: 규격별로 나눠 만든 작업이 있을 때만 그 내용을 한 줄로 적는다
//
// [reels] tools: 영상 작업에 실제로 쓴 툴만 적는다. 비어 있으면 툴 표기를 그리지 않는다.
//   릴스 목록은 resume.json의 reels를 그대로 재사용하므로 여기서 채울 것이 없다.

export const MAYBINS_HERO_TAGLINE: string = maybins.heroTagline;
export const AI_WORK: AiWorkContent = maybins.aiWork;
export const DETAIL_PAGE: DetailPageContent = maybins.detailPage;
export const PROMO: PromoContent = maybins.promo;
export const MAYBINS_REELS: ReelsExtra = maybins.reels;
export const CAFE24_SKIN: Cafe24SkinContent = maybins.cafe24Skin;

// 카페24 섹션은 이력서의 작업 서술을 재사용한다. slug가 없으면 섹션을 그리지 않는다
export const CAFE24_WORK: WorkProject | undefined = WORK_PROJECTS.find(
  (work) => work.slug === CAFE24_SKIN.slug,
);

// 섹션별 렌더 여부. 페이지와 레일이 같은 조건을 쓰도록 한곳에서 계산한다
export const HAS_DETAIL_PAGE: boolean = DETAIL_PAGE.practiceShots.length > 0;
export const HAS_PROMO: boolean = PROMO.items.length > 0;
