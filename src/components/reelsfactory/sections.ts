export type SectionTone = "ink" | "cream";

export interface SectionMeta {
  id: string;
  /** 레일과 모바일 바에 보여줄 영문 라벨 */
  label: string;
  tone: SectionTone;
}

// 배경 톤이 교차하므로 레일 색을 활성 섹션의 tone으로 정하기 위해 톤까지 한곳에 둔다.
// 순서는 페이지 렌더 순서와 같아야 한다.
export const SECTIONS: SectionMeta[] = [
  { id: "home", label: "Home", tone: "ink" },
  // AI 활용 사례가 채워지기 전에는 렌더되지 않으므로 Reels처럼 서버에서 제외한다
  { id: "ai-work", label: "AI Work", tone: "cream" },
  { id: "featured", label: "Featured", tone: "cream" },
  { id: "work", label: "More Work", tone: "cream" },
  // 릴스 작업이 없으면 섹션이 렌더되지 않는다. 클라이언트 번들에 이력서 데이터가 끌려오지 않도록
  // 목록은 정적으로 두고, 비었을 때의 제외는 서버(ReelsfactoryPage)에서 한다
  { id: "reels", label: "Reels", tone: "ink" },
  { id: "about", label: "About", tone: "ink" },
  { id: "experience", label: "Experience", tone: "cream" },
  { id: "skills", label: "Skills", tone: "ink" },
  { id: "education", label: "Education", tone: "cream" },
  { id: "contact", label: "Contact", tone: "ink" },
];
