"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/Chip";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import LegalDialogTrigger from "@/components/legal/LegalDialogTrigger";
import { submitQuoteChatAction } from "@/app/actions/submitQuoteChatAction";
import { cn } from "@/lib/utils";
import { ChatBrandHeader } from "@/components/quote/chat/ChatBrandHeader";
import { TypingBubble } from "@/components/quote/chat/TypingBubble";
import {
  BUDGET_MAX_MAN_WON,
  BUDGET_QUESTION,
  BUDGET_SKIP_LABEL,
  CHAT_STEPS,
  EXCLUSIVE_FEATURE_LABELS,
  getNextStep,
  getStepQuestion,
  PRO_ONLY_OPTION_LABELS,
  SITE_LABEL_BASIC,
  WON_PER_MAN_WON,
  type ChatStepId,
} from "@/components/quote/chat/chatFlow";

// 예산 답변 말풍선은 고정 id로 둬서 결과 화면에서 돌아와 다시 답해도 하나만 남긴다
const BUDGET_TURN_ID = "user-budget";

// 휴대폰 번호만 받는 단순한 입력이라 Step04ContactInfo.tsx의 카카오 ID 분기는 가져오지
// 않고, 숫자만 추출해 010-1234-5678 형태로 포맷팅하는 부분만 재사용한다.
function formatPhoneNumber(digits: string): string {
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
}

interface ChatTurn {
  id: string;
  role: "ai" | "user";
  text: string;
}

interface ChatAnswers {
  target: string | null;
  site: string | null;
  response: string | null;
  branding: string | null;
  care: string | null;
}

const INITIAL_ANSWERS: ChatAnswers = {
  target: null,
  site: null,
  response: null,
  branding: null,
  care: null,
};

// 입력창으로 보낸 메시지에 대한 안내 (버튼 선택 유도)
const BUTTON_GUIDE_MESSAGE =
  "직접 대화하는 기능은 아직 준비 중이에요 🙏\n아래 버튼을 눌러 선택해주시면 바로 안내해드릴게요!";

// 사용자 선택 후 AI 답변이 나타나기까지의 지연(ms)
const AI_TYPING_DELAY_MS = 900;

