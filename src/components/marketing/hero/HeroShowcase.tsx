import {
  HeroShowcaseColumn,
  type HeroShowcaseDirection,
} from "@/components/marketing/hero/HeroShowcaseColumn";
import { HeroShowcaseItem } from "@/components/marketing/hero/HeroShowcaseItem";

interface ShowcaseColumnSpec {
  id: string;
  // SHOWCASE_IMAGES의 인덱스 순서
  order: readonly number[];
  direction: HeroShowcaseDirection;
  // 세트 하나가 다 지나가는 시간(초)
  duration: number;
  // 첫 화면에 걸쳐 미리 불러올 장 수. 모바일에서 숨는 열은 0
  priorityCount: number;
  className?: string;
}

// 작업물 목업 18장(4:5). 파일은 public/hero/showcase-NN.webp
const SHOWCASE_COUNT = 18;
const SHOWCASE_IMAGES = Array.from({ length: SHOWCASE_COUNT }, (_, index) => ({
  src: `/hero/showcase-${String(index + 1).padStart(2, "0")}.webp`,
}));

// 무한 반복을 위해 열마다 같은 세트를 두 번 이어 붙인다
const SET_COPIES = 2;

// 세트 1회전 시간. 양옆 열과 가운데 열을 조금 다르게 해 열들이 한 덩어리로 움직이지 않게 리듬만 준다
const SIDE_COLUMN_DURATION = 40;
const CENTER_COLUMN_DURATION = 48;

// 열마다 6장. 장식 배경이라 같은 작업물을 여러 열에 겹치지 않도록 번갈아 나눠 담는다.
// 히어로는 화면 높이(100svh)로 고정이고 세트 하나가 화면을 덮어야 반복 중 #111 빈틈이 없다:
// 가장 작은 화면(폭 320px, 이미지 높이 ≈ 200px)에서도 6장 ≈ 1200px이라 충분하다
const COLUMNS: readonly ShowcaseColumnSpec[] = [
  {
    id: "a",
    order: [0, 3, 6, 9, 12, 15],
    direction: "up",
    duration: SIDE_COLUMN_DURATION,
    priorityCount: 2,
  },
  {
    id: "b",
    order: [1, 4, 7, 10, 13, 16],
    direction: "down",
    duration: CENTER_COLUMN_DURATION,
    priorityCount: 2,
  },
  // 3열은 sm 이상에서만. 모바일은 2열
  {
    id: "c",
    order: [2, 5, 8, 11, 14, 17],
    direction: "up",
    duration: SIDE_COLUMN_DURATION,
    priorityCount: 0,
    className: "hidden sm:block",
  },
];

// 작업물 이미지 열 쇼케이스. 히어로 배경으로 깔려 화면 높이를 꽉 채우고, 열마다 위/아래로 번갈아
// 끝없이 흐른다. 목록은 서버에서 그리고, 흐름만 클라이언트 컴포넌트(HeroShowcaseColumn)가 맡는다
export function HeroShowcase() {
  return (
    // 이미지·열 사이로 비치는 얇은 간격 색(#111)이 곧 컨테이너 배경이다
    <div
      data-showcase-stack
      className="flex h-full items-start gap-1 overflow-hidden bg-[#111] sm:gap-2"
    >
      {COLUMNS.map((column) => {
        // 위로 흐르는 열은 첫 세트가, 아래로 흐르는 열은 -50%에서 시작해 두 번째 세트가 첫 화면에 보인다.
        // 보이는 세트만 미리 불러오고 나머지는 지연 로드한다
        const visibleCopy = column.direction === "up" ? 0 : 1;
        return (
          <HeroShowcaseColumn
            key={column.id}
            id={column.id}
            direction={column.direction}
            duration={column.duration}
            className={column.className}
          >
            {Array.from({ length: SET_COPIES }, (_, copy) => (
              // 세트 사이 간격은 각 세트의 아래 padding이 맡는다. 트랙에 gap을 두면 높이가 세트 2개보다
              // 커져 -50% 지점이 세트 경계와 어긋나 반복할 때 튄다
              <div key={copy} className="flex flex-col gap-1 pb-1 sm:gap-2 sm:pb-2">
                {column.order.map((imageIndex, position) => (
                  <HeroShowcaseItem
                    key={imageIndex}
                    src={SHOWCASE_IMAGES[imageIndex].src}
                    priority={copy === visibleCopy && position < column.priorityCount}
                  />
                ))}
              </div>
            ))}
          </HeroShowcaseColumn>
        );
      })}
    </div>
  );
}
