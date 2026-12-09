# MADA app: where publishing stands (9 Dec 2026)

## iPhone (App Store)
- Done: iOS production build on Expo (build 3, bundle ID shop.madaglobal.app, certificates and profile set up).
- Blocked by Apple: App Store Connect still says the Developer Program License Agreement needs review,
  although it shows as accepted on 8 Dec 2026. Free Apps Agreement: "Active (New Agreement Available)".
- Next, once Apple clears it:
  1. App Store Connect > Apps > + > New App: iOS, name "MADA Global Shop", English (U.S.),
     bundle ID shop.madaglobal.app, SKU mada-ios-1, Full Access.
  2. In the mada-app folder: `npx eas-cli submit --platform ios --latest`
  3. Fill the store page from listing.md, add screenshots, submit for review.
- If still blocked after 48 hours: developer.apple.com/contact > Membership and Account > Agreements.
- EU trader status: skipped on purpose (app not offered in the EU).
- Don't run `npm install` before building; if you did, run `git checkout package-lock.json` first.

## Android (Google Play)
- Done: Android production build (.aab) on Expo.
- Play Console account created; paused on identity verification (ID upload), trader status,
  Android device check and phone check. Owner chose to publish later.
- When resuming: personal accounts need a closed test with 12 testers for 14 days before going public.
- Meanwhile, Android customers can use madaglobal.shop and "Add to Home Screen".
