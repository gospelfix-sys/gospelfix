---
name: project-shop-service-separate-repo-2026-11-23
description: shop.가스펄픽스.com(실물 상품 중개 마켓)을 별도 저장소 gospelfix.shopping으로 시작 — 설계 초안·미정 항목·앱화(Capacitor) 판단 근거·남은 후속 작업
metadata:
  type: project
---

실물 상품을 파는 중개(마켓플레이스) 서비스를 `shop.가스펄픽스.com` 서브도메인으로 만들기로 했다(사용자, 2026-11-23). 기존 gospelfix(디지털 소재 마켓)와 **별도 저장소 `gospelfix.root/gospelfix.shopping`**(GitHub `gospelfix-sys/gospelfix.shopping`, 비공개, 폴더명은 처음 `gospelfix.shop`이었다가 사용자가 변경), 백엔드는 cms.api 공유 방향. 설계 초안은 그 저장소의 `docs/shop-design.md`, 규칙 초안은 `CLAUDE.md`에 있다(폴더 구조만 있고 Next.js 스캐폴딩은 전. 초기 커밋 e015de3은 2026-11-23 비공개 전환 후 푸시 완료). 이 메모리는 그 문서에 없는 **판단 근거와 미결·미완료**만 적는다.

**Why:** 디지털 상품 앱은 Apple 인앱 결제(가이드라인 3.1.1)와 최소 기능(4.2) 때문에 Capacitor 앱 출시 부담이 큰데, 실물 상품은 3.1.1 대상이 아닌 것으로 알려져 있어 앱화가 현실적이다. 그래서 "PWA 먼저"였던 판단이 shop에서는 "웹 먼저 + 나중에 Capacitor"로 바뀌었다. 가스펄픽스.com 자체는 디지털 소재라 지금은 PWA가 낫다(결제 정책 대응 선행 필요).

**How to apply:**
- 미정(사용자 확정 전, 권장안만 있음): 백엔드 위치(cms.api `/api/v1/shop/*` 모듈 권장), 입점 vs 자체 판매, PG(판매자별 정산 지원 여부), 판매자 센터 위치, 영문 보조 도메인, 앱화 경로(A: SSR 웹+Capacitor 원격 URL 권장 / B: 정적 export+토큰). 확정된 것처럼 말하지 않는다.
- 함정: Next.js 정적 export는 동적 라우트·middleware·Route Handler와 충돌, 정적 번들 앱은 다른 출처라 `sameSite=lax` httpOnly 쿠키가 안 간다(원격 URL 로딩이면 쿠키 그대로). 한글 도메인은 쿠키 Domain·딥링크·OAuth 리다이렉트를 punycode 기준으로 설정해야 하고, 상위 도메인 쿠키 공유는 한쪽이 뚫리면 양쪽 영향.
- shop은 shop 전용 `CMS_API_KEY`를 별도 발급(gospelfix 키 재사용 금지), 저장소는 비공개 권장(gospelfix는 공개 저장소).
- 미완료: `.env.example`은 `.env*` 읽기 차단 권한 규칙 때문에 못 만들었다(사용자가 직접 생성, 내용은 CMS_API_BASE_URL·CMS_API_KEY·NEXT_PUBLIC_SITE_URL·AUTH_COOKIE_DOMAIN). 기존 저장소에서 규칙·에이전트·`components/ui`·`lib/cmsApi` 복사(CLAUDE.md의 `[TODO]`)도 남음.
- 기존 가스펄픽스는 이미 판매자 입점형이라 shop은 배송·재고·환불 책임 차이에 집중. license-counsel의 판매자 모델 메모리(agent-memory)는 내부 사업 정보라 shop 저장소로 복사하지 않았다.
- 법·운영 선행(통신판매중개업 신고, 판매자 약관, 환불·청약철회, 에스크로)은 코드 전에 확인. 약관 문구는 license-counsel 에이전트 영역.
- 다음 제안한 단계: 열린 질문 중 백엔드 위치와 판매 모델부터 확정 → 스캐폴딩.
