import { cn } from "@/lib/utils";

interface ToolChipListProps {
  tools: string[];
  /** 섹션 톤의 칩 색(`TONE_CLASSES[tone].chip`) */
  chipClassName: string;
  /** 목록 앞에 제목이 없을 때 스크린리더에 알려줄 이름 */
  ariaLabel?: string;
}

// 사용한 툴 이름을 칩으로 나열한다
export default function ToolChipList({ tools, chipClassName, ariaLabel }: ToolChipListProps) {
  return (
    <ul aria-label={ariaLabel} className="flex flex-wrap gap-2">
      {tools.map((tool) => (
        <li key={tool} className={cn("px-3 py-1 text-sm", chipClassName)}>
          {tool}
        </li>
      ))}
    </ul>
  );
}
