---
name: project-backend-api-starts-from-cms-api-2026-11-23
description: 새 기능·새 프로젝트(gospelfix.pay 등)에서 백엔드·API가 필요하면 gospelfix.cms.api에서 시작하고 API도 거기서 제공한다는 사용자 방침
metadata:
  type: project
---

백엔드는 `gospelfix.cms.api` 폴더(저장소)에서부터 시작하고, API도 여기서부터 제공한다(사용자 확정, 2026-11-23). 새로 만드는 `gospelfix.pay`(정적 입금 안내 중간 페이지)를 비롯해 어떤 새 프로젝트든 서버 로직·DB·API가 필요해지면 별도 백엔드를 새로 세우지 않고 cms.api에 추가한다.

**Why:** `gospelfix.pay` 계획 중 "백엔드·API가 필요한가?"를 논의하면서 정한 방침이다. DB(Supabase)와 관리자 기능이 이미 cms.api에 있어서 백엔드를 한 곳에 모으려는 것이다. gospelfix 앱도 이미 cms.api를 BFF(`/api/*` Route Handler → `cmsApiFetch`)로만 호출한다.

**How to apply:**
- 새 기능에 서버·DB·API가 필요하면 먼저 cms.api에 엔드포인트(`/api/v1/*`)를 두는 방향으로 설계한다. 사용자 앱·`gospelfix.pay`·`gospelfix.shopping`은 직접 DB나 Supabase를 호출하지 않는다.
- 브라우저는 cms.api를 직접 부르지 않고, 각 앱의 BFF(Route Handler)를 거친다. `CMS_API_KEY`를 클라이언트 번들·정적 사이트에 넣지 않는다.
- 이 저장소(gospelfix)에서는 cms.api의 DB 스키마·공유 테이블 변경 불가 → DB 변경은 cms.api 저장소에서만 한다 ([[feedback_cms_api_shared_table_rename_forbidden]]).
- `gospelfix.pay` MVP는 백엔드 없는 정적 페이지(계좌정보는 URL fragment로만 전달)다. 링크 위조 방지 서명(ECDSA)을 도입할 때도 서명 Route Handler는 gospelfix 앱에 두고, 새로 서버가 필요하면 cms.api에서 시작한다.
