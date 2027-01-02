---
name: project_quote_chat_modal_feature
description: /layer, /about 공용 "AI 견적 받아보기" 버튼을 /quote 5단계 마법사 대신 채팅형 모달로 전환한 신규 기능 — 구현 완료 (2026-10-13), 2026-11-04 복원 + 가격표 기준으로 질문 재설계
metadata:
  type: project
---

`QuoteFloatingButton`(components/main/QuoteFloatingButton.tsx, `/layer`·`/about` 공용)의
"AI 견적 받아보기" 버튼이 `/quote` 5단계 마법사로 이동하는 대신, 같은 페이지 위에 뜨는
채팅형 모달(`QuoteChatModal`)을 열도록 전환됐다. 경쟁사 "조은마케팅 간편견적" 챗봇
스크린샷을 참고해 단계별로 만들어졌다.

**구성 파일**
- `src/components/quote/chat/chatFlow.ts` — 단계 ID(`ChatStepId`)·질문/옵션 데이터·
  `getNextStep()` 순수 함수. `format`이 "여러 메뉴와 페이지"일 때만 `pageCount` 단계를
  거치는 분기 포함.
- `src/components/quote/chat/QuoteChatModal.tsx` — 메인 UI. 환영 화면 → 버튼형 질문
  5개(purpose/format/[pageCount]/showcase/features, features만 다중 선택) → 결과 화면
  (전화번호 입력 + 개인정보 동의 체크박스 + 아코디언 + 답변 요약 박스 + 제출 버튼) → 완료
  화면.
- `src/app/actions/submitQuoteChatAction.ts` — Server Action, 기존 `/api/quotes` Route
  Handler(→ cms.api `POST /api/v1/quotes`)를 재사용. 처음엔 `contactName`을 받지 않고
  `"AI 챗봇 간편견적 (이름 미입력)"` placeholder로 채웠으나, 이후 사용자 요청으로 결과
  화면에 "이름" 입력 필드를 추가해 `ChatQuoteAnswers.contactName`을 실제 사용자 입력값으로
  받도록 변경됨 — placeholder 상수는 제거됨.

**이 기능은 기존 `/quote` 5단계 마법사와 완전히 독립적이다** — 실시간 가격 계산을 하지
않고, 선택지만 모아 리드(lead)로 저장 후 담당 매니저가 후속 연락하는 가벼운 상담 신청
퍼널이다. `/quote`의 `calculateQuote`/`QuoteWizardState`는 건드리지 않음.

**명시적으로 구현하지 않은 것**: SMS 발송(이 프로젝트엔 범용 SMS 인프라가 없음 — 카카오
알림톡용 Solapi만 존재하고 이 기능과 무관), 실시간 가격 계산. 둘 다 사용자가
AskUserQuestion으로 범위 밖임을 명시적으로 확인함.

**Why:** 경쟁사 UX를 참고하되 이 프로젝트 실정(가격 비공개 정책, SMS 미구축, 실제
개인정보처리방침 내용)에 맞게 축소·각색해서 구현했다 — 레퍼런스 스크린샷을 그대로
베끼지 않은 이유는 [[feedback_dont_copy_reference_ui_labeling_scheme]] 참고.

**How to apply:** 이 기능을 다시 수정/확장할 때는 위 3개 파일이 전부다(별도 route나
DB 테이블 신설 없음). `/layer`·`/about` 양쪽에서 브라우저로 전체 플로우(페이지 수 분기
포함)를 직접 테스트했고, cms.api 로그에서 `POST /api/v1/quotes 201`로 실제 저장까지
확인 완료.

## 2026-10-23 UI 개편 (카카오 채널형 대화 UI) — 의도와 남은 과제

