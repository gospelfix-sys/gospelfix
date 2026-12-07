"use server";

import { headers } from "next/headers";
import { serverFetch } from "@/lib/serverFetch";
import {
  skipsHomepageSteps,
  TARGET_LABEL_BOTH,
  WON_PER_MAN_WON,
} from "@/components/quote/chat/chatFlow";

export interface ChatQuoteAnswers {
  target: string;
  site: string;
  response: string;
  branding: string;
  care: string;
  features: string[];
  /** 고객이 입력한 희망 예산(원). 모르겠다고 건너뛰었으면 null */
  budgetWon: number | null;
  contactName: string;
  contactValue: string;
}

export async function submitQuoteChatAction(answers: ChatQuoteAnswers): Promise<string> {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? hdrs.get("x-real-ip") ?? null;
  const userAgent = hdrs.get("user-agent") ?? null;
  const referer = hdrs.get("referer") ?? null;

  const projectSummary = [
    `필요 서비스: ${answers.target}`,
    `홈페이지: ${answers.site}`,
    `응대: ${answers.response}`,
    `브랜딩: ${answers.branding}`,
    `유지보수: ${answers.care}`,
    `필요 기능: ${answers.features.join(", ")}`,
    ...(answers.budgetWon !== null
      ? [`예산: ${(answers.budgetWon / WON_PER_MAN_WON).toLocaleString("ko-KR")}만원`]
      : []),
  ]
    // 브랜딩 전용 선택은 홈페이지 관련 답변이 비어 있어 해당 줄을 뺀다
    .filter((line) => !line.endsWith(": "))
    .join("\n");

  // 브랜딩 전용·홈페이지 불필요는 branding, 둘 다 필요하면 branding+homepage로 분류한다
  const selectedCategories = skipsHomepageSteps(answers)
    ? ["branding"]
    : answers.target === TARGET_LABEL_BOTH
      ? ["branding", "homepage"]
      : ["homepage"];

  const { id } = await serverFetch<{ id: string }>("/api/quotes", {
    method: "POST",
    body: JSON.stringify({
      selectedCategories,
      selectedItems: [],
      schedule: null,
      stylePreferences: [],
      targetAge: null,
      contactName: answers.contactName,
      contactValue: answers.contactValue,
      contactEmail: null,
      businessNumber: null,
      projectSummary,
      referenceUrls: [],
      estimatedTotal: 0,
      customerEstimate: answers.budgetWon,
      shopIndustry: null,
      shopStatus: null,
      productionScope: null,
      requiredFeatures: [],
      needsSystemDev: false,
      utmParams: {},
      ipAddress: ip,
      userAgent,
      referer,
    }),
  });

  return id;
}
