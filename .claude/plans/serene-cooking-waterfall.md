# gospelfix.pay — 사용자(송금하는 사람) 화면 UX/UI, 모바일 우선

## Context
QR을 스캔한 사람이 보는 화면이 지금은 계좌 정보 표 + 버튼 두세 개뿐이다(`src/components/TransferView.tsx`). 참고 이미지(Free4QR "손님이 보는 화면")처럼 **금액이 먼저 보이고, 한 손으로 누르기 쉬운 하단 고정 버튼과 4열 금융앱 그리드**가 있는 모바일 화면으로 다시 만든다. 이전 플랜(백엔드 필요 여부)은 다른 작업이라 대체한다(결론: 백엔드 불필요, 서명은 별도 후속).

사용자 확정 사항: ① 앱 버튼은 **글자 타일, 로고 없음** ② **토스만 사전입력 연결**, 나머지는 복사 안내 ③ 디자인은 **기존 규칙 유지**(검정 포인트, 그림자 없음, 테두리 1px, shadcn 토큰) — 이미지에서는 레이아웃·흐름만 차용 ④ shadcn 의존성 **설치 승인**.

## 화면 구성 (390px 기준 1열, 데스크톱도 `max-w-sm` 한 칸)
위에서 아래로:
1. **상단 얇은 헤더**: "가스펄픽스" 글자 + "송금 안내". 로고 이미지 없음.
2. **금액 강조 영역**: "보낼 금액" 라벨 + 금액(24px/600). 가장 먼저 눈에 들어오게.
3. **입금 정보 카드**(shadcn `Card`): 받는 은행 / 계좌번호(`font-mono`) / 예금주(있을 때만). 행 구분선 `divide-border`.
4. **금융앱 그리드**("자주 쓰는 앱", 4열 × 2행): shadcn `Button` outline 타일, 앱 이름 글자만.
   - 토스: `<a className={buttonVariants({variant:"outline"})}>` 로 `supertoss://` 딥링크(사전입력). 은행명 미인식으로 `buildUrl`이 `null`이면 토스 타일은 복사 안내 타일로 대체.
   - 국민·농협·카카오·신한·우리·하나·케뱅: 탭하면 계좌번호를 복사하고 인라인 안내 "계좌번호가 복사됐어요. ○○ 앱을 열어 붙여넣어 주세요." (앱을 열지 않음, 미확인 스킴 금지)
5. **하단 고정 바**(`sticky bottom-0`, 위 테두리 1px, `pb-[env(safe-area-inset-bottom)]`): 주 버튼 "계좌번호 복사"(검정, 48px, 화면당 하나). 복사 결과는 `role="status"` 인라인 문구("복사됐어요"), 토스트 라이브러리 추가 없음.
6. **짧은 사용 안내**(3단계: 복사 → 금융앱 열기 → 붙여넣고 금액·예금주 확인) + 기존 고지문(제휴 아님·보내기 전 확인, 항상 노출) + 앱이 안 열릴 때 안내.
7. **상태 화면**: 로딩(깜빡임 방지용 빈 영역), 유효하지 않은 링크(카드 + `role="alert"`, QR을 다시 만들라는 안내).

모바일 세부: 탭 영역 최소 48px, `min-h-dvh`, 하단 바가 본문을 가리지 않도록 본문 하단 여백 확보, 360px 폭에서도 4열 타일 이름이 줄바꿈 없이 들어가는지 확인(넘치면 `text-[13px]` 유지·열 간격 8px 조정).

## 구현 (오케스트레이션 순서, `.claude/rules/orchestration.md`)
0. **메인 세션(승인 완료)**: `yarn add @base-ui/react class-variance-authority lucide-react`, `yarn add -D shadcn`(CLI 필요 시) → `npx shadcn@latest add button card`. `git diff --stat yarn.lock`이 비정상적으로 크면 되돌리고, `@types/react` 이중 설치 문제(`resolutions`)를 확인한다. (에이전트는 설치하지 않음)
1. **transfer-logic**: `src/lib/apps.ts`에 복사 안내 전용 앱 목록(`COPY_GUIDE_APPS: {id, name}[]`)을 추가. `FINANCE_APPS`(토스)는 그대로, `parseTransferHash`는 변경 없음. (`lib`는 react·next 비의존 유지)
2. **ui-writer** (1과 독립이라 병렬 가능한 부분은 병렬):
   - `src/app/globals.css`에 `docs/09-shadcn-tokens.md`의 `:root` 변수 추가, `tailwind.config.ts`에 shadcn 색 매핑, `src/lib/utils.ts`(`cn`) 생성.
   - `src/components/ui/button.tsx`·`card.tsx`는 shadcn으로 교체/추가, 기존 커스텀 `ui/Button.tsx` 삭제(호출부 전부 이전).
   - `TransferView.tsx`를 분리: 도메인 컴포넌트 `components/transfer/`(`AmountHero`, `AccountCard`, `AppGrid`, `CopyBar`, `InvalidLink`)로 쪼개고 `TransferView`는 상태 분기+조합만. `font-bold` → `font-semibold`, `gray-*` → 변수 클래스.
   - `layout.tsx`: `bg-background text-foreground`, viewport 메타(모바일 확대 허용), `themeColor`.
3. **docs-keeper**: 금액 강조 24px/600을 `docs/03-typography.md`·`design.shadcn.md`에 추가(굵기는 400/600 유지), `docs/07-components.md`에 앱 그리드·하단 고정 바 추가, `docs/README.md` 어긋남 표 갱신(shadcn 이전 완료분 삭제).
4. **code-reviewer**: APPROVED 후에만 커밋(메인 세션이 직접 커밋·푸시).

## 재사용할 기존 코드
- `parseTransferHash`·`Transfer`(`src/lib/parseTransfer.ts`): 입력 검증 단일 관문, 변경 없음.
- `FINANCE_APPS[].buildUrl`(`src/lib/apps.ts`): 토스 딥링크와 은행명 별칭 정규화.
- 기존 복사 로직(`navigator.clipboard.writeText` + 1.5초 상태)을 `CopyBar`/`AppGrid` 공용 훅 `useCopy`로 추출(같은 코드 2곳 반복 방지).

## 규칙 확인 포인트 / 법적 주의
- 금융앱 **로고·상표 없음**, "송금" 표기, 면책 단정 문구 없음, 계좌정보는 fragment만(화면에서 `console`·저장소·외부 요청 없음).
- 이미지의 "서버에 저장되지 않아요" 류 **신뢰 문구는 단정 표현이 될 수 있어** 넣을지 문구를 `license-counsel`로 확인한 뒤에만 추가(기본 계획은 넣지 않음).
- 앱 이름을 글자로 나열하는 것은 로고 사용과 달리 위험이 낮지만, 구현 전 `license-counsel`에 한 번 확인한다.

## 검증
- `npx tsc --noEmit` → `yarn lint` → `yarn build`, 빌드 결과 `out/`에 외부 URL(폰트·CDN) 없음.
- `yarn dev`(3002) + Playwright로 390×844, 360×640, 데스크톱 폭 스크린샷:
  - 정상(토스 인식 은행), 비토스 은행(예: 기업 → 토스 타일이 복사 안내로 대체), 필수값 누락/범위 초과/제어문자 → 유효하지 않은 링크, 해시 없음.
  - 복사 버튼·타일 탭 시 안내 문구, 하단 바가 마지막 문구를 가리지 않는지, `supertoss://` href 값.
- 가짜 계좌번호만 사용. **실기기(토스 설치 폰) 확인은 사용자 몫**(비공식 스펙).
- 커밋은 요청 시에만, `code-reviewer` APPROVED 후.
