"use client";

import Image from "next/image";

import type { MaybinsImage } from "@/types/maybins.types";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface TimeComparisonImageDialogProps {
  image: MaybinsImage;
  /** 버튼 글자이자 팝업 제목 */
  label: string;
}

// 버튼을 누르면 기준 작업물을 팝업으로 보여 준다. 상세페이지처럼 세로로 긴 이미지라 팝업 안에서 스크롤한다.
export default function TimeComparisonImageDialog({
  image,
  label,
}: TimeComparisonImageDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "border-rf-ink bg-rf-ink text-rf-cream hover:bg-rf-ink/85 hover:text-rf-cream dark:bg-rf-ink dark:hover:bg-rf-ink/85",
        )}
      >
        {label}
      </DialogTrigger>
      {/* 포털로 body에 렌더돼 섹션 색을 상속받지 못하므로 rf 팔레트를 직접 입힌다. 닫기(X) 버튼은 슬롯 선택자로 색만 맞춘다 */}
      <DialogContent
        className={cn(
          "bg-rf-ink text-rf-cream ring-rf-cream/20 sm:max-w-2xl",
          "[&>[data-slot=dialog-close]]:text-rf-cream [&>[data-slot=dialog-close]:hover]:bg-rf-cream/15",
        )}
      >
        <DialogTitle className="pr-8 text-base leading-tight text-inherit">{label}</DialogTitle>
        <div className="w-full overflow-hidden rounded-lg bg-rf-cream/10">
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(min-width: 640px) 42rem, 100vw"
            className="block h-auto w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
