import Image from "next/image";

interface HeroShowcaseItemProps {
  src: string;
  // 첫 화면에 보이는 장만 미리 불러온다
  priority: boolean;
}

// 쇼케이스 한 장. 작업물 목업은 이미지 자체에 설명이 담겨 있고 배경 장식이라 대체 텍스트는 비운다.
// 움직임은 열(HeroShowcaseColumn) 단위로만 주고 이미지 자체는 정지한 직각 카드다
export function HeroShowcaseItem({ src, priority }: HeroShowcaseItemProps) {
  return (
    <div data-showcase-item className="relative aspect-[4/5] w-full overflow-hidden">
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width: 640px) 34vw, 50vw"
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
