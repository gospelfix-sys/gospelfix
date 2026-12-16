"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useAnimate,
  useInView,
  useReducedMotion,
  type AnimationPlaybackControls,
  type Transition,
  type Variants,
} from "motion/react";
import { cn } from "@/lib/utils";

// 한 줄 트랙에 카드 묶음을 몇 번 반복할지. 앞 절반(3묶음)과 뒤 절반(3묶음)이 같아야 x -50%에서
// 처음으로 되감아도 이음매가 안 보인다. 데스크톱 한 묶음(카드 2장)이 약 992px라 절반이 1920px 화면보다
// 넓고, 2줄의 반 카드 오프셋(-240px)을 더해도 오른쪽 끝이 비지 않는다.
const COPIES = 6;

// 한 바퀴(트랙 절반) 시간. 두 줄 속도를 다르게 둬서 지그재그 배치가 같은 박자로 맞물려 보이지 않게 한다.
// 데스크톱 기준 약 50px/s, 60px/s — 4줄 후기를 따라 읽을 수 있는 속도다(모바일은 카드가 작아 더 느림).
const ROW_DURATIONS = [60, 50] as const;

// 호버(모바일은 터치하고 있는 동안)하면 바로 멈춘 것으로 느껴지게 짧게(약 2px) 감속해 세우고, 벗어나면 정지에서 서서히 속도를 붙인다.
// 감속이 길면 멈추기 전까지 카드가 계속 미끄러져 "호버해도 안 멈춘다"로 읽힌다(0.4초일 때 약 9px).
const HOVER_STOP_TRANSITION = { duration: 0.15, ease: "easeOut" } satisfies Transition;
const HOVER_RESUME_TRANSITION = { duration: 0.4, ease: "easeIn" } satisfies Transition;
const MIN_SPEED = 0.001;

// 섹션 진입: 제목 → 1줄 → 2줄 순으로 한 번만 올린다. 카드는 계속 흐르며 가장자리에서 새로 들어오므로
// 카드·칩 단위 stagger는 두지 않는다(들어올 때마다 따로 움직여 시선이 흩어진다).
// 값은 /reelsfactory reveal(y 16, 0.35s, 간격 0.07)과 맞춰 전체 약 0.5초 안에 끝난다.
const REVEAL_VIEWPORT = { once: true, amount: 0.2 } as const;
const REVEAL_GROUP_VARIANTS = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
} satisfies Variants;
const REVEAL_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
} satisfies Variants;

// 카드 호버: 살짝 떠오르고 그림자가 짙어진다. box-shadow 자체를 트윈하면 매 프레임 다시 칠하므로
// 그림자를 깐 레이어의 opacity만 바꾼다. 같은 rest/hover 키를 카드 안 썸네일(LayerTestimonials)이 이어받는다.
const CARD_HOVER_TRANSITION = { duration: 0.2, ease: "easeOut" } satisfies Transition;
const CARD_LIFT_VARIANTS = {
  rest: { y: 0, transition: CARD_HOVER_TRANSITION },
  hover: { y: -4, transition: CARD_HOVER_TRANSITION },
} satisfies Variants;
const CARD_SHADOW_VARIANTS = {
  rest: { opacity: 0, transition: CARD_HOVER_TRANSITION },
  hover: { opacity: 1, transition: CARD_HOVER_TRANSITION },
} satisfies Variants;

interface MarqueeRowProps {
  cards: ReactNode[];
  duration: number;
  running: boolean;
  hovered: boolean;
  className?: string;
}

