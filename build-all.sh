#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-current}"
case "$TARGET" in
  current)
    case "$(uname -s)" in
      Linux*) TARGET=ubuntu ;;
      MINGW*|MSYS*|CYGWIN*) TARGET=windows ;;
      *) printf 'Unsupported host: %s\n' "$(uname -s)" >&2; exit 2 ;;
    esac
    ;;
  all)
    case "$(uname -s)" in
      Linux*) node "$ROOT/build.js" ubuntu ;;
      MINGW*|MSYS*|CYGWIN*) node "$ROOT/build.js" windows ;;
      *) printf 'Unsupported host: %s\n' "$(uname -s)" >&2; exit 2 ;;
    esac
    bash "$ROOT/build-tv.sh"
    exit 0
    ;;
  tv) bash "$ROOT/build-tv.sh"; exit 0 ;;
  windows|ubuntu|harmonyos) ;;
  --help|-h)
    printf '%s\n' "Usage: bash build-all.sh [current|all|tv|windows|ubuntu|harmonyos]"
    exit 0
    ;;
  *) printf 'Unknown target: %s\n' "$TARGET" >&2; exit 2 ;;
esac
node "$ROOT/build.js" "$TARGET"
