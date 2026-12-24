"use client";

import { motion, type Transition, type Variants } from "motion/react";
import { Play } from "lucide-react";

interface ReelCardLinkProps {
  href: string;
  ariaLabel: string;
  className?: string;
  children: React.ReactNode;
}

interface ReelCardThumbnailProps {
  // next/image는 서버에서 만든 그대로 넘겨받아 확대 래퍼 안에 넣는다
  children: React.ReactNode;
}

// 즉각 피드백이라 짧게 감속한다. 들어갈 때와 빠질 때 같은 값을 써서 커서를 오가도 튀지 않게 한다
const HOVER_TRANSITION: Transition = { duration: 0.2, ease: "easeOut" };
// 누름은 직접 조작이라 빠른 스프링으로, 바운스는 눈에 띄지 않게 둔다
const TAP_TRANSITION: Transition = { type: "spring", stiffness: 400, damping: 30 };

// 탭 눌림은 썸네일 틀 전체가 받아 텍스트까지 흔들리지 않게 한다
const frameVariants: Variants = {
  rest: { scale: 1, transition: TAP_TRANSITION },
  tap: { scale: 0.98, transition: TAP_TRANSITION },
};

// 틀(overflow-hidden) 안에서 이미지만 확대해 카드 크기와 격자는 그대로 둔다
const imageVariants: Variants = {
  rest: { scale: 1, transition: HOVER_TRANSITION },
  hover: { scale: 1.04, transition: HOVER_TRANSITION },
};

// 동작 줄이기 설정에서는 scale이 꺼지므로, 남는 opacity 변화가 유일한 피드백이 된다
const dimVariants: Variants = {
  rest: { opacity: 1, transition: HOVER_TRANSITION },
  hover: { opacity: 0.4, transition: HOVER_TRANSITION },
};

const playVariants: Variants = {
  rest: { scale: 1, transition: HOVER_TRANSITION },
  hover: { scale: 1.08, transition: HOVER_TRANSITION },
};

// 카드 전체를 트리거로 삼아야 텍스트 위에 올려도 썸네일이 반응한다.
// whileHover는 실제 마우스에서만 켜져 터치 후 hover가 고착되지 않고,
// whileFocus는 :focus-visible 규칙을 따라 마우스 클릭 포커스에서는 켜지지 않는다.
export function ReelCardLink({ href, ariaLabel, className, children }: ReelCardLinkProps) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={className}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap="tap"
    >
      {children}
    </motion.a>
  );
}

export function ReelCardThumbnail({ children }: ReelCardThumbnailProps) {
  return (
    <motion.div
      variants={frameVariants}
      className="relative aspect-[9/16] w-full overflow-hidden bg-rf-cream/10"
    >
      <motion.div variants={imageVariants} className="absolute inset-0">
        {children}
      </motion.div>
      {/* 영상으로 연결되는 링크임을 알리는 어포던스. 장식이라 보조기기에서는 숨긴다 */}
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <motion.span variants={dimVariants} className="absolute inset-0 bg-rf-ink/20" />
        <motion.span
          variants={playVariants}
          className="relative flex size-12 items-center justify-center rounded-full bg-rf-cream text-rf-ink"
        >
          <Play className="size-5 fill-current" />
        </motion.span>
      </span>
    </motion.div>
  );
}
