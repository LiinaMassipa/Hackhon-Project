# Implementation notes — December 2026

This update implements the requested Showcase Gallery follow-up items in the existing React/Vite + Express + MySQL project.

## Changes included

1. Registration now uses a single Display Name field and requires password + confirm password.
2. Registration, login and account password fields have visibility controls.
3. People search and project team-member search show email labels when the member has enabled email visibility. Private email addresses are not exposed by the search API.
4. Profile editing no longer asks for a full name; the display name is synchronized to the legacy `users.name` column for compatibility with existing code/data.
5. Google OAuth callback handling now uses the configured API/backend URLs consistently, checks token-exchange errors, requests account selection, and treats the provider-verified email as verified in the local account. Existing Google integration still requires valid Google OAuth credentials and the exact callback URL configured in Google Cloud.
6. New email/password registrations require a single-use email verification link. Password changes require a separate single-use confirmation link sent to the account email.
7. The My Projects query uses `SELECT DISTINCT` to avoid duplicates caused by joining project membership. User search project counts include owned and shared projects.
8. Project details show clickable profile links for the owner and all added team developers.
9. Homepage metrics now come from database-wide aggregate queries. Featured projects are ordered by average star rating, then number of ratings, then newest project. The Ratings metric counts submitted star ratings.

## Required configuration

Copy `.env.example` to `.env` and configure the database and a real SMTP sender before deploying. At minimum, set:

- `JWT_SECRET` to a long, unique random value.
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_PORT`.
- `FRONTEND_URL` to the deployed frontend origin.
- `BACKEND_URL` to the externally reachable backend origin.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `MAIL_FROM` so signup and password-change links can be delivered.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google sign-in.

The Google OAuth client's authorized redirect URI must exactly match:

`https://YOUR_BACKEND_HOST/api/auth/google/callback`

For local development, use `http://localhost:5000/api/auth/google/callback` and set `BACKEND_URL=http://localhost:5000`.

When SMTP is not configured in local development, verification links are printed in the backend terminal. Production intentionally refuses to silently pretend an email was sent when SMTP is missing.

## Database changes

The backend startup schema check adds `users.email_verified` and creates `account_verification_tokens` automatically. The matching SQL migration is also provided at `database/migrations/20261229_email_verification.sql` for controlled deployments. Apply it once if you manage migrations manually; do not run it concurrently with application startup schema changes.

Existing accounts default to verified (`email_verified = 1`). New email/password registrations are inserted unverified (`0`). Google accounts are marked verified only after Google returns a verified email.

## Run and verify locally

From the repository root:

```bash
npm install
npm run dev
```

Then test:

- Register with matching and mismatching passwords; verify the email link before login.
- Log in and use the eye icon to show/hide the password.
- Search People and add team members; confirm email pills appear only for profiles that expose their email.
- Edit a profile; confirm there is no Full Name field and avatar upload still works.
- Complete Google OAuth with correctly configured credentials and callback URL.
- Change a password; confirm the old password remains active until the email confirmation link is opened.
- Check My Projects for a user who owns and is also listed as a project member; each project should appear once.
- Open a project detail page and click each developer username.
- Compare homepage metrics with database totals and confirm featured ordering.

## Validation performed here

Backend JavaScript files passed `node --check`, and frontend JSX files passed TypeScript JSX transpilation/syntax checks. A full Vite production build and live database/OAuth/email integration test could not be run in this environment because dependency installation did not complete and no project database or OAuth/SMTP credentials were available. Those integration checks should be completed in the configured local environment before deployment.