- 상단 중앙 브랜드 헤더(로고·GOSPELFIX·태그라인)가 대화 영역 맨 위에 스크롤과 함께 놓이고, AI 답변 전 "작성 중" 점 세 개 말풍선(0.9초)을 거친다. 결과 화면엔 "이전"(→ features 단계) 버튼, 하단엔 고정 입력창이 있다.
- **하단 입력창은 의도적으로 "버튼 선택 유도용 보조 수단"이다.** 사용자는 "왠만하면 안 쓰고 버튼을 선택하게 유도"하길 원한다. 입력한 글은 답변으로 쓰지 않고, AI가 "직접 대화하는 기능은 아직 준비 중이에요 🙏 / 아래 버튼을 눌러 선택해주시면 바로 안내해드릴게요!"라고 안내한다(`BUTTON_GUIDE_MESSAGE`). 문구에 "자유 입력" 같은 딱딱한 용어는 쓰지 말 것(사용자 지시).

**Why:** 이 챗봇은 AI 응답 서버 없이 `chatFlow.ts` 선택지로만 진행되는 리드 수집 퍼널이라, 자유 텍스트를 답변으로 받으면 `getNextStep` 분기("여러 메뉴와 페이지" 라벨 일치 여부)가 깨진다.

**How to apply:** 자유 대화를 실제로 지원하려면 AI 응답 API(cms.api 쪽 작업 포함)가 먼저 필요하다 — 입력창 로직만 고쳐선 안 된다.

**미처리 후속(code-reviewer Minor, 2026-10-23):** ① 제출 중 모달을 닫으면 `resetChat` 이후 `handleSubmitResult`의 `setStep("done")`이 뒤늦게 실행돼 다음에 열었을 때 완료 화면이 뜰 수 있음(기존 로직의 레이스) ② 타이핑이 끝나도 입력창에 포커스가 돌아오지 않음 ③ `role="log" aria-live` 안에 `TypingBubble`의 `role="status"`가 겹쳐 스크린리더가 중복 낭독 ④ `Chip`이 단일 선택 칩에도 `aria-pressed="false"`를 붙임(고칠 땐 호출부가 아니라 `Chip.tsx` 정의를 수정).

## 2026-11-04 복원 + 가격표 정렬 (위 "구성/분기" 설명은 이 절이 우선)

- 챗봇이 어느 시점에 사라졌던 것을 git 히스토리(c99476a^)에서 복원했다. 복원 시 CSS keyframes 의존 모션은 motion/react로 이식(이미지 `quote-model-rise-in`이 없어져 안 보였던 문제). `/layer`는 쿠키 배너를 숨기므로 `COOKIE_BANNER_HIDDEN_PATHS`(useCookieConsent.ts)를 버튼 위치 계산과 공유한다.
- 질문 흐름을 `pricingData.ts` 가격표 축에 맞춰 교체: target(대상) → site(1페이지/멀티) → response(응대) → branding → care(Care Basic/Standard/Plus/없음) → features(복수: 관리자 화면·통계 리포트·광고소재, 배타 라벨 유지) → result. `pageCount` 분기는 삭제, `getNextStep(current)`은 선형. `projectSummary` 키도 "대상/홈페이지/응대/브랜딩/유지보수/필요 기능"으로 변경.
- 선택지 문구는 가격표 문구와 동일하게 하드코딩돼 있다(import 아님).

**Why:** 사용자가 "가격 테이블과 챗봇 버튼 리스트가 맞는지 확인하고 안 맞으면 수정"을 요청 — 기존은 일반 홈페이지 설문(페이지 수·게시판 등)이라 상담이 플랜 선택으로 이어지지 않았다.

**How to apply:** `pricingData.ts`의 플랜 항목/문구를 바꾸면 `chatFlow.ts` 선택지도 같이 고친다. 중간 단계에 가격을 노출하지 않는다([[feedback_quote_price_display]]). cms.api가 projectSummary의 옛 키를 파싱하는지는 미확인.

## 2026-12-06 서비스 범위 확장 (위 흐름 설명보다 이 절이 우선)

