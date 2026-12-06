interface LayerSectionHeaderProps {
  label: string;
  title: string;
  description?: string;
}

// /layer 섹션들이 공유하는 중앙 정렬 머리말(라벨 + 제목 + 보조 문구)
export function LayerSectionHeader({ label, title, description }: LayerSectionHeaderProps) {
  return (
    <div className="mb-10 text-center">
      <span className="gf-section-label">{label}</span>
      <h2 className="gf-section-title">{title}</h2>
      {description && <p className="mt-2 text-sm text-gf-gray2">{description}</p>}
    </div>
  );
}
