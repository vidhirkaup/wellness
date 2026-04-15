# ADR-002: Route Handler only for OpenAI proxy; Server Actions for all other mutations

**Date:** 2026-04-12  
**Status:** Accepted

## Context

Next.js 15 offers two mutation mechanisms:
- **Server Actions** (`'use server'`) — co-located with the route segment, called directly from forms via `useActionState`, CSRF-protected by the framework.
- **Route Handlers** (`route.ts`) — HTTP endpoints, required for external consumers, used with `fetch` from Client Components.

The wellness app has one integration with an external service: OpenAI. All other mutations (mood check-in, tasks, journal entries) are user-initiated form submissions.

## Decision

`app/api/ai/insights/route.ts` is the **only** Route Handler in the app. It exists because:
1. The OpenAI API key must never leave the server — a Route Handler enforces this cleanly.
2. `AiInsightCard` is a Client Component that triggers the call on demand (not at page load), making a `fetch` POST the right mechanism.
3. The response is cached in the `ai_insights` table; the Route Handler handles cache-check + generation atomically.

All other mutations use Server Actions in co-located `actions.ts` files.

## Consequences

**Benefits:**
- Mutation surface stays minimal and auditable — one file to check for external API exposure.
- Server Actions benefit from Next.js CSRF protection automatically; no `Authorization` header plumbing needed for internal forms.
- OpenAI API key stays in server-only env (`OPENAI_API_KEY`, not `NEXT_PUBLIC_`).

**Trade-offs:**
- `AiInsightCard` must handle its own loading/error state via `useState` + `fetch`, rather than the simpler `useActionState` pattern used elsewhere.
- If additional external integrations are added, they follow the same Route Handler pattern — not a Server Action.
