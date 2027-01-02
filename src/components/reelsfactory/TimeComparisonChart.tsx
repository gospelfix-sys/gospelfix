"use client";

import { Fragment } from "react";
import { motion, useReducedMotion, type Transition, type Variants } from "motion/react";

import type { TimeComparison } from "@/types/maybins.types";
import { TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import { REVEAL_DELAY, REVEAL_VIEWPORT } from "@/components/reelsfactory/revealPresets";
import { cn } from "@/lib/utils";

interface TimeComparisonChartProps {
  /** beforeMinutes·afterMinutes가 모두 0보다 클 때만 넘긴다(판단은 섹션 파일이 한다) */
  comparison: TimeComparison;
}

const tone = TONE_CLASSES.cream;

// 막대가 자라는 모션은 블록 reveal(0.35초 감속)과 같은 easeOut을 쓰되, 길이를 읽을 시간을 주려고
// UI 모션 상한인 0.5초로 둔다. 두 번째 막대는 첫 막대가 절반쯤 자랐을 때 출발해 "줄어든 차이"에 시선이 간다.
const BAR_DURATION = 0.5;
const BAR_STAGGER = 0.12;
// 블록 자체가 떠오르는 중에 막대가 먼저 다 자라 버리지 않도록 reveal 시작 지연보다 조금 늦게 출발한다
const BAR_DELAY = REVEAL_DELAY + 0.1;
// 그래프는 짧은 블록이라 절반 이상 보였을 때 시작해야 자라는 순간을 놓치지 않는다
const CHART_VIEWPORT = { ...REVEAL_VIEWPORT, amount: 0.5 } as const;
// 아주 짧은 값도 막대가 사라져 보이지 않게 최소 길이를 둔다
const MIN_BAR_PERCENT = 2;

const INSTANT: Transition = { duration: 0 };

interface BarRow {
  key: string;
  label: string;
  value: string;
  width: string;
  barClassName: string;
}

// 부모 RevealGroup의 hidden/shown 라벨이 전파되지 않도록 그래프 전용 라벨(empty/filled)을 쓴다
function buildVariants(reduceMotion: boolean) {
  const container: Variants = {
    empty: {},
    filled: {
      transition: reduceMotion
        ? INSTANT
        : { staggerChildren: BAR_STAGGER, delayChildren: BAR_DELAY },
    },
  };
  // 너비는 줄마다 달라 custom으로 받는다. reduced motion이면 같은 속성 키로 duration만 0으로 바꿔
  // 서버·클라이언트 첫 스타일(width 0%)을 동일하게 유지한다(hydration 불일치 방지).
  const bar: Variants = {
    empty: { width: "0%" },
    filled: (width: string) => ({
      width,
      transition: reduceMotion ? INSTANT : { duration: BAR_DURATION, ease: "easeOut" },
    }),
  };
  return { container, bar };
}

function toPercent(minutes: number, max: number): string {
  return `${Math.max((minutes / max) * 100, MIN_BAR_PERCENT)}%`;
}

export default function TimeComparisonChart({ comparison }: TimeComparisonChartProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const { container, bar } = buildVariants(reduceMotion);

  const beforeMinutes = comparison.beforeMinutes ?? 0;
  const afterMinutes = comparison.afterMinutes ?? 0;
  // 기존 방식이 기준(100%)이지만, 혹시 AI 쪽이 더 길게 들어와도 막대가 트랙을 넘지 않도록 큰 값을 기준으로 잡는다
  const max = Math.max(beforeMinutes, afterMinutes);
  // 줄어든 경우에만 사실 표기("N% 단축")를 붙인다. 늘었거나 같으면 뱃지를 그리지 않는다
  const reduction =
    afterMinutes < beforeMinutes ? Math.round((1 - afterMinutes / beforeMinutes) * 100) : 0;
  const reductionText = reduction > 0 ? `${reduction}% 단축` : "";

  const rows: BarRow[] = [
    {
      key: "before",
      label: comparison.beforeLabel,
      value: comparison.before,
      width: toPercent(beforeMinutes, max),
      barClassName: "bg-rf-ink/25",
    },
    {
      key: "after",
      label: comparison.afterLabel,
      value: comparison.after,
      width: toPercent(afterMinutes, max),
      barClassName: "bg-rf-ink",
    },
  ];

  return (
    <div>
      {/* 스크린리더는 막대 길이 대신 이 목록으로 의미를 읽는다 */}
      <dl className="sr-only">
        <dt>{comparison.beforeLabel}</dt>
        <dd>{comparison.before}</dd>
        <dt>{comparison.afterLabel}</dt>
        <dd>
          {comparison.after}
          {reductionText !== "" && `, ${reductionText}`}
        </dd>
      </dl>

      {/* 값 열(auto)을 두 줄이 함께 쓰도록 한 grid에 넣어, 표기 길이가 달라도 두 트랙의 100% 길이가 같게 한다 */}
      <motion.div
        aria-hidden="true"
        variants={container}
        initial="empty"
        whileInView="filled"
        viewport={CHART_VIEWPORT}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2"
      >
        {rows.map((row, index) => (
          <Fragment key={row.key}>
            <div
              className={cn(
                "col-span-2 flex min-w-0 flex-wrap items-center gap-2",
                index > 0 && "mt-3",
              )}
            >
              <p className={cn("text-sm", tone.muted)}>{row.label}</p>
              {row.key === "after" && reductionText !== "" && (
                <span className={cn("px-2 py-0.5 text-xs", tone.chip)}>{reductionText}</span>
              )}
            </div>
            <div className="h-3 w-full bg-rf-ink/5 sm:h-4">
              <motion.div
                variants={bar}
                custom={row.width}
                className={cn("h-full", row.barClassName)}
              />
            </div>
            <p
              className={cn(
                "whitespace-nowrap text-right text-base tabular-nums sm:text-lg",
                row.key === "after" ? "font-medium" : "font-light",
              )}
            >
              {row.value}
            </p>
          </Fragment>
        ))}
      </motion.div>
    </div>
  );
}
