# Shadow Dash — 2D ninja platformer (HTML5 canvas + Android WebView)

The game is plain HTML/JS in `web/` (no dependencies). `android/` wraps it in a WebView app ready to build as an AAB for Google Play.
Package: `com.shadowdash.ninja`, minSdk 24, target/compileSdk 36, landscape, no Internet permission.

## Try it on a computer
Open `web/index.html` in Chrome (keyboard: arrows/WASD move, Space/W jump, J slash, K dash, L shuriken, Esc pause).

## Build the AAB for Google Play
1. Install **Android Studio** (latest). Open the folder `android/`. Let it download the SDK and sync Gradle.
2. If you changed anything in `web/`, run `tools/sync_android.sh` first (copies the game into `android/app/src/main/assets/www`).
3. **Change the application id** in `android/app/build.gradle` (`applicationId "com.shadowdash.ninja"` → e.g. `com.yourname.shadowdash`). It must be unique on Google Play and cannot be changed later.
4. Create an upload keystore (once; **back it up, never lose it**):
   ```
   keytool -genkeypair -v -keystore shadowdash-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   ```
   Copy `android/keystore.properties.example` to `android/keystore.properties` and fill in the path and passwords.
5. Android Studio → **Build → Generate Signed App Bundle / APK → Android App Bundle**, or from a terminal in `android/`: `./gradlew bundleRelease`.
   Result: `android/app/build/outputs/bundle/release/app-release.aab`.
6. Test on a phone first: `./gradlew installDebug` (or the Run button).

## Play Console checklist
- Create the app → upload the `.aab` (Release → Production, or Testing first) and enable Play App Signing.
- Store listing: texts in `store/listing.md`, icon `store/icon-512.png`, feature graphic `store/feature-graphic-1024x500.png`, screenshots `store/screenshots/`.
- Privacy policy: host `store/privacy-policy.md` as a web page and paste its URL.
- App content: Data safety → "No data collected / shared"; Ads → No; Content rating questionnaire (cartoon violence against enemies → usually PEGI 7 / Everyone 10+); Target audience 13+ is simplest.
- New personal developer accounts must run a **closed test with at least 12 testers for 14 days** before production access.

## Notes
- This project was assembled without the Android SDK/network, so the AAB itself was **not built or run on a device** here. The web game was tested in headless Chromium (touch simulation, 12 levels solvability check, random-input fuzzing).
- Version 1.1.0 (versionCode 2) adds Endless/Daily runs, a coin shop, daily missions, trophies, shield guards and 3 more skins.
- Version 1.1.1: bigger touch buttons, input buffering (attack/dash/shuriken presses during a cooldown are no longer lost), shuriken ammo with reload rings on the buttons, smoother camera on 90/120 Hz screens, and an Ads setting (off / every 1-10 games). Real ads are NOT connected: see `android/ADMOB.md`.
- Hero art is a ninja frog (Pixel Adventure, CC0), skins are colour variants of it.
- Tools: `tools/verify.js` (checks every level is beatable), `tools/prep_assets.py`, `tools/make_icons.py`, `tools/sync_android.sh`.
