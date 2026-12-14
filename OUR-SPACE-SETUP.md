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

Do not overwrite the existing app's Supabase environment variables; this feature uses its own environment variable names.

## Database

Apply these migrations to the dedicated `our-space` project:

- `202612140001_our_space_responses.sql` (legacy single-response table; retained for existing data)
- `202612140002_our_space_visitor_analytics.sql`
- `202612140003_our_space_submissions.sql` (required for the new unlimited submissions and feelings form)

The new submissions table stores every YES/NO answer and every feelings message as a separate record. It accepts repeat submissions and allows a feelings-only message. RLS is enabled with no browser-accessible policies; only server-side code using the service-role key can read or write it.

## Routes

- `/our-space` — private letter, YES/NO response, and feelings text box. The entry password is requested every time the page is opened or refreshed.
- `/our-space/owner` — owner-only dashboard, protected by a separate password.
- `/our-space/responses` — redirects to the owner dashboard.

The owner dashboard shows anonymous browser IDs, total opens, and the latest 100 submissions. It does not store names, emails, IP addresses, referrers or device details. Unique browsers are not necessarily unique people, and the counter measures page opens, not whether the letter was read.

Access sessions are signed, HttpOnly cookies. The visitor ID is a random HttpOnly cookie scoped to `/our-space`.
