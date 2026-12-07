# Steady Days store release

The intended audience is people who can create and use their own Steady Days accounts. The existing Cloudflare deployment is a single private workspace. The public release needs its own HTTPS origin, Cloudflare D1 database, and account service. The private Worker and its database are outside the public release.

## Public app

- Add signup, sign-in, verification and recovery through a managed identity provider. Use its verified account identifier on every workspace operation. Scope transactions, habits, goals, journal entries, subscriptions, PIN settings, and exports to that identifier.
- Create a separate D1 database and Worker for the public app. Test two accounts against all read, write, export, reminder and delete paths. Include account deletion in the app plus a public web path for Google Play users to request deletion.
- Create a review account and test accounts with sample records. Keep store listings, screenshots, review notes and testing separate from the private workspace.
- Publish the privacy policy and support page on the public domain. Complete the store privacy declarations after the final sign-in, database and notification services are in place.

## Google Play

The Android project generator uses Bubblewrap and reads the current Steady Days branding from the repository. It targets a separate public HTTPS origin so Android can serve the same account and data as the public website.

1. Enroll in [Google Play Console](https://play.google.com/console/signup). Google lists a one-time US$25 registration fee. A new personal account generally needs 12 closed-test participants who stay opted in for 14 continuous days before applying for production access.
2. Set the public origin and choose a stable Android application ID. The example below uses the proposed ID `dev.thahube.steadydays`. Confirm it in Play Console before committing to the first release.
3. Generate the project with Node.js 22 or later. The pinned Bubblewrap template targets Android 16 / API 36. The generated Gradle project can be opened in Android Studio.

   ```sh
   cd mobile/android
   npm install
   npm run generate -- https://your-public-app.example dev.thahube.steadydays 1 1.0.0
   ```

4. Build and sign an Android App Bundle using Android Studio or Bubblewrap. Manage the upload key outside Git. For Bubblewrap, run this from the generated `project` directory after configuring the SDK and upload-key alias.

   ```sh
   npx --yes --package=@bubblewrap/cli@1.28.1 bubblewrap build
   ```

5. Generate Digital Asset Links using the **Play App Signing** certificate fingerprint. Review the output and deploy it at `/.well-known/assetlinks.json` on the public origin. After installing from a Play test track, check that the app opens without the browser toolbar and that login, reports, photo attachments and habit notifications work.

   ```sh
   cd mobile/android
   npm run --silent asset-links -- dev.thahube.steadydays "$PLAY_APP_SIGNING_SHA256" > assetlinks.json
   ```

References are the [Google PWA packaging guide](https://developers.google.com/chromeos/app-development/publish/pwa-in-play), [target API policy](https://support.google.com/googleplay/android-developer/answer/11926878), and [closed testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465).

## Apple App Store

Enroll in the [Apple Developer Program](https://developer.apple.com/programs/enroll/). Apple lists US$99 per membership year or local pricing. App Store Connect requires an iOS build signed for the publisher's account, using Xcode 26 or later and the iOS 26 SDK or later under the current upload rules.

Build the iOS app against the public account service. Include device integration that fits Steady Days, such as native habit reminders and the iOS share sheet for reports. Test the signed app on an iPhone with TestFlight. Give reviewers a working account with sample records and instructions for the PIN, habit reminder and reporting flows.

References are [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [SDK requirements](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a), and [account deletion requirements](https://developer.apple.com/go/?id=ar-ad-support).

## Preparation completed

The Android project can be generated locally from the app's current manifest and icon. No account service or public origin has been deployed. There is no signed Android or iOS release or store submission yet.

## Draft store listing

**Name** Steady Days

**Short description** Track habits, set goals, journal, and manage your money.

**Description** Steady Days brings your daily routines and personal finances into one workspace. Start with a daily Islamic reflection, track habits and consistency, set goals, and keep a private journal. Record income, expenses, and transfers in MVR or USD. See category breakdowns for a custom date range, track savings goals, and export activity to Excel or CSV.

Capture screenshots from the public test build with sample data. Include the Overview, Habits, Money Insights and transaction screens.
