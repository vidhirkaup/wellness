# ADR-001: ULIDs assigned in service layer, not database-generated

**Date:** 2026-04-12  
**Status:** Accepted

## Context

Every row in the wellness app needs a stable, unique identifier. The options are:
- Auto-increment integer (DB-generated)
- UUID v4 (DB-generated with `gen_random_uuid()` or application-generated)
- ULID (application-generated, time-ordered)

Supabase uses `uuid` as the default PK type and encourages `gen_random_uuid()`. Our `lib/supabase/` service layer constructs rows before inserting them.

## Decision

All primary keys are **26-character ULIDs** assigned in the service layer before the `INSERT`, never by the database. The `id` column is `text primary key` in PostgreSQL. The library is `ulidx` (ESM-compatible, actively maintained).

```ts
// lib/ulid.ts
import { ulid } from 'ulidx';
export { ulid };
```

```ts
// lib/services/mood.service.ts
const entry = { id: ulid(), user_id, emoji, score, note, entry_date };
await supabase.from('mood_entries').insert(entry);
```

## Consequences

**Benefits:**
- The ID is known before the DB round-trip — enables optimistic UI and predictable `revalidatePath` calls.
- ULIDs are time-ordered, so default `ORDER BY id` is chronological with no extra index needed.
- Consistent with the lab-claude `04-identifiers` rule across all stacks.

**Trade-offs:**
- Application must generate the ID; cannot rely on DB `DEFAULT gen_random_uuid()`.
- Supabase RLS policies must use `user_id` (uuid FK to `auth.users`) not `id` for ownership checks — which is correct regardless.