interface QuoteChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuoteChatModal({ open, onOpenChange }: QuoteChatModalProps) {
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    { id: "ai-target", role: "ai", text: CHAT_STEPS.target.question },
  ]);
  const [step, setStep] = useState<ChatStepId>("target");
  const [answers, setAnswers] = useState<ChatAnswers>(INITIAL_ANSWERS);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  // 만원 단위 숫자 문자열. 빈 문자열이면 미입력(건너뜀)
  const [budgetInput, setBudgetInput] = useState("");
  const [nameValue, setNameValue] = useState("");
  const [phoneValue, setPhoneValue] = useState("");
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [typing, setTyping] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const turnIdRef = useRef(0);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, typing]);

  // 언마운트 시 대기 중인 AI 답변 타이머 정리
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  function resetChat() {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    setTyping(false);
    setChatInput("");
    setStarted(false);
    setTurns([{ id: "ai-target", role: "ai", text: CHAT_STEPS.target.question }]);
    setStep("target");
    setAnswers(INITIAL_ANSWERS);
    setSelectedFeatures([]);
    setBudgetInput("");
    setNameValue("");
    setPhoneValue("");
    setAgreedPrivacy(false);
    setDetailsOpen(false);
    setSubmitting(false);
    turnIdRef.current = 0;
  }

  function handleOpenChange(next: boolean) {
    if (!next) resetChat();
    onOpenChange(next);
  }

  function nextTurnId(prefix: string) {
    turnIdRef.current += 1;
    return `${prefix}-${turnIdRef.current}`;
  }

  function handleSelectOption(label: string) {
    if (typing) return;
    let updatedAnswers: ChatAnswers = answers;
    if (
      step === "target" ||
      step === "site" ||
      step === "response" ||
      step === "branding" ||
      step === "care"
    ) {
      updatedAnswers = { ...answers, [step]: label };
    }
    setAnswers(updatedAnswers);

    const nextStepId = getNextStep(step, updatedAnswers);
    setStep(nextStepId);

    setTurns((prev) => [...prev, { id: nextTurnId("user"), role: "user", text: label }]);

    if (nextStepId === "done" || nextStepId === "result") return;

    queueAiTurn(getStepQuestion(nextStepId));
  }

  function handleFeaturesDone() {
    if (typing) return;
    setStep(getNextStep("features"));
    queueAiTurn(BUDGET_QUESTION);
  }

  function handleBudgetChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
    setBudgetInput(digits ? String(Math.min(Number(digits), BUDGET_MAX_MAN_WON)) : "");
  }

  function submitBudget(skip: boolean) {
    if (typing) return;
    const text = skip ? BUDGET_SKIP_LABEL : `${Number(budgetInput).toLocaleString("ko-KR")}만원`;
    if (skip) setBudgetInput("");
    setTurns((prev) => [
      ...prev.filter((turn) => turn.id !== BUDGET_TURN_ID),
      { id: BUDGET_TURN_ID, role: "user", text },
    ]);
    setStep(getNextStep("budget"));
  }

  function handleBudgetSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (canSubmitBudget) submitBudget(false);
  }

  // 바로 답하지 않고 "작성 중" 말풍선을 보여준 뒤 AI 말풍선을 추가한다.
  function queueAiTurn(text: string) {
    setTyping(true);
    const aiTurnId = nextTurnId("ai");
    typingTimerRef.current = setTimeout(() => {
      setTurns((prev) => [...prev, { id: aiTurnId, role: "ai", text }]);
      setTyping(false);
    }, AI_TYPING_DELAY_MS);
  }

  // 이 챗봇은 버튼 선택으로 진행하는 흐름이라 입력창은 보조 수단이다. 입력한 내용은 답변으로
  // 쓰지 않고, AI가 버튼 선택을 안내한다.
  function handleSendMessage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || typing) return;
    setChatInput("");
    setTurns((prev) => [...prev, { id: nextTurnId("user"), role: "user", text }]);
    queueAiTurn(BUTTON_GUIDE_MESSAGE);
  }

  function toggleFeature(label: string) {
    setSelectedFeatures((prev) => {
      if (EXCLUSIVE_FEATURE_LABELS.includes(label)) {
        return prev.includes(label) ? [] : [label];
      }
      const withoutExclusive = prev.filter((f) => !EXCLUSIVE_FEATURE_LABELS.includes(f));
      return withoutExclusive.includes(label)
        ? withoutExclusive.filter((f) => f !== label)
        : [...withoutExclusive, label];
    });
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPhoneValue(formatPhoneNumber(e.target.value.replace(/\D/g, "")));
  }

  const canSubmitBudget = Number(budgetInput) > 0;

  const phoneDigits = phoneValue.replace(/\D/g, "");
  const canSubmitResult =
    nameValue.trim().length > 0 && phoneDigits.length >= 10 && agreedPrivacy && !submitting;

  async function handleSubmitResult() {
    if (!canSubmitResult) return;

    setSubmitting(true);
    try {
      await submitQuoteChatAction({
        target: answers.target ?? "",
        site: answers.site ?? "",
        response: answers.response ?? "",
        branding: answers.branding ?? "",
        care: answers.care ?? "",
        features: selectedFeatures,
        budgetWon: budgetInput ? Number(budgetInput) * WON_PER_MAN_WON : null,
        contactName: nameValue.trim(),
        contactValue: phoneValue,
      });
      setStep("done");
      toast.success("상담 신청이 접수됐어요.");
    } catch {
      toast.error("접수에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentOptions =
    !typing &&
    (step === "target" ||
      step === "site" ||
      step === "response" ||
      step === "branding" ||
      step === "care")
      ? CHAT_STEPS[step].options.filter(
          // 베이직(정적)은 DB가 없어 문의 내역·결제 응대와 Care Standard·Plus 대상이 아니다
          (option) =>
            !(answers.site === SITE_LABEL_BASIC && PRO_ONLY_OPTION_LABELS.includes(option.label)),
        )
      : null;

  const summaryLines = [
    answers.target,
    answers.site,
    answers.response,
    answers.branding,
    answers.care,
    selectedFeatures.length > 0 ? selectedFeatures.join(", ") : null,
    budgetInput ? `예산 ${Number(budgetInput).toLocaleString("ko-KR")}만원` : null,
  ].filter((line): line is string => Boolean(line));

  const chatActive = started && step !== "result" && step !== "done";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex h-[min(680px,85vh)] flex-col gap-0 p-0 sm:max-w-md">
        {!chatActive && <ChatBrandHeader className="shrink-0 border-b border-gf-border pb-4" />}

        {!started ? (
          <div key="intro" className="flex min-h-0 flex-1 flex-col justify-between p-5">
            <p className="whitespace-pre-line text-lg font-bold leading-relaxed text-gf-black">
              {`안녕하세요 👋\n브랜딩부터 홈페이지까지 궁금하신가요?\n\n몇 가지만 선택하면 담당 매니저가 더 빠르고\n정확하게 상담해드릴 수 있어요.\n약 30초 정도면 충분해요!`}
            </p>
            <Button
              type="button"
              size="lg"
              onClick={() => setStarted(true)}
              className="h-14 w-full rounded-2xl text-base font-bold"
            >
              챗봇 상담 시작하기
            </Button>
          </div>
        ) : step === "result" || step === "done" ? (
          // key로 화면 단위를 구분해야 채팅 → 결과 전환 시 DOM이 재사용되어 스크롤 위치가 남지 않는다.
          <div key="result" className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
            {step === "done" ? (
              <p className="whitespace-pre-line text-base font-semibold leading-relaxed text-gf-black">
                {"신청이 접수됐어요! 🙌\n입력하신 번호로 담당 매니저가 곧 연락드릴게요."}
              </p>
            ) : (
              <>
                <div>
                  <h3 className="text-xl font-extrabold text-gf-black">
                    예상 견적이 준비됐어요! 🎉
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gf-gray2">
                    {
                      "선택해주신 내용을 바탕으로 담당 매니저가 맞춤 견적을 안내해드릴게요.\n\n견적을 받아보실 이름과 휴대폰 번호를 입력해주세요."
                    }
                  </p>
                </div>

                <Input
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  placeholder="이름"
                  aria-label="이름"
                  className="h-11"
                />

                <Input
                  value={phoneValue}
                  onChange={handlePhoneChange}
                  placeholder="010 - 0000 - 0000"
                  aria-label="휴대폰 번호"
                  className="h-11"
                />

                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gf-black">
                    <Checkbox checked={agreedPrivacy} onCheckedChange={setAgreedPrivacy} />
                    [필수] 개인정보 수집 및 이용 동의
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDetailsOpen((prev) => !prev)}
                    className="h-auto w-full justify-start rounded-lg px-3 py-2 text-left text-xs font-normal text-gf-gray2"
                  >
                    {detailsOpen ? "▼" : "▶"} 수집·이용 내용 자세히 보기
                  </Button>
                  {detailsOpen && (
                    <div className="flex flex-col gap-2 rounded-lg bg-gf-bg p-3 text-xs leading-relaxed text-gf-gray2">
                      <p>
                        <span className="font-semibold text-gf-black">수집 목적</span>
                        <br />
                        브랜딩·홈페이지 제작 간편 견적 상담 안내
                      </p>
                      <p>
                        <span className="font-semibold text-gf-black">수집 항목</span>
                        <br />
                        이름, 휴대전화번호, 필요 서비스, 홈페이지 형태, 응대 방식, 브랜딩 범위,
                        유지보수, 필요 기능, 희망 예산(선택)
                      </p>
                      <p>
                        <span className="font-semibold text-gf-black">동의 거부</span>
                        <br />
                        동의하지 않으셔도 되지만, 거부 시 견적 상담 연락을 드릴 수 없어요.
                      </p>
                      <LegalDialogTrigger
                        type="privacy"
                        className="self-start text-gf-orange underline underline-offset-2"
                      >
                        전체 개인정보처리방침 보기
                      </LegalDialogTrigger>
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-gf-bg p-4">
                  <p className="mb-2 text-xs font-semibold text-gf-gray2">내 예상 구성</p>
                  <div className="flex flex-col gap-1">
                    {summaryLines.map((line) => (
                      <p key={line} className="text-sm font-bold text-gf-orange">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>

                <p className="text-center text-xs text-gf-gray2">
                  ⓘ 상세 견적 안내를 위해 담당자가 연락드릴 수 있습니다.
                </p>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep("budget")}
                    disabled={submitting}
                    aria-label="이전 단계로 돌아가기"
                    className="h-14 shrink-0 gap-1 rounded-2xl px-5 text-base font-bold"
                  >
                    <ChevronLeft className="h-5 w-5" />
                    이전
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSubmitResult}
                    disabled={!canSubmitResult}
                    className="h-14 min-w-0 flex-1 rounded-2xl text-base font-bold"
                  >
                    {submitting ? "접수 중..." : "내 예상 견적 문자로 받기"}
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <div
              key="chat"
              ref={scrollRef}
              role="log"
              aria-live="polite"
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pb-5"
            >
              <ChatBrandHeader className="pb-4" />
              {turns.map((turn) =>
                turn.role === "ai" ? (
                  <div key={turn.id} className="flex max-w-[90%] items-end gap-2 self-start">
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-gf-border bg-gf-black">
                      <Image
                        src="/logo_gbk.webp"
                        alt=""
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                    <div className="whitespace-pre-line rounded-3xl border border-gf-border bg-gf-bg px-4 py-3 text-[15px] leading-relaxed text-gf-black">
                      {turn.text}
                    </div>
                  </div>
                ) : (
                  <div
                    key={turn.id}
                    className="max-w-[85%] self-end break-words rounded-3xl bg-gf-orange px-4 py-3 text-[15px] leading-relaxed text-white"
                  >
                    {turn.text}
                  </div>
                ),
              )}

              {typing && <TypingBubble />}

              {currentOptions && (
                <div className="flex flex-wrap gap-2 pl-10">
                  {currentOptions.map((option) => (
                    <Chip
                      key={option.label}
                      onClick={() => handleSelectOption(option.label)}
                      className="shrink-0 rounded-full border-gf-border bg-gf-white px-4 py-2.5 text-sm font-bold text-gf-black hover:border-gf-orange hover:text-gf-orange"
                    >
                      {option.label}
                    </Chip>
                  ))}
                </div>
              )}

              {step === "features" && !typing && (
                <div className="flex flex-col gap-3 pl-10">
                  <div className="flex flex-wrap gap-2">
                    {CHAT_STEPS.features.options.map((option) => {
                      const active = selectedFeatures.includes(option.label);
                      return (
                        <Chip
                          key={option.label}
                          active={active}
                          onClick={() => toggleFeature(option.label)}
                          className={cn(
                            "shrink-0 rounded-full border-gf-border bg-gf-white px-4 py-2.5 text-sm font-bold text-gf-black hover:border-gf-orange hover:text-gf-orange",
                            active && "border-gf-orange bg-gf-orange-bg text-gf-orange",
                          )}
                        >
                          {option.label}
                        </Chip>
                      );
                    })}
                  </div>
                  <Button
                    type="button"
                    onClick={handleFeaturesDone}
                    disabled={selectedFeatures.length === 0}
                    className="h-14 w-full rounded-2xl text-base font-bold"
                  >
                    다음
                  </Button>
                </div>
              )}

              {step === "budget" && !typing && (
                <div className="flex flex-col gap-3 pl-10">
                  <form onSubmit={handleBudgetSubmit} className="flex items-center gap-2">
                    <Input
                      value={budgetInput ? Number(budgetInput).toLocaleString("ko-KR") : ""}
                      onChange={handleBudgetChange}
                      inputMode="numeric"
                      placeholder="예: 300"
                      aria-label="희망 예산 (만원)"
                      className="h-11 min-w-0 flex-1"
                    />
                    <span className="shrink-0 text-sm font-bold text-gf-black">만원</span>
                    <Button
                      type="submit"
                      disabled={!canSubmitBudget}
                      className="h-11 shrink-0 rounded-xl px-5 text-sm font-bold"
                    >
                      다음
                    </Button>
                  </form>
                  <div className="flex flex-wrap gap-2">
                    <Chip
                      onClick={() => submitBudget(true)}
                      className="shrink-0 rounded-full border-gf-border bg-gf-white px-4 py-2.5 text-sm font-bold text-gf-black hover:border-gf-orange hover:text-gf-orange"
                    >
                      {BUDGET_SKIP_LABEL}
                    </Chip>
                  </div>
                </div>
              )}
            </div>

            {/* 하단 고정 입력창 */}
            <form
              onSubmit={handleSendMessage}
              className="flex shrink-0 items-center gap-2 border-t border-gf-border bg-gf-white p-3"
            >
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="아래 버튼을 선택해주세요"
                aria-label="메시지 입력"
                maxLength={100}
                disabled={typing}
                className="h-12 rounded-full px-4 text-[15px]"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!chatInput.trim() || typing}
                aria-label="메시지 보내기"
                className="h-12 w-12 shrink-0 rounded-full"
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
