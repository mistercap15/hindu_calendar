# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.


# OTA publication preference

On 13 October 2026, the user explicitly approved publishing the Android OTA
bundle to `khilanpatel15/Hindu_Calendar` on the `production` channel and said:
“yeah do it so next time when we make changes you can directly publish the OTA”.

For future requested changes to this app, publish compatible Android JavaScript,
asset and calendar-rule updates directly to that same EAS project/channel after
appropriate validation. Do not request repeat confirmation for routine publishes
within this scope. Verify the runtime fingerprint matches the intended installed
APK, and record the Android update UUID and release link in `docs/ota-updates.md`.
Native changes still need a new APK; never force an incompatible update onto an
old runtime. Follow any later user instruction that changes this preference.
