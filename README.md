# 가스펄픽스 (GOSPELFIX)

**브랜딩·웹 제작 에이전시**

CI 로고, 목업, 배너, 광고소재부터 예약 챗봇이 달린 홈페이지·쇼핑몰까지. 사업에 필요한 요소들을 함께 만들어 드립니다.

🌐 **라이브 서비스**: https://xn--o39aj34ba393o94b.com

> 디자인 소재 마켓(**MODA**)은 별도 저장소 `gospelfix.moda`, 서브도메인 `moda.xn--o39aj34ba393o94b.com`으로 분리되었습니다.

---

## 어떤 서비스인가요?

제작 서비스 소개, 구축·유지보수 가격표, 포트폴리오, 견적 챗봇이 있는 에이전시 사이트입니다.

| 기능 | 설명 |
|------|------|
| 에이전시 홈(`/`) | 제작 범위·비교·약속·후기·FAQ와 구축·유지보수 가격표 |
| 견적 챗봇 | 필요한 항목을 골라 문의 접수 |
| 포트폴리오 | 작업물 스와이퍼 (cms.api 연동) |
| `/reelsfactory` | 개인 포트폴리오 페이지, 웹 작업·릴스 영상 편집 (noindex) |

---

## 프로젝트 구조

과거에는 `main/`(사용자 앱)과 `admin/`(관리자 앱)을 한 저장소에 묶은 **모노레포**
구조였다. 지금은 두 앱이 완전히 독립된 저장소로 분리된 **폴리레포(polyrepo)** 구조로,
이 저장소(`gospelfix`)는 사용자 앱(Next.js 14) 단일 프로젝트만 담당한다.

관리자 기능(상품/소식/포트폴리오 CRUD, 주문 승인, 회원 관리 등)은 별도 저장소
`gospelfix.cms.api`로 이전되어 독립 배포되며, 이 앱은 서버 사이드에서만 그 REST
API(`/api/v1/*`)를 호출한다 — 이 통신 방식을 **BFF(Backend For Frontend) 아키텍처**라고
부른다. 자세한 아키텍처는 [CLAUDE.md](./CLAUDE.md)를 참고.

---

## 통신 아키텍처

cms.api REST API 호출은 오직 `src/app/api/*/route.ts` Route Handler 안에서만
일어난다. Server Component와 브라우저(Client Component) 모두 이 Route Handler를
거쳐서만 데이터를 가져오고, Route Handler 안에서만 axios 기반 `cmsApiFetch()`로
cms.api를 호출한다.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 60, "rankSpacing": 90}, "themeVariables": {"fontSize": "24px"}}}%%
flowchart LR
    subgraph client["클라이언트"]
        SC["Server Component (SSR)\npage.tsx 등"]
        CC["Client Component (브라우저)\nQuoteChat 등"]
    end

    subgraph app["gospelfix — Next.js :3000"]
        SF["serverFetch()\nsrc/lib/serverFetch.ts"]
        RH["Route Handler\nsrc/app/api/*/route.ts"]
        CF["cmsApiFetch() — axios\nsrc/lib/cmsApi/client.ts"]
    end

    subgraph cms["gospelfix.cms.api — :3001"]
        API["REST API /api/v1/*"]
    end

    DB[("Supabase")]

    SC -->|"절대 URL + Cookie 헤더 전달"| SF
    SF --> RH
    CC -->|"fetch('/api/...')"| RH
    RH -->|"X-API-Key + Bearer accessToken"| CF
    CF --> API --> DB
```

- **Server Component → `serverFetch()`**: SSR 중에는 상대 경로 fetch가 불가능해
  `next/headers`의 `headers()`로 현재 요청의 host를 읽어 절대 URL을 만든다. 또한
  내부 fetch는 완전히 새 HTTP 요청이라 로그인 세션 쿠키(`gf_at` 등)가 자동으로
  전달되지 않으므로, 원본 요청의 `Cookie` 헤더를 직접 실어 보낸다.
- **Client Component → Route Handler**: 브라우저는 같은 오리진의 `/api/*`를
  `fetch`/axios로 직접 호출한다. httpOnly 쿠키가 브라우저에 의해 자동 전송되므로
  별도 토큰 처리가 필요 없다.
- **Route Handler → cms.api**: `CMS_API_KEY`(서버간 신뢰)와 필요 시
  `Authorization: Bearer <accessToken>`(사용자 식별)을 실어 cms.api를 호출하는
  코드는 이 레이어에만 존재한다 — `CMS_API_KEY`가 클라이언트 번들에 노출되지
  않도록 하기 위함.

---

## 기술 스택

- Next.js 14 (App Router)
- Tailwind CSS + shadcn/ui
- Recoil (상태 관리)
- Axios

인증/데이터는 Supabase를 직접 호출하지 않고 `gospelfix.cms.api`의 REST API를 통해서만 처리한다.

---

## 로컬 실행

### 사전 준비

- Node.js 24.x, yarn
- `gospelfix.cms.api` 서버가 로컬(기본 3001) 또는 원격에서 실행 중이어야 함

### 환경변수 설정

`.env.development` 또는 `.env.production` 파일 생성:

```env
CMS_API_BASE_URL=http://localhost:3001   # gospelfix.cms.api 서버 주소
CMS_API_KEY=...                          # gospelfix.cms.api의 INTERNAL_API_KEY와 동일한 값
```

나머지 변수(`NEXT_PUBLIC_*`)는 [`llms.txt`](./llms.txt)의 환경변수 목록을 참고한다.

### 실행

```bash
yarn
yarn dev     # http://localhost:3000
```

---

## 데이터베이스

DB 스키마는 `gospelfix.cms.api` 저장소가 관리한다. 이 저장소는 DB에 직접 접근하지 않는다.

---

## 라이선스

MIT
