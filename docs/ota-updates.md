# OTA releases

Project: https://expo.dev/accounts/khilanpatel15/projects/Hindu_Calendar

The existing 1.0.0 APK had expo-updates disabled. Install the new 1.1.0 APK once. JavaScript, assets and calendar-rule changes can then arrive over the air. Native dependency, permission or native configuration changes require a new APK. Expo's fingerprint runtime policy prevents incompatible updates reaching older native runtimes.

## App behaviour

- Checks and downloads updates on launch without blocking offline startup.
- A downloaded update takes effect on the next launch. More → App updates also offers Check for updates and Restart to apply.
- The bottom of More displays the app version and the first eight characters of the **running** OTA UUID, plus a small update control. A downloaded but unapplied update does not replace that displayed ID. Full runtime and UUID records are retained in this document.
- “Built-in” means the embedded bundle is running. It does not mean the server was contacted. “You’re up to date” appears only after a successful manual check.

## Release commands

Use Node 20.19.4 or newer and the authenticated EAS CLI.

```sh
npm ci
npm run typecheck
npm run lint
npm test
# Install a preview-channel APK before testing preview updates.
eas build --platform android --profile preview
npm run update:preview -- --message "Describe the change" --environment preview
# After verifying on a release-mode device:
npm run update:production -- --message "Describe the change" --environment production
```

Preview and production have separate channels. EAS builds use their profile's channel. Local prebuilds default to production; use `EXPO_UPDATE_CHANNEL=preview` for a local preview build. The app is already linked; do not create another EAS project.

For local Android APKs, run `npx expo prebuild --platform android --no-install` after native configuration changes before building. The ignored native directory is generated and is not the source of truth. The existing local Gradle release configuration uses the existing debug keystore; this preserves compatibility with APKs previously built that way but is not a Play Store signing setup. Do not replace a store-installed app with a differently signed APK.

## Verify an OTA release

1. Publish to the same channel and fingerprint runtime as the installed APK.
2. Open More, check for updates and wait for the downloaded state.
3. Tap Restart to apply. Compare the displayed running UUID with the Android update UUID in the EAS release output/dashboard (not its update-group ID).
4. Relaunch offline and confirm the installed update still works.
5. A native fingerprint change means a new APK is required; do not bypass it by forcing the old runtime.

Keep the release command output with the APK/update record. Publishing alone does not prove installation or execution on a physical device.

## Current release status

The user approved the production upload on 13 October 2026 and granted standing approval for future compatible Android OTA changes to this same project and production channel. Routine validated OTA publishes no longer need repeat confirmation. The earlier approval block is resolved. The first production OTA is published and its delivery endpoint verified. On-device downloading and restart verification remains outstanding.


## Verified APK — 13 October 2026

- File: `android/app/build/outputs/apk/release/app-release.apk`
- Version: 1.1.0, Android version code 2; size 97.6 MiB.
- SHA-256: `758deb1fd9803335daa51fb0d557d1ab6678b115464825f51d4dee11700e99b3`
- APK signature verified and identical to the previous local APK's certificate.
- Packaged Android manifest confirms updates enabled, the linked EAS URL, production channel, automatic launch checking and zero startup wait.
- Embedded JS source map matches all five changed app/engine components checked.
- Nine tests, TypeScript and ESLint passed. Native release build passed.
- No connected device or configured emulator was available; install/run and OTA download/restart have not been verified on a device.

The initial build exhausted the default 512 MiB Java metaspace. The successful retry used JDK 17 and:

```sh
cd android
./gradlew :app:createReleaseUpdatesResources --rerun assembleRelease --no-daemon --max-workers=2 \
  '-Dorg.gradle.jvmargs=-Xmx3072m -XX:MaxMetaspaceSize=1536m' \
  -Pkotlin.compiler.execution.strategy=in-process
```

Use the configured Android SDK and a compatible Node executable on PATH, with `NODE_ENV=production`.

## Published production OTA — 13 October 2026

- Android update UUID: `01a1317c-0245-70d7-b5b8-5c8426fdbfbf`.
- Update group: `aef63e72-b913-484d-b748-fd5c94dcbed7`.
- Channel/branch: `production`.
- Message: Calendar audit and OTA foundation 1.1.0.
- Runtime: `97a92dad648fb98a264c7a538daf5a115bb337c9`.
- Production delivery endpoint returned HTTP 200 with this exact UUID and runtime.
- Corrected APK fingerprint and a fresh post-build fingerprint both match the published runtime.