function MarqueeRow({ cards, duration, running, hovered, className }: MarqueeRowProps) {
  const [scope, animateScope] = useAnimate<HTMLDivElement>();
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const reduceMotion = useReducedMotion();

  // 움직임 감소 설정이면 트랙은 CSS로 숨겨지고 정적 그리드가 대신 보이므로 애니메이션을 시작하지 않는다
  useEffect(() => {
    if (reduceMotion) return;
    const controls = animateScope(
      scope.current,
      { x: ["0%", "-50%"] },
      { duration, ease: "linear", repeat: Infinity },
    );
    controlsRef.current = controls;
    return () => {
      controls.stop();
      controlsRef.current = null;
    };
  }, [animateScope, scope, duration, reduceMotion]);

  // 화면 밖에서는 아예 멈춰 매 프레임 계산을 없앤다. 화면에 돌아와도 호버 정지가 끝난 상태면
  // 멈춘 채로 둔다(감속 중이었다면 재생해 감속을 마저 끝내고, 끝나면 호버 효과가 pause한다).
  const runningRef = useRef(running);
  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;
  useEffect(() => {
    runningRef.current = running;
    const controls = controlsRef.current;
    if (!controls) return;
    if (!running) controls.pause();
    else if (!(hoveredRef.current && controls.speed <= MIN_SPEED)) controls.play();
  }, [running, reduceMotion]);

  // 재생 속도(speed)를 트윈해 현재 위치에서 감속·가속한다. 위치를 건드리지 않아 튀지 않는다.
  // speed를 정확히 0으로 두면 motion이 시간을 holdTime에 고정해 이후 speed를 올려도 다시 흐르지
  // 않으므로, 감속은 MIN_SPEED까지만 하고 끝나면 pause(), 재개는 play() 후 속도를 올린다.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (!hovered && runningRef.current) controls.play();
    const tween = animate(controls.speed, hovered ? MIN_SPEED : 1, {
      ...(hovered ? HOVER_STOP_TRANSITION : HOVER_RESUME_TRANSITION),
      onUpdate: (speed) => {
        controls.speed = Math.max(speed, MIN_SPEED);
      },
      onComplete: () => {
        if (hovered) controls.pause();
      },
    });
    return () => tween.stop();
  }, [hovered]);

  // 줄 등장(y)은 바깥 래퍼, 흐름(x)은 트랙, 호버(y)는 카드 래퍼로 transform을 요소마다 나눠 서로 덮어쓰지 않는다
  return (
    <motion.div variants={REVEAL_ITEM_VARIANTS} className={className}>
      <div ref={scope} className="flex w-max">
        {Array.from({ length: COPIES }, (_, copy) => (
          // 첫 묶음만 원본으로 읽히고, 이어 붙인 복제 묶음은 보조기기에서 숨긴다(카드 안에 포커스 요소 없음)
          <div key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 gap-4 pr-4">
            {cards.map((card, index) => (
              // whileHover는 터치에서 발생하지 않아 모바일에서 떠 있는 채로 남지 않는다
              <motion.div
                key={index}
                variants={CARD_LIFT_VARIANTS}
                initial="rest"
                animate="rest"
                whileHover="hover"
                className="relative isolate flex w-[320px] shrink-0 sm:w-[464px]"
              >
                <motion.span
                  aria-hidden
                  variants={CARD_SHADOW_VARIANTS}
                  className="pointer-events-none absolute inset-0 -z-10 rounded-2xl shadow-[0_14px_30px_-14px_rgba(17,17,17,0.28)]"
                />
                {card}
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

interface TestimonialsMarqueeProps {
  // 서버에서 그린 섹션 머리말. 마퀴 줄과 한 순서로 등장시키려고 같은 reveal 그룹 안에 둔다
  header: ReactNode;
  // 서버에서 그린 후기 카드(원본 순서). 짝수·홀수 번째로 두 줄에 나눈다
  cards: ReactNode[];
}

// /layer 후기를 오른쪽에서 왼쪽으로 흐르는 두 줄 지그재그 마퀴로 보여준다.
// /layer는 LayerShell 밖이라 상위 MotionConfig가 없어 여기서 움직임 감소 설정을 직접 따른다.
// 움직임 감소는 서버가 알 수 없으므로 JS 분기 대신 motion-safe/motion-reduce CSS로 마퀴와 정적
// 그리드를 바꿔 끼운다(hydration 불일치 없음).
export function TestimonialsMarquee({ header, cards }: TestimonialsMarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "100px 0px" });
  const [hovered, setHovered] = useState(false);

  const rows = [
    cards.filter((_, index) => index % 2 === 0),
    cards.filter((_, index) => index % 2 === 1),
  ];

  // 마우스·펜은 영역 위에 있는 동안 정지한다. 터치는 hover 개념이 없고 탭 후 pointerleave가 늦게 와서
  // 멈춘 채 남을 수 있어 여기서 제외하고, 누르고 있는 동안만 따로 멈춘다(handleTouchDown).
  // pointermove로도 켜는 이유: hydration 전에 이미 포인터가 영역 안에 있었거나 창 포커스를 잃었다
  // 돌아온 경우 pointerenter가 다시 오지 않아, 영역 안에서 움직이는데도 흐르는 상태로 남는다.
  const handlePointerHover = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" && !hovered) setHovered(true);
  };

  // 모바일에서 카드를 읽으려고 손가락을 대면 그 자리에 세운다. 터치 후 에뮬레이션되는 mouseover 등은
  // pointer 이벤트가 아니라서(터치의 pointer 이벤트는 모두 pointerType "touch") 위 hover 분기로 다시
  // 켜지지 않는다. touch-action은 그대로 두어 세로 스크롤을 막지 않는다.
  const handleTouchDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") setHovered(true);
  };

  // 손을 떼면(up), 브라우저가 스크롤 제스처로 가져가면(cancel) 다시 흐른다. 늦게 오는 pointerleave도
  // 같은 해제라 굳지 않는다. 마우스 up은 영역 위에 그대로 있을 수 있으니 터치만 푼다.
  const handleTouchRelease = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") setHovered(false);
  };

  // pointerleave가 끝내 오지 않는 경우(창 전환·포커스 잃음)에 멈춘 채 굳지 않도록 풀어 준다.
  // 터치 up/cancel도 window에서 한 번 더 받는다 — 누른 카드가 영역 밖에서 끝나거나 전파가 막혀도 풀린다.
  useEffect(() => {
    const release = () => setHovered(false);
    const releaseTouch = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") release();
    };
    window.addEventListener("blur", release);
    window.addEventListener("pointerup", releaseTouch);
    window.addEventListener("pointercancel", releaseTouch);
    return () => {
      window.removeEventListener("blur", release);
      window.removeEventListener("pointerup", releaseTouch);
      window.removeEventListener("pointercancel", releaseTouch);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* 트리거는 변형 없는 바깥 래퍼가 맡고(움직이는 자식을 재면 관측이 흔들린다), 자식이 variants로 이어받는다 */}
      <motion.div
        ref={rootRef}
        variants={REVEAL_GROUP_VARIANTS}
        initial="hidden"
        whileInView="shown"
        viewport={REVEAL_VIEWPORT}
      >
        <motion.div variants={REVEAL_ITEM_VARIANTS}>{header}</motion.div>
        {/* 두 줄 사이 간격과 양 끝 페이드까지 이 래퍼 안이라, 영역 어디에 올려도 정지가 유지된다.
            -my-4 py-4: 떠오른 카드와 그림자가 overflow-hidden에 잘리지 않을 여유(바깥 레이아웃은 그대로) */}
        <div
          onPointerEnter={handlePointerHover}
          onPointerMove={handlePointerHover}
          onPointerDown={handleTouchDown}
          onPointerUp={handleTouchRelease}
          onPointerLeave={() => setHovered(false)}
          onPointerCancel={() => setHovered(false)}
          className="-my-4 flex flex-col gap-4 overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] motion-reduce:hidden"
        >
          {rows.map((rowCards, rowIndex) => (
            <MarqueeRow
              key={rowIndex}
              cards={rowCards}
              duration={ROW_DURATIONS[rowIndex]}
              running={inView}
              hovered={hovered}
              // 2줄은 카드 반 칸(카드+간격의 절반)만큼 왼쪽으로 당겨 1줄과 엇갈리게 놓는다
              className={cn(rowIndex === 1 && "-ml-[168px] sm:-ml-[240px]")}
            />
          ))}
        </div>
        <motion.div
          variants={REVEAL_ITEM_VARIANTS}
          className="mx-auto hidden max-w-5xl gap-4 px-6 motion-reduce:grid sm:grid-cols-2"
        >
          {cards}
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
