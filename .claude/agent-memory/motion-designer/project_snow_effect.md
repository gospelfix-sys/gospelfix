---
name: snow-effect
description: 홈 눈 내림·쌓임 캔버스(SnowEffect) 결정과 함정 — data-snow-surface/-shape 표시 방식, z-[35] 위치, 조상 opacity 곱으로 퇴장 동기화, 비균일 스케일 반지름
metadata:
  type: project
---

2026-12-17 카페24 skin15 snowfall.js를 홈(/)으로 옮기며 정한 것.

1. 표면은 선택자 나열이 아니라 컴포넌트가 `data-snow-surface`(가림 판정 루트)로 표시하고, 실제 윗면 모양이 루트와 다르면 안쪽에 `data-snow-shape`를 둔다(플로팅 바는 합치기 때 커지는 주황 shell). 상담 카드는 인물 이미지가 카드 윗면을 덮어서 카드 대신 검정 CTA 알약과 "오늘 그만보기" 알약에 쌓는다.
2. 퇴장 동기화: 매 프레임 조상까지 opacity를 곱해서 globalAlpha로 쓴다 → AnimatePresence 페이드와 눈 더미가 같이 옅어진다(측정: bar 0.23일 때 눈 픽셀 56→14). isConnected가 false면 즉시 뺀다.
3. 함정: elementFromPoint는 pointer-events:none 요소를 건너뛴다 → landed 상태의 플로팅 바는 가림 판정에서 빠진다(어차피 페이드 중이라 문제는 없음). 캔버스도 같은 이유로 판정에 끼어들지 않는다.
4. 함정: 비균일 스케일 요소의 computed borderRadius는 transform 전 값이고 "X / Y" 형식이라 한 번만 읽으면 모서리가 어긋난다 → 매 프레임 축별 (rect/offset) 스케일을 곱하고 작은 쪽을 쓴다.
5. z-[35]: 플로팅 요소(z-30) 위, 쿠키 배너(z-40)·다이얼로그(z-50) 아래.
7. 2026-12-17: 표면이 한 프레임에 교대(플로팅 바→마감 CTA 바)하면 250ms 스캔 주기 때문에 75~150ms 눈 더미 공백이 생겼다 → syncSurfaces가 표면 소실·알파 0 전환을 감지하면 즉시 재스캔. 가림 판정은 윗변 곡선 위 3점만 본다(모바일 상담 카드가 CTA 카드 아래 절반을 덮어 중앙 점 판정에 걸려 눈이 안 쌓였음).
6. 측정 팁: 캔버스는 같은 origin이라 getImageData로 표면 윗변 띠의 알파 평균을 rAF마다 재면 눈 더미가 따라오는지·남는지를 숫자로 확인할 수 있다. 홈은 cms.api(:3001)가 떠 있어야 렌더된다.
8. 2026-12-17 워드마크 글자 윗면: `data-snow-glyphs`는 박스 표면(최대 20개·1280px)과 별도 경로. 같은 폰트로 오프스크린 캔버스에 Range 글자 좌표 + `fontBoundingBoxAscent`로 기준선을 되찾아 fillText → 열별 최상단 잉크(구멍·틈·overflow 잘림 자동 제외). 프로파일은 fonts.ready 이후·크기 변경 시에만 다시 잰다(모바일 주소창 resize로 쌓인 눈이 초기화되지 않게 resize에 묶지 않음). 함정: 4px 열에 박스용 drift 주기를 쓰면 톱니, 경사 옆면까지 그리면 윤곽선이 흘러내려 보임 → 완만한 drift + 그릴 때 5탭 평균 + 용량 하한 미만 열 제외.
9. 측정 함정: 캔버스 너비는 clientWidth 기준이라 dpr = canvas.width / clientWidth (innerWidth로 나누면 스크롤바만큼 y가 어긋나 띠가 0으로 나옴). Chrome 창 최소폭 500 → 390px은 iframe, iframe 높이가 창 뷰포트보다 크면 아래가 화면 밖이라 착시. scrollIntoView는 다른 스크롤 로직에 되돌려질 수 있어 scrollTo instant 두 번.

관련: [[floating-bar-merge-morph]], [[quote-floating-cta-motion]]