This APK supersedes the earlier 1.1.0 build with runtime `4302fbe13795e5ed394db3bfc4d1e522581d83b4`. Install the corrected APK even if the earlier build was installed. Temporary Kotlin compiler-session files inside the Expo Updates Gradle plugin changed that earlier fingerprint during compilation. `.fingerprintignore` now excludes only generated `.kotlin` caches; native dependencies and configuration remain fingerprinted. Explicitly rerun the updates resource task when rebuilding locally so cached embedded metadata is refreshed.

On a device, open More → App updates → Check for updates → Restart to apply. The running OTA UUID must match the Android UUID above. Server delivery and APK compatibility are verified; physical-device download and execution still need verification.

## Navigation performance OTA — 13 October 2026

- Android UUID: `01a13474-7bf2-7e60-bd01-bf873e749d2d`.
- Release: https://expo.dev/accounts/khilanpatel15/projects/Hindu_Calendar/updates/0777c98e-748c-4e3d-b6e3-61f6f4d7a985
- Channel: production; runtime `97a92dad648fb98a264c7a538daf5a115bb337c9`, matching the corrected APK above.
- Production delivery endpoint verified the new UUID and runtime.
- Removed synchronous 400-day scans from festival list/detail rendering. Cold scans yield between days, show an initial 29-day page, and finish the full range asynchronously. Bounded day/range caches reuse work across screens. Festival details opened from the list resolve the selected occurrence instead of rescanning a year.
- Virtualized festival cards with FlatList (8 initial rows); Home current-tithi name and ending time now have separate centered rows.
- Desktop calculation benchmark: 400-day synchronous cold reference ~1.55 seconds; cached range ~0.006 ms; cached-day detail query ~0.05 ms. These are calculation timings, not Android frame/navigation measurements.
- All 11 tests, lint, TypeScript and Android Hermes export passed. Added checks for yielding, cancellation, cache reuse, and equality against a fresh synchronous engine. No connected Android device was available for visual or frame-rate verification.

## Compact version footer OTA — 13 October 2026

- Android UUID: `01a1347b-427d-7cdf-aeaa-88d76eebadf5`.
- Release: https://expo.dev/accounts/khilanpatel15/projects/Hindu_Calendar/updates/2b0af34e-a08f-4c8e-b25d-c404cf716191
- Production runtime: `97a92dad648fb98a264c7a538daf5a115bb337c9`; matches the corrected APK.
- Moved version display to the bottom of More; app version, short running OTA ID, and update/restart control only. Status appears after user action.
- TypeScript, lint, diff checks and Android Hermes export passed.

## Preview OTA — 1 December 2026

- Android update UUID: `01a22df4-32ec-7444-af11-fce6e6e9dc92`.
- Update group: `5fb26af9-249b-4567-a47b-a136f450bb32`.
- Release: https://expo.dev/accounts/khilanpatel15/projects/Hindu_Calendar/updates/5fb26af9-249b-4567-a47b-a136f450bb32
- Channel/branch: `preview`. This does not reach the production-channel APK.
- Message: Floating tab bar and calendar month swipe.
- Commit: `a423dd71e7cbd22ceff839ac32c8f79f11007943`.
- Runtime: `97a92dad648fb98a264c7a538daf5a115bb337c9`, matching the corrected 1.1.0 APK.
- TypeScript, lint, and all 12 tests passed before publish. EAS accepted the Android bundle.
- Floating gold tab highlight stays inside its own icon slot. Calendar months follow the finger, without the empty previous/next circles.

## Production OTA — 1 December 2026

- Android update UUID: `01a22df9-2cdb-79d3-afe8-fd26308702c9`.
- Update group: `2a363a29-eca1-4096-81b9-e75f1e8895e7`.
- Release: https://expo.dev/accounts/khilanpatel15/projects/Hindu_Calendar/updates/2a363a29-eca1-4096-81b9-e75f1e8895e7
- Channel/branch: `production`.
- Message: Floating tab bar and calendar month swipe.
- Commit: `4167e916138a1a938997939ffc6862a97dcc34fe`.
- Runtime: `97a92dad648fb98a264c7a538daf5a115bb337c9`, matching the installed 1.1.0 APK.
- Same JS bundle as the preview update `01a22df4-32ec-7444-af11-fce6e6e9dc92`. The production APK does not receive the preview channel.
- Production delivery endpoint returned HTTP 200 with this UUID, runtime, and `branchname="production"`.
