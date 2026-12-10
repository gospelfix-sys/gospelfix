import { cn } from "@/lib/utils";
import { ExtraEditPriceDialog } from "@/components/marketing/ExtraEditPriceDialog";
import type { PricingPlan } from "@/components/marketing/pricingData";

interface EmphasizedTextProps {
  text: string;
  emphasis?: string;
}

// text 안에서 emphasis와 처음 일치하는 부분만 굵게 강조한다. 일치하지 않으면 그대로 출력
function EmphasizedText({ text, emphasis }: EmphasizedTextProps) {
  const index = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || index === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <strong className="font-extrabold">{emphasis}</strong>
      {text.slice(index + emphasis.length)}
    </>
  );
}

interface PricingPlanCardProps {
  plan: PricingPlan;
}

// h-full은 모바일 Swiper에서 슬라이드 높이를 가장 긴 카드에 맞추기 위한 것
export function PricingPlanCard({ plan }: PricingPlanCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-5 rounded-2xl border bg-gf-white p-6 md:p-8",
        plan.recommended
          ? "border-gf-orange shadow-[0_8px_32px_rgba(0,0,0,0.06)]"
          : "border-gf-border",
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-gf-black">{plan.name}</h3>
          {plan.recommended && (
            <span className="rounded-full bg-gf-orange-bg px-2 py-0.5 text-[11px] font-extrabold text-gf-orange">
              추천
            </span>
          )}
          {plan.badge && (
            <span className="rounded-full bg-gf-orange px-2 py-0.5 text-[11px] font-extrabold text-white">
              {plan.badge}
            </span>
          )}
        </div>
        <p className="flex flex-wrap items-baseline gap-x-1 text-gf-black">
          <span
            className={cn(
              "text-3xl font-black tracking-tight",
              plan.recommended && "text-gf-orange",
            )}
          >
            {plan.price}
          </span>
          <span className="text-sm font-medium text-gf-gray2">{plan.priceUnit}</span>
          <span className="ml-1 text-xs font-medium text-gf-gray2">세전 (부가세 별도)</span>
        </p>
      </div>

      {plan.tagline && <p className="text-sm font-bold text-gf-black">{plan.tagline}</p>}

      {plan.includes && (
        <p className="rounded-xl bg-gf-orange-bg px-3 py-2 text-sm font-bold text-gf-orange">
          {plan.includes}
        </p>
      )}

      <dl className="flex flex-col gap-3 border-t border-gf-border pt-5">
        {plan.features.map((feature) => (
          <div key={feature.label} className="flex flex-col gap-0.5">
            <dt className="text-[11px] font-bold text-gf-gray2">{feature.label}</dt>
            {(Array.isArray(feature.value) ? feature.value : [feature.value]).map(
              (line, index, lines) => (
                <dd
                  key={line}
                  className="flex flex-wrap items-center gap-x-2 text-sm break-keep text-gf-black"
                >
                  <EmphasizedText text={line} emphasis={feature.emphasis} />
                  {feature.extraEditPrices && index === lines.length - 1 && (
                    <ExtraEditPriceDialog planName={plan.name} />
                  )}
                </dd>
              ),
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
