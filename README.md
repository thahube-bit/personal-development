# Steady Days

A single-owner personal development and money management app. It includes a daily Qur’an-inspired dashboard reflection, goals, habits, a journal, MVR accounts, transactions, budgets, savings, and exports.

## Run locally

Use Node.js 24 or later. Run `npm run dev`, visit http://127.0.0.1:8788 and sign in with `local-development-passphrase`. The local server binds to loopback and uses SQLite to exercise the same Pages Function used in production. Local data is saved in the ignored `.local.db` file. Run `npm run check` for JavaScript syntax checks.

## Cloudflare Pages deployment

1. In Cloudflare, create a D1 database named `personal-development`. Open its D1 console and execute the statements in `migrations/0001_workspace.sql`. Alternatively, authenticate Wrangler and run `npx wrangler d1 execute personal-development --remote --file=migrations/0001_workspace.sql`.
2. In Workers & Pages, create a **Pages** project using Git integration. Select `thahube-bit/personal-development` and production branch `main`. Choose preset **None**, leave the build command empty and set the output directory to `public`. Use the repository root. Pages deploys the `functions/` directory alongside the static output.
3. In the project’s production settings, bind the D1 database as `DB` and add a secret named `OWNER_PASSPHRASE`. Generate a unique passphrase at least 24 characters long with a password manager. Keep it out of commits. Leave preview builds without the production bindings or use a separate preview database and secret.
4. Redeploy and sign in with the configured secret. Verify that a test transaction survives signing out and signing back in. The app keeps data private via an HttpOnly session cookie. Rotate the secret in Cloudflare if access needs to be reset. Rotating it invalidates all existing sessions.

## Quote content

The dashboard rotates through 14 original motivational lines and reflections inspired by linked Qur’an passages. It uses the Maldives calendar date. The English lines are editorial text. Read the linked verse for the Qur’an text and translation. Expand the list in `public/quotes.js` to extend the rotation.

## First-release limits

One owner, MVR, manual entry, and a 500 KB workspace write limit. Goals use percentage progress and a next action. Journal and financial records are stored in D1 as one revisioned document. Concurrent writes detect conflicts and ask the user to reload. Download an export before deleting records. Cloudflare’s own backup retention is managed separately.
