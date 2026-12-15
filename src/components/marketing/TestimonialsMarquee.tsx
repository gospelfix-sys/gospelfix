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
} from "motion/react";
import { cn } from "@/lib/utils";

// 한 줄 트랙에 카드 묶음을 몇 번 반복할지. 앞 절반(3묶음)과 뒤 절반(3묶음)이 같아야 x -50%에서
// 처음으로 되감아도 이음매가 안 보인다. 데스크톱 한 묶음(카드 2장)이 약 992px라 절반이 1920px 화면보다
// 넓고, 2줄의 반 카드 오프셋(-240px)을 더해도 오른쪽 끝이 비지 않는다.
const COPIES = 6;

// 한 바퀴(트랙 절반) 시간. 두 줄 속도를 다르게 둬서 지그재그 배치가 같은 박자로 맞물려 보이지 않게 한다.
// 데스크톱 기준 약 50px/s, 60px/s — 4줄 후기를 따라 읽을 수 있는 속도다(모바일은 카드가 작아 더 느림).
const ROW_DURATIONS = [60, 50] as const;

// 호버하면 바로 멈춘 것으로 느껴지게 짧게(약 2px) 감속해 세우고, 벗어나면 정지에서 서서히 속도를 붙인다.
// 감속이 길면 멈추기 전까지 카드가 계속 미끄러져 "호버해도 안 멈춘다"로 읽힌다(0.4초일 때 약 9px).
const HOVER_STOP_TRANSITION = { duration: 0.15, ease: "easeOut" } satisfies Transition;
const HOVER_RESUME_TRANSITION = { duration: 0.4, ease: "easeIn" } satisfies Transition;
const MIN_SPEED = 0.001;

// 섹션 전체 진입 페이드. 카드가 계속 흐르므로 카드별 stagger 없이 묶음 하나로만 올린다
const REVEAL_TRANSITION = { duration: 0.4, ease: "easeOut" } satisfies Transition;
const REVEAL_VIEWPORT = { once: true, amount: 0.2 } as const;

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

  return (
    <div className={className}>
      <div ref={scope} className="flex w-max">
        {Array.from({ length: COPIES }, (_, copy) => (
          // 첫 묶음만 원본으로 읽히고, 이어 붙인 복제 묶음은 보조기기에서 숨긴다(카드 안에 포커스 요소 없음)
          <div key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 gap-4 pr-4">
            {cards.map((card, index) => (
              <div key={index} className="flex w-[320px] shrink-0 sm:w-[464px]">
                {card}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface TestimonialsMarqueeProps {
  // 서버에서 그린 후기 카드(원본 순서). 짝수·홀수 번째로 두 줄에 나눈다
  cards: ReactNode[];
}

// /layer 후기를 오른쪽에서 왼쪽으로 흐르는 두 줄 지그재그 마퀴로 보여준다.
// /layer는 LayerShell 밖이라 상위 MotionConfig가 없어 여기서 움직임 감소 설정을 직접 따른다.
// 움직임 감소는 서버가 알 수 없으므로 JS 분기 대신 motion-safe/motion-reduce CSS로 마퀴와 정적
// 그리드를 바꿔 끼운다(hydration 불일치 없음).
export function TestimonialsMarquee({ cards }: TestimonialsMarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "100px 0px" });
  const [hovered, setHovered] = useState(false);

  const rows = [
    cards.filter((_, index) => index % 2 === 0),
    cards.filter((_, index) => index % 2 === 1),
  ];

  // 터치는 hover 개념이 없고 탭 후 pointerleave가 늦게 와서 멈춘 채 남을 수 있어 제외한다(마우스·펜만 정지).
  // pointermove로도 켜는 이유: hydration 전에 이미 포인터가 영역 안에 있었거나 창 포커스를 잃었다
  // 돌아온 경우 pointerenter가 다시 오지 않아, 영역 안에서 움직이는데도 흐르는 상태로 남는다.
  const handlePointerHover = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" && !hovered) setHovered(true);
  };

  // pointerleave가 끝내 오지 않는 경우(창 전환·포커스 잃음)에 멈춘 채 굳지 않도록 풀어 준다
  useEffect(() => {
    const release = () => setHovered(false);
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={rootRef}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={REVEAL_TRANSITION}
      >
        {/* 두 줄 사이 간격과 양 끝 페이드까지 이 래퍼 안이라, 영역 어디에 올려도 정지가 유지된다 */}
        <div
          onPointerEnter={handlePointerHover}
          onPointerMove={handlePointerHover}
          onPointerLeave={() => setHovered(false)}
          onPointerCancel={() => setHovered(false)}
          className="flex flex-col gap-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] motion-reduce:hidden"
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
        <div className="mx-auto hidden max-w-5xl gap-4 px-6 motion-reduce:grid sm:grid-cols-2">
          {cards}
        </div>
      </motion.div>
    </MotionConfig>
  );
}
