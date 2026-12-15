# Test APKs

Bucket `swafto-test-apk-4fd414` (ap-south-1): private, public access blocked, versioning on, SSE AES256, tagged Project=swafto / Environment=test. Created 2026-11-21 by the CTO from the local CLI (Saket's decision: no AWS test environment, APK uploaded from the CLI).

| Version | S3 key | Source commit (public) | CI run | Built where | ABIs | API it calls | Size (bytes) | SHA-256 |
|---|---|---|---|---|---|---|---|---|
| v1.3 | `apk/v1.3/app-v1.3.apk` | `80b7932` on `redesign-autonomous` (CI run 3 green: lint + debug build) | 3 | CTO laptop, `assembleDebug` | arm64-v8a, armeabi-v7a | `http://localhost:8787`, the local test server through `adb reverse tcp:8787 tcp:8787` | 56,025,146 | `b669d89d16a632c38da76938aaabbdf2dd127a95090f94e5742dfedd8447d71a` |

v1.3 is the current app, before the redesign: the Phase 1 baseline.

To install: `aws s3 cp s3://swafto-test-apk-4fd414/apk/v1.3/app-v1.3.apk . --profile saftwo`, check the SHA-256, then `adb install -r app-v1.3.apk`. It is a debug build: it works only on a phone attached to the laptop that runs the local test server.
