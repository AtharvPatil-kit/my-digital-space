# Our Space setup

The /our-space experience is isolated from the existing dashboard.

## Required Vercel environment variables

Set these on the Vercel project for both Preview and Production:

- OUR_SPACE_PASSWORD: the agreed four-digit code.
- OUR_SPACE_SESSION_SECRET: a random secret with at least 32 bytes of entropy.
- OUR_SPACE_OWNER_EMAIL: the email address of the My Digital Space account allowed to view responses.
- SUPABASE_SERVICE_ROLE_KEY: the server-only Supabase service-role key.

The existing NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must also be valid. Do not prefix server secrets with NEXT_PUBLIC_.

Generate a session secret with: openssl rand -hex 32

## Database

Run supabase/migrations/202612140001_our_space_responses.sql in the Supabase SQL editor for the same project configured in Vercel.

The table allows one immutable response only. It has RLS enabled and no browser-accessible policies. Only server-side code with the service-role key can insert or read the response.

## Routes

- /our-space — password-protected letter and one YES/NO question.
- /our-space/responses — owner-only response view; requires the owner to be signed in to My Digital Space and match OUR_SPACE_OWNER_EMAIL.

The password is verified on the server and is not shipped to client JavaScript. The access cookie is HttpOnly, SameSite=Strict, signed, and expires after 30 days.

The in-memory login throttle is best-effort on serverless infrastructure. A four-digitֻǱ˞