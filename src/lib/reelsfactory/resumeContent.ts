import type {
  ContactLink,
  EducationItem,
  ExperienceItem,
  FeaturedProject,
  ReelProject,
  SkillGroup,
  WorkProject,
} from "@/types/reelsfactory.types";
import type { AiWorkContent } from "@/types/maybins.types";
import resume from "@/lib/reelsfactory/data/resume.json";

// 이력서(2026-11-09 수정본)를 옮긴 정적 콘텐츠는 data/resume.json에 있다. 공개 페이지라 나이·주소·연봉·병역과
// 이력서에 대괄호 placeholder로 남아 있던 미확정 수치([30]종 등)는 일부러 싣지 않았다.
// 이 파일은 JSON을 타입에 맞춰 기존 이름으로 내보내기만 해서 import하는 쪽은 바뀌지 않는다.
// JSON에는 주석을 쓸 수 없어 아래 기준을 여기에 둔다.
// - workProjects: API(cms.api 포트폴리오)가 비어 있거나 실패해도 항상 보이도록 하는 폴백 겸 서술의 기준.
//   이미지·링크는 mergeWorks가 API 값으로 덮어쓴다.
// - experiences: 최신순. 수치는 이력서에 확정값으로 적힌 것만 사용했다.

export const OWNER_NAME: string = resume.ownerName;
export const HERO_TAGLINE: string = resume.heroTagline;
export const WORK_INTRO: string[] = resume.workIntro;
export const REELS_INTRO: string[] = resume.reelsIntro;
// 비어 있으면 Reels 섹션 자체를 그리지 않는다. 링크·썸네일이 준비된 작업만 채운다.
export const REELS: ReelProject[] = resume.reels;
// 공고가 요구하는 "AI 활용 프로세스 개선(Before & After)·사용한 AI 툴·작업 시간 단축 성과".
// 실제로 수행한 내용만 채운다. 아래 중 하나라도 채워지면 AI Work 섹션이 나타난다.
// - tools: 실제로 쓴 AI 툴 이름 (문자열 배열)
// - steps: { title, description } 배열, 작업 순서대로
// - timeComparison: before와 after를 모두 채워야 한다. beforeLabel/afterLabel은 라벨이고,
//   note에는 어떤 작업을 기준으로 잰 값인지 적는다
// - pairs: { caption, before, after } 배열. 이미지는 { src, alt, width, height }이고
//   src는 public 기준 경로, 두 이미지는 같은 비율로 준비한다
// - reviewCriteria: 검수 기준이 있을 때만 (없으면 비워 둔다)
export const AI_PROCESS: AiWorkContent = resume.aiProcess;
export const HAS_AI_PROCESS: boolean =
  AI_PROCESS.tools.length > 0 ||
  AI_PROCESS.steps.length > 0 ||
  AI_PROCESS.pairs.length > 0 ||
  AI_PROCESS.reviewCriteria.length > 0 ||
  (AI_PROCESS.timeComparison.before !== "" && AI_PROCESS.timeComparison.after !== "");
export const EXPERIENCE_SUMMARY: string = resume.experienceSummary;
export const ABOUT_HEADLINE: string = resume.aboutHeadline;
export const ABOUT_PARAGRAPHS: string[] = resume.aboutParagraphs;
export const FEATURED_PROJECT: FeaturedProject = resume.featuredProject;
export const WORK_PROJECTS: WorkProject[] = resume.workProjects;
export const EXPERIENCES: ExperienceItem[] = resume.experiences;
export const SKILL_GROUPS: SkillGroup[] = resume.skillGroups;
export const EDUCATION: EducationItem[] = resume.education;
export const CONTACT_EMAIL: string = resume.contactEmail;
export const CONTACT_PHONE: string = resume.contactPhone;
export const CONTACT_LINKS: ContactLink[] = resume.contactLinks;