- 첫 질문 `target`이 "어떤 상황의 사업장이신가요?"에서 **"어떤 서비스가 필요하신가요?"**(브랜딩 전용 / 홈페이지·쇼핑몰 / 브랜딩부터 홈페이지까지 / 잘 모르겠어요)로 바뀌었다. 히어로의 "브랜딩부터 온라인까지" 서비스 범위를 챗봇에도 반영하라는 사용자 요청.
- `site` 선택지는 "정적/동적" 대신 비전문가용 문구(소개·문의만 받는 간단한 홈페이지(베이직) / 로그인·게시판 등 기능이 있는 홈페이지(프로) / 상품을 판매하는 쇼핑몰(프로) / 홈페이지는 필요 없어요). 사용자가 "직관적으로 쉽게 이해할 수 있게"를 요구했다.
- 분기: `target`이 브랜딩 전용이면 target→branding→result, `site`가 "필요 없어요"면 site→branding→result. 판단은 `chatFlow.ts`의 `skipsHomepageSteps()` 한 곳, `getNextStep(current, answers?)`와 결과 화면 "이전" 버튼이 공유한다. 접수 요약은 `필요 서비스:` 키로 바뀌고 빈 답변 줄은 뺀다.
- 후속 결정(같은 날, 미커밋): 쇼핑몰은 **프로 플랜 범위**로 확정 — 사용자가 "가격표에 쇼핑몰 명시"를 골라 `pricingData.ts` 프로 "추가 기능"에 "쇼핑몰"을 넣었다. `selectedCategories`는 `submitQuoteChatAction.ts`에서 브랜딩 전용·홈페이지 불필요 → `["branding"]`, `TARGET_LABEL_BOTH`("한 번에") → `["branding","homepage"]`, 그 외 `["homepage"]`. cms.api `selected_categories`는 text[] NOT NULL에 enum이 없어 새 값 `branding`이 통과하며, 관리자 화면은 join해서 표시만 한다(cms.api가 이 값으로 필터·통계를 쓰기 시작하면 이름을 맞춰야 함). FAQ "챗봇으로 상담신청"은 플로팅 버튼 문구와 일치해 불일치가 아니었다(하단 CTA "챗봇으로 무료 상담"과 혼동한 리뷰어 오판).

**Why:** 챗봇이 홈페이지 설문이라 히어로가 약속하는 브랜딩·쇼핑몰 서비스 상담이 이어지지 않았다.

**How to apply:** 챗봇 단계를 추가·삭제하면 `getNextStep`뿐 아니라 `skipsHomepageSteps` 분기와 모달의 "이전" 이동을 함께 확인한다.

## 2026-11-04 후속: "의뢰" 포지셔닝 + /api/quotes 검증 + 방침 정합성

- 버튼 문구가 "AI 견적 받아보기" → 플로팅 버튼 "챗봇으로 의뢰하기", 모달 시작 버튼 "챗봇 상담 시작하기"로 바뀌었다. 사용자는 이 기능을 "AI 견적"이 아니라 **챗봇으로 의뢰하는 리드 접수**로 부르길 원한다(`/about`·`/layer` 카피에서도 "AI"를 챗봇/시스템 표현으로 교체 중). 모달 결과 화면에는 아직 "예상 견적이 준비됐어요"·"문자로 받기" 같은 옛 견적 표현이 남아 있다(미결).
- `/api/quotes`는 비로그인 공개 쓰기 경로라 body를 그대로 넘기지 않고 허용 필드만 길이·타입 검증해 cms.api로 보낸다(이름 50자 등, 위반 시 400). 이 handler는 Server Action의 serverFetch 자기호출을 받으므로 요청 헤더가 최종 사용자 것이 아니다 → ip/UA/referer는 Server Action이 채운 값을 길이 제한만 걸어 신뢰한다(감사·차단 근거로 쓰지 말 것). 레이트 리밋은 없음.
- 챗봇이 수집하는 이름·휴대전화번호·선택 항목·IP·Referer를 `PrivacyContent.tsx` 1~3절에 반영했다(보유 기간은 "상담 목적 달성 시까지"로 임의 숫자 없이 기재). **방침 하단 시행일(2026-06-18)은 미갱신** — 사업·법무 판단 대기.

**Why:** 리뷰어가 "방침의 수집 항목에 상담 신청이 없어 동의 UI가 연결하는 방침과 실제 수집이 어긋난다"고 Major급으로 지적했다.

**How to apply:** 챗봇에서 수집 필드를 추가/변경하면 `PrivacyContent.tsx` 1~3절도 같이 고친다. 방침 문구는 코드가 실제 저장하는 필드를 기준으로 쓴다(실제보다 넓게 적는 쪽이 안전).
