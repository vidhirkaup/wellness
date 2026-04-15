# ADR-003: One mood entry + one journal entry per calendar day (upsert pattern)

**Date:** 2026-04-12  
**Status:** Accepted

## Context

The wellness app needs to:
1. Display a 7-day mood trend on the dashboard.
2. Feed the last 7 days of journal entries and completed tasks to OpenAI for weekly insights.
3. Let users revisit and edit today's check-in or journal entry.

Two schema options for mood and journal:
- **Append-only:** Multiple rows per day, show the latest.
- **One-row-per-day:** Unique constraint on `(user_id, entry_date)`, upsert on conflict.

## Decision

Both `mood_entries` and `journal_entries` enforce a `UNIQUE (user_id, entry_date)` constraint. The `upsertMoodEntry` and `upsertJournalEntry` Server Actions use `ON CONFLICT (user_id, entry_date) DO UPDATE SET ...`.

```sql
-- enforced in migration
alter table mood_entries add constraint mood_entries_user_date_unique
  unique (user_id, entry_date);

alter table journal_entries add constraint journal_entries_user_date_unique
  unique (user_id, entry_date);
```

`entry_date` is a `date` column (not `timestamptz`) representing the user's local calendar day — passed from the client as `YYYY-MM-DD`.

## Consequences

**Benefits:**
- 7-day trend query is trivially `WHERE entry_date >= today - 6` with at most 7 rows per user — no aggregation needed.
- AI context assembly: `getRange(week_start, week_end)` returns at most 7 journal rows — bounded, predictable token count.
- No "show latest of multiple entries today" logic anywhere in the UI.
- DB constraint enforces the invariant — the service layer cannot accidentally insert duplicates.

**Trade-offs:**
- Users cannot log multiple mood check-ins in one day. This is intentional for the MVP — it simplifies the UX (one daily prompt).
- `entry_date` is client-supplied, not server-derived — the server trusts the client's date string after Zod validation. If timezone handling becomes important post-MVP, the date should be derived server-side from a `timestamptz`.
