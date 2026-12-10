"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EXTRA_EDIT_PRICES } from "@/components/marketing/pricingData";

interface ExtraEditPriceDialogProps {
  planName: string;
}

export function ExtraEditPriceDialog({ planName }: ExtraEditPriceDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* 카드가 3개라 같은 이름의 버튼이 반복되므로 플랜명으로 구분한다 */}
      <Button
        type="button"
        size="xs"
        aria-label={`${planName} 초과 수정 단가 보기`}
        onClick={() => setOpen(true)}
      >
        단가 보기
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>초과 수정 단가</DialogTitle>
            <DialogDescription>
              월 수정 횟수를 넘는 추가 수정의 건당 단가입니다. 세전(부가세 별도)이며, 작업 범위에
              따라 견적이 달라질 수 있습니다.
            </DialogDescription>
          </DialogHeader>

          {/* border-collapse 표는 overflow-hidden·rounded가 먹지 않아 래퍼에서 모서리를 둥글게 자른다 */}
          <div className="overflow-hidden rounded-lg border border-gf-border">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gf-orange-bg text-gf-black">
                  <th
                    scope="col"
                    className="border-b border-gf-border px-3 py-2 text-left font-bold"
                  >
                    유형
                  </th>
                  <th
                    scope="col"
                    className="border-b border-gf-border px-3 py-2 text-left font-bold"
                  >
                    단가
                  </th>
                </tr>
              </thead>
              <tbody>
                {EXTRA_EDIT_PRICES.map((item) => (
                  <tr key={item.type} className="border-t border-gf-border first:border-t-0">
                    <th scope="row" className="px-3 py-2.5 text-left font-normal text-gf-black">
                      {item.type}
                    </th>
                    <td className="px-3 py-2.5 font-bold text-gf-black">{item.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
