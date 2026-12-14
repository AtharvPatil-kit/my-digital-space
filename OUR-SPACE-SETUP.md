# Our Space setup

The /our-space experience is isolated from the existing dashboard and its Supabase project.

## Required Vercel environment variables

Set these for the `feat/our-space-letter` Preview deployment first:

- `OUR_SPACE_PASSWORD`: the four-digit entry code.
- `OUR_SPACE_OWNER_PASSWORD`: the separate owner dashboard code.
- `OUR_SPACE_SESSION_SECRET`: a random secret with at least 32 bytes of entropy.
- `OUR_SPACE_SUPABASE_URL`: URL of the dedicated `our-space` Supabase project.
- `OUR_SPACE_SUPABASE_SERVICE_ROLE_KEY`: server-only service-role key from Supabase Project Settings → API Keys. Never expose this key in client code or a `NEXT_PUBLIC_` variable.

Generate a session secret with: `openssl rand -hex 32`.

Do not overwrite the existing app's `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; this feature uses its own environment variable names.

## Database

Apply both migrations in `supabase/migrations` to the dedicated `our-space` project:

- `202612140001_our_space_responses.sql`
- `202612140002_our_space_visitor_analytics.sql`

Both tables have RLS enabled and no browser-accessible policies. The visitor tracking function and response storage are only accessible with the server-side service-role key.

## Routes

- `/our-space` — private letter and the one YES/NO question, gated by the entry code.
- `/our-space/owner` — owner-only dashboard, protected by a separate password.
- `/our-space/responses` — redirects to the owner dashboard.

The owner dashboard shows unique anonymous browser IDs and total opens, plus the submitted answer. It does not store names, emails, IP addresses, referrers or device details. Unique browsers are not necessarily unique people, and the counter measures page opens, not whether the letter was read.

Access sessions are signed, HttpOnly, SameSite=Strict cookies. The visitor ID is a random HttpOnly cookie scoped to `/our-space`.
