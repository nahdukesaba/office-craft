# AI Memory

Office Craft values:

Consistency

Predictability

Reusability

Scalability

Maintainability

Incremental evolution

The project intentionally avoids

rapid rewrites

experimental UI

large refactors

architecture churn

The preferred workflow is

inspect

↓

understand

↓

extend

↓

test

↓

commit

not

generate

↓

replace

↓

regret

Every feature should look like it was built by the same team.

Even if years apart.

The documentation is the project's permanent memory.

Not any individual AI conversation.

## Resources API Contract

As of 2026-07-11, the Resources API provides a shared `capacity` field and
optional `color`, `licensePlate`, and `fuelType` fields. It does not provide
legacy `equipment` or `engineCc` fields. Keep the frontend DTO, form payload,
and resource detail UI aligned with this response shape.

## Calendar Callback Rule

`CalendarView` calls `onMonthChange` from an effect. Its parent must provide a
stable callback and must not replace the current month state with an equivalent
value, otherwise React enters a maximum-update-depth render loop.

Calendar dates follow `Asia/Jakarta` and weeks run Monday through Sunday. Parse
date-only booking values with `parseCalendarDate`, compare them with
`calendarDateKey`, and derive the current date with `jakartaCalendarToday` so
the browser's host timezone cannot move the active day. Public month queries
retain their previous data while the next key loads; otherwise the calendar is
unmounted and its navigation cursor resets to the current month.

## Storage Upload Rule

As of 2026-10-22, resource photos and booking proofs upload through
`office-craft-api`; the browser does not call Supabase Storage directly. The
backend owns Storage authorization, object paths, persistence, and signed proof
URLs.

## Public Configuration Rule

As of 2026-10-29, `VITE_API_BASE_URL` is the only required integration setting.
`VITE_PROOF_CAMERA_ONLY` remains optional. Browser Supabase variables and the
unused Supabase client have been removed. Never place private credentials in
any `VITE_*` value.

## Password Management Rule

As of 2026-07-16, password changes and administrator resets are represented by
`authApi` methods and always use the shared cookie-aware HTTP client. The
current API payloads are `{ oldPassword, newPassword }`
for `PUT /auth/password` and `{ userId }` for `PUT /auth/reset`; keep these
contracts aligned with the backend when the endpoints are deployed.

## Central Authentication Integration Rule

As of 2026-10-25, SILAPET uses `office-craft-api` as its only authentication
entry point. Login, SSO exchange, and refresh expose only the business user;
Central access tokens, refresh tokens, and trusted Browser SSO `sid` stay in an
encrypted HttpOnly SILAPET cookie. Do not persist auth state in localStorage or
attach browser bearer headers. Protected and admin routes bootstrap through
cookie-authenticated `GET /auth/me`; temporary service failures expose retry,
while invalid or revoked sessions clear in-memory presentation state.
For a browser without a `silapet-session` cookie, `/auth/me` returns `204 No
Content` and bootstrap resolves as signed out without an expected `401`. A
present cookie still goes through full backend validation.

Existing Akun Balai users use the normal login form. Central SSO automatically
creates or reopens a pending SILAPET `user` membership after valid credentials,
then revokes the temporary session and returns no token. The frontend maps the
pending response to `/auth/pending`; no public request-access UI is exposed.

Public registration follows the Central SSO contract: full name, email, and an
8–128 character password are required, while phone is optional. Successful
registration returns no session, clears the form state, and routes directly to
`/auth/pending`. The `/me` bootstrap sends no browser credential body.

Resource photos and booking proofs are uploaded through backend endpoints.
There is no browser Supabase client or direct Storage path.

## Browser SSO Rule

As of 2026-10-22, browser SSO is an optional login path in addition to direct
login. The frontend starts it through `GET /auth/sso/start` and handles only
`code`, `state`, or a safe membership status at `/auth/sso/callback`. Never add
Supabase tokens to callback URLs or share auth state across applications via
localStorage. The callback exchanges through `office-craft-api`, which creates
the HttpOnly application session, and reuses the existing pending/rejected
routes.

The only user-facing logout action is **Keluar**. DIRECT logout clears only
its app session immediately. SSO logout initiation preserves the app cookie,
upstream credentials, and in-memory auth/query state until Central's decision.
The backend derives the source from the authenticated application session and
returns `centralLogoutRequired`. Both Central outcomes return to the registered
frontend `/login`: existing `/auth/me` bootstrap restores the role route after
Cancel, or rejects the revoked SID after Confirm. Other SSO apps invalidate on
their next introspection; DIRECT sessions remain independent.

Do not infer the source from URL, referrer, or browser storage, add separate
application/SSO logout buttons, or replace Central's CSRF-protected navigation
with cross-origin XHR. Local app URLs use `silapet.test` for host-only cookie
isolation. The portal launch URL is the API's `/api/auth/sso/start` endpoint,
not the public calendar root.

## Development Hydration Diagnostics

TanStack Devtools injects `data-tsd-source` attributes in development. Its SSR
and client transforms can assign different line offsets to the document shell
in `src/routes/__root.tsx`, which creates a debug-only hydration warning even
when application markup matches. `vite.config.ts` removes that attribute only
from the root shell during `vite serve`; source inspection remains enabled for
normal components. Do not use `suppressHydrationWarning` to hide unrelated
application mismatches.

## Manage User Status Rule

As of 2026-11-02, Manage Users exposes only transitions accepted by the API:
pending memberships can be approved or rejected, approved memberships can be
rejected to revoke SILAPET access, and rejected memberships can be approved
again. Disabled memberships remain outside this moderation screen. Keep the
frontend actions and backend transition guard aligned, and disable moderation
controls while a request is running to avoid duplicate submissions.


## SSO navigation contract

The Central widget launches the five managed apps through `/portal/launch?app=<code>`. Database `launch_url` remains a homepage. Central environment configuration owns managed callback allowlists and launch origins; Admin metadata edits preserve these runtime values and existing introspection secrets. SIJABU starts PKCE at `/?sso=1`; the other four apps use `/api/auth/sso/start`. Completed logout returns to the frontend origin root `/`.

Deploy Central before the app updates. Set app post-logout URIs and Central allowlists to the frontend root. Keep local and production launch origins separate. No SQL migration is required. Verify direct login, SSO, app switching, and logout across tabs after deployment.
