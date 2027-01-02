---
name: project-service-boundary-gospelfix-vs-shopping-2026-11-23
description: 2026-11-23 서비스 경계 확정 — gospelfix=디지털 상품+의뢰형(크몽형) 납품 중개, gospelfix.shopping=실물 상품 사고팔기. 정체성 확장 방향과 후속 주의
metadata:
  type: project
---

사용자 확정(2026-11-23): **gospelfix(가스펄픽스.com)는 디지털 상품 + "의뢰받을 상품을 등록해 완성품을 납품하는" 크몽형 중개**, **gospelfix.shopping(shop.가스펄픽스.com)은 실물 상품을 사고파는 서비스**. 구분 기준은 판매 대상이 아니라 **납품 방식(디지털 납품 vs 배송)**. 상세는 shopping 저장소 `docs/shop-design.md` "서비스 경계" 절. [[project-shop-service-separate-repo-2026-11-23]]

**Why:** 사용자가 처음 shop에 크몽형·디지털 상품을 함께 넣을지 고민했고, 카탈로그 중복과 앱 결제 규정(디지털은 인앱 결제 대상 가능성) 문제를 검토한 끝에 납품 방식으로 분리했다. 이 구분이면 실물 shop만 Capacitor 앱화가 현실적이고 gospelfix 본 사이트는 PWA 우선이라는 이전 판단이 유지된다.

**How to apply:**
- 기존 정체성 기준점은 [[project-resources-route-merge-and-identity-2026-10-28]]("브랜딩 디자인 소재 마켓", 소재 판매). 이번 결정으로 **의뢰형 납품 중개가 추가될 예정**이지만 아직 카탈로그·카피에는 반영 전이다. 실제로 의뢰형 상품이 동작하기 전에는 홈 카피·메타에 "의뢰·맞춤 제작 중개"를 암시하는 문구를 넣지 않는다(과장 광고 방지, [[feedback-honest-copywriting-no-exaggeration]]).
- 현재 구매 흐름은 2026-07-30 이후 "운영사가 제작/상담을 진행"하는 모델이다. 의뢰형 중개는 **판매자가 제작·납품**하는 구조라 납품·검수·구매확정·분쟁 상태 흐름이 새로 필요하다. 기존 `work_period_days`, `is_inquiry_only`, `production_solution` 필드는 재사용 후보.
- 8월 비즈니스 모델 기록의 경쟁 포지셔닝("크몽 = 용역 중계, 파일 판매 아님")은 이제 낡았다. 크몽형을 직접 포함하므로 차별점은 브랜딩 특화·디지털 납품 쪽으로 다시 잡아야 한다.
- 약관은 현재 직접 판매 전제이고 통신판매중개자 고지가 없는 미결 상태. 의뢰형(용역)이 더해지면 청약철회·환불·분쟁 규정이 달라지므로 구현 전에 license-counsel 호출 + 사용자에게 먼저 고지.
- 정산·판매자 구조는 두 서비스가 같은 기준을 쓰도록 cms.api에서 한 번만 설계한다(중복 구현 금지).
- 미결: shopping의 거래 방식(입점 B2C vs 개인 간 C2C), 상품 범위(범용 vs 분야 특화). gospelfix 의뢰형 착수 시점은 미정.
