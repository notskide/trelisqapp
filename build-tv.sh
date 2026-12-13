#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT="${ANDROID_TV_PROJECT_DIR:-}"
if [ -z "$PROJECT" ]; then
  for candidate in "$ROOT/android-tv" "$ROOT/android"; do
    if [ -f "$candidate/gradlew" ] || [ -f "$candidate/build.gradle" ] || [ -f "$candidate/build.gradle.kts" ]; then
      PROJECT="$candidate"
      break
    fi
  done
fi
if [ -z "$PROJECT" ] || [ ! -d "$PROJECT" ]; then
  printf '%s\n' "Android TV project source is missing. Expected android-tv/ or android/ with Gradle build files." >&2
  exit 2
fi
if [ -x "$PROJECT/gradlew" ]; then
  GRADLE="$PROJECT/gradlew"
elif command -v gradle >/dev/null 2>&1; then
  GRADLE="$(command -v gradle)"
else
  printf '%s\n' "Gradle wrapper or installed Gradle is required." >&2
  exit 2
fi
OUTPUT_DIR="${OUTPUT_DIR:-$ROOT/dist}"
mkdir -p "$OUTPUT_DIR"
(cd "$PROJECT" && "$GRADLE" --no-daemon assembleDebug)
APK="$(find "$PROJECT" -type f -path '*/build/outputs/apk/*/*.apk' -print | sort | tail -n 1)"
if [ -z "$APK" ]; then
  printf '%s\n' "Gradle completed but no APK was produced." >&2
  exit 1
fi
cp "$APK" "$OUTPUT_DIR/Trelisq-TV.apk"
printf 'Built: %s\n' "$OUTPUT_DIR/Trelisq-TV.apk"
