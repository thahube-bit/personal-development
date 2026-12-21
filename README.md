# Steady Days

A single-owner personal development and money management app. It includes a daily Qur’an-inspired dashboard reflection, goals, habits, a journal, MVR and USD accounts, transactions, budgets, savings, and exports.

## Run locally

Use Node.js 24 or later. Run `npm run dev`, visit http://127.0.0.1:8788 and sign in with `local-development-passphrase`. The local server binds to loopback and uses SQLite to exercise the same Pages Function used in production. Local data is saved in the ignored `.local.db` file. Run `npm run check` for JavaScript syntax checks.

## Deploy to the existing Cloudflare Worker

1. Open **Workers & Pages → personal-development → Settings → Builds**. Connect the GitHub repository `thahube-bit/personal-development`, select `main` as production, use the repository root, and leave the build command empty. Use `npx --yes wrangler@4 deploy` as the deploy command. This project has no frontend build step.
2. The Wrangler configuration enables the production workers.dev URL and declares the `DB` binding. Wrangler can provision D1 automatically. If the deployment requires an explicit database ID, create or select the D1 database in Cloudflare, copy its ID, and set `database_id` in the DB binding in `wrangler.jsonc`. Redeploy after the change.
3. In **Storage & databases → D1**, open the database bound as `DB` and run the SQL files in `migrations/` in order in its console. With an authenticated CLI, use `npx --yes wrangler@4 d1 migrations apply DB --remote` after the binding is configured.
4. In the Worker's **Settings → Variables and Secrets**, add the runtime secret `OWNER_PASSPHRASE`. Use an app-specific password-manager-generated value at least 24 characters long. Keep it out of Git and build variables. Sign in to the production worker with that value.
5. Open the production URL from the **Domains** tab. Verify a test transaction survives signing out and back in.

The runtime secret also protects the stored password hash. Changing it after Gmail sign-in is enabled affects password verification. Use Settings in the app to change your password.

Apply all SQL migrations in order before deploying. In Settings, use **Set up Gmail sign-in** while signed in with the initial owner passphrase. This uses a Gmail address as the username and a separate app password. After enrollment, the deployment passphrase alone can no longer sign in. The repository still contains the Pages Functions entry point for Pages deployments.

## Quote content

The dashboard rotates through 14 original motivational lines and reflections inspired by linked Qur’an passages. It uses the Maldives calendar date. The English lines are editorial text. Read the linked verse for the Qur’an text and translation. Expand the list in `public/quotes.js` to extend the rotation.

## First-release limits

One owner, MVR and USD with same-currency transfers, manual entry, and a 500 KB workspace write limit. Goals use percentage progress and a next action. Journal and financial records are stored in D1 as one revisioned document. Concurrent writes detect conflicts and ask the user to reload. Download an export before deleting records. Cloudflare’s own backup retention is managed separately.

## Habit reminders

Apply `migrations/0003_habit_reminders.sql` before deploying the reminder feature. The Worker runs every minute and checks scheduled habits in Maldives time. It generates the Web Push signing key on first setup and keeps it in D1.

On each device, open **Habits → Enable notifications**, allow browser notifications, and use **Send test**. Add or edit a habit, choose a local time and days, and turn on **Send a reminder**. The notification groups habits due in the same minute and opens Habits. Completed habits are skipped. Browser and operating system settings can delay or suppress delivery.


## App PIN and Excel reports

Apply `migrations/0004_workspace_pin.sql` before deploying the PIN feature. Enable a six-digit PIN from **Settings → Security**. Once enabled, the workspace asks for the PIN after reopening the app on any signed-in device. Use **Forgot PIN?** with the account password to turn it off if needed. The PIN does not extend the existing sign-in session.

With the PIN enabled, use **Settings → Security → Set up fingerprint** to register a passkey for this browser. The device chooses the verification method and may offer fingerprint, face recognition, or its screen lock. The PIN stays available. Changing the app PIN or account password requires setting up the passkey again. Passkey setup provisions its own D1 tables on first use.

Download the complete money workbook from **Settings → Reports & backups** or export the filtered transaction view from **Money → Transactions**.

### Maldives sea tides

The Sea Tides page polls the public IOC Sea Level Station Monitoring Facility feed for radar observations at Malé / Hulhulé, Hanimaadhoo, and Gan. Measurements are provisional and use each gauge’s own reference level.

For in-app predictions, obtain an approved [MSRO GeoHub API key](https://geohub.msro.mv/api) and store it as the Cloudflare Worker secret `MSRO_TIDES_API_KEY`. Set the optional Worker variable `MSRO_TIDE_ISLAND` to an exact island identifier from GeoHub to replace the default `.Hulhumaale`. In local development, pass the same names as environment variables. The page attributes forecasts to MSRO and links to the official Maldives Meteorological Service chart.

## Forgot password

The sign-in screen has **Forgot password?** once Gmail sign-in is set up. It emails a reset link to the owner's Gmail through [Resend](https://resend.com). The link works for 30 minutes and only once. Using it signs out every device; your records are not changed.

1. Create a free Resend account **with the same Gmail address** you use to sign in to Steady Days. Resend's test sender (`onboarding@resend.dev`) can only deliver to the email address of the Resend account.
2. In Resend, create an API key with sending access.
3. In the Worker's **Settings → Variables and Secrets**, add the secret `RESEND_API_KEY` with that key.
4. Optional: after verifying your own domain in Resend, add the variable `RESET_EMAIL_FROM`, for example `Steady Days <noreply@yourdomain.com>`.

The reset table is created automatically on first use.

## EPUB Dhivehi translation

In **English Practice → Reading**, open an EPUB and select **Dhivehi**. Each English paragraph is followed by its Google Translate Dhivehi translation. The mode works in normal and full-screen reading; select **English only** to turn it off. Only pages you view while enabled are sent for translation, and recent translated pages are cached on your device.

Automatic translations use the official Google Cloud Translation Basic API. Enable the Cloud Translation API in your own Google Cloud project, configure billing and quotas, create an API key restricted to the Cloud Translation API, then add it as a **runtime secret** named `GOOGLE_TRANSLATE_API_KEY` in Cloudflare Worker Settings → Variables and Secrets. Never commit the key. In local development use the same environment variable. The authenticated endpoint limits usage to 50,000 requested source characters per Maldives calendar day, including failed upstream attempts. Google Cloud charges may apply independently of this limit. When automatic translation is unavailable, the reader offers per-paragraph links to Google Translate.
