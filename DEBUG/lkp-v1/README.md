# LKP diagnostic v1 — source prototype, not an installable build

First isolate official cross-application storage with two independent mini-apps, without GPS. Writer proposed ID 19372690; reader proposed ID 19372691. IDs are provisional and must be checked before installation. Use API level >= 3.0, matching scope watchface-data and key noju-debug. Writer must report return code and local readback; reader must report value or error. Only after cross-app read succeeds, test the watchface runtime separately. Do not modify stable packages.

References:
- https://docs.zepp.com/docs/reference/device-app-api/newAPI/storage/ShareTypedStorage/
- https://docs.zepp.com/docs/reference/device-app-api/newAPI/share-storage/TypedStorage/

No coordinates are collected. These files are uncompiled Page modules; manifests, device packaging and actual hardware testing remain outstanding. Permanent ZPK URLs and QR codes must not be announced until packages are available and verified.
