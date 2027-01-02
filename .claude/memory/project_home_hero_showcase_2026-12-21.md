---
name: home-hero-showcase-2026-12-21
description: 홈 히어로를 작업물 목업 18장 열별 자동 스크롤 쇼케이스로 교체(9f025bb), 알약 backdrop-blur(cd3e4c1), 사용자가 고른 방식과 미확인·후속 항목
metadata:
  type: project
---

홈(`/`) 히어로 배경은 `public/hero/showcase-01~18.webp`(사용자가 준 4:5 목업)를 3열(모바일 2열)로 깔고 열마다 자동 스크롤한다: 왼쪽 위 / 가운데 아래 / 오른쪽 위. 히어로 높이는 `h-svh`(agmc.kr 참고 요청이었으나 값을 못 읽어 100svh로 대체). 텍스트는 `HeroIntroLayer`가 `bg-black/55` 오버레이와 함께 스크롤로 페이드시킨다. 커밋 9f025bb(쇼케이스), cd3e4c1(알약 blur).

**Why:** 사용자가 처음엔 "스크롤로 전체를 보게 고정 높이"를 말했다가 "자동 스크롤"(열별 방향 교차)을 직접 골랐다. 이미지 속 글자(예: "카카오 플러스 친구 10%")는 webp에 박혀 있어 코드로 못 바꾸고, 그래서 투명한 알약(롤링 단어·"솔루션 보기" 버튼)에만 `backdrop-blur-md`를 걸었다. 배지는 흰 배경이라 제외.

**How to apply:**
- 쇼케이스 이미지 교체·추가 시 `HeroShowcase.tsx`의 `SHOWCASE_COUNT`와 열별 `order`(6장씩) 함께 수정. 세트 이음매는 `pb`만 쓰고 열 `gap`을 쓰지 않아야 -50%에서 안 튄다.
- 모션 변경은 `motion-designer`, 구조·스타일은 `component-writer`(프로젝트 규칙).
- 미확인(눈으로 못 봄): 모바일 실기기 이음매·속도, 넓은 화면(1920 약 119px/s) 속도 체감, 스크롤 페이드가 시작되면 알약 backdrop-blur가 꺼질 수 있다는 리뷰어 추정(부모 opacity<1이 backdrop root가 됨). 거슬리면 알약에 옅은 반투명 배경 추가 검토(사용자 확인 필요).
- 미요청 후속: 화면 폭별 속도 조정, 데스크톱 4열, 리뷰어 Minor 3건(HeroShowcaseColumn 두 번째 useEffect 순서 주석, HeroIntroLayer 세션 중 reduced-motion 전환, `#111`·`black/55` 토큰화), FAQ의 "2년 계약 10% 할인" 문장 동기화.
- 이미지 교체는 같은 파일명으로 덮어쓰면 코드 수정이 필요 없다. 변환 순서는 Frame 161,162,166,167,168,169~174,186,213,214,216~219 → showcase-01~18(`cwebp -q 80`). 2026-12-21 쇼핑몰 목업 재전달로 01~03만 바뀌었고(6dbaa71) 04·05·12는 동일 이미지였다. 원본은 로컬 Downloads의 `Frame NNN.png`(1080×1350, 일부 1345).
- 미확인: 쇼핑몰 목업은 실제 "Dear Tint Santa" 브랜드 화면이고 03 왼쪽 아래에 라이브 위젯 속 인물 썸네일이 있다(얼굴은 대부분 가려짐). 리뷰어가 사용 허락 여부 확인을 권했으나 사용자 답변은 아직 없다 — 허락이 불확실하면 `license-counsel`로 넘기고 썸네일은 크롭·블러 검토.
- 관련: [[project-layer-hero-rolling-headline-2026-10-30]]
