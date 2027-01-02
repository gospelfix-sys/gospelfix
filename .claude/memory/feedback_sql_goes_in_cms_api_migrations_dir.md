---
name: feedback_sql_goes_in_cms_api_migrations_dir
description: cms.api 작업에서 SQL은 항상 gospelfix.cms.api/supabase/migrations/NNN_*.sql 파일로 남긴다 — .claude/plans 등 gitignore 경로에 두지 않는다 (2026-11-27)
metadata:
  type: feedback
---

cms.api에 필요한 SQL(컬럼 추가, `content_api_configs.select_columns` UPDATE 등)은 `gospelfix.cms.api/supabase/migrations/`에 다음 번호 파일로 만든다. 2026-11-27 info_chips 작업에서 SQL을 `.claude/plans/`(gitignore)에 뒀다가 사용자가 "왜 여기에 넣는거야? 앞으로 sql은 supabase/migrations 여기에 추가해줘"라고 교정했다.

**Why:** gitignore 경로의 SQL은 이력이 남지 않는다. 코드 리뷰에서도 Minor로 지적됐다. 이 세션엔 Supabase MCP가 없어 SQL을 직접 실행할 수 없는 경우가 많으므로, 파일이 곧 사용자가 대시보드에서 실행할 산출물이다.

**How to apply:** `ls supabase/migrations/`로 최대 번호(2026-11-27 기준 008) 확인 → 005/008 패턴(헤더·멱등 UPDATE `resource_slug in ('products','my-products')`·begin/commit·ROLLBACK 주석)으로 작성 → 코드 배포보다 먼저 실행하도록 배포 순서(SQL → cms.api → gospelfix)를 안내. cms.api의 `supabase-db-architect` 에이전트 정의·메모리에도 같은 규칙을 반영해 뒀다(그쪽 `agent-memory`는 gitignore). 관련: [[feedback_cms_api_shared_table_rename_forbidden]].
