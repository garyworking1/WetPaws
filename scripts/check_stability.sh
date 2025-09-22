#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

WORKSPACE="${WORKSPACE:-}"   # set via env or auto-detected
SCHEME="${SCHEME:-}"         # set via env or auto-detected
SIM_NAME="${SIM_NAME:-iPhone 14}"
DEST="platform=iOS Simulator,name=${SIM_NAME}"
OUT_DIR="${OUT_DIR:-$ROOT/build-logs}"
mkdir -p "$OUT_DIR"

# auto-detect workspace/project if not provided
if [[ -z "$WORKSPACE" ]]; then
  WORKSPACE="$(ls *.xcworkspace 2>/dev/null | head -n1 || true)"
fi
if [[ -z "$WORKSPACE" ]]; then
  echo "No .xcworkspace found. Looking for .xcodeproj..."
  PROJECT="$(ls *.xcodeproj 2>/dev/null | head -n1 || true)"
  if [[ -n "$PROJECT" ]]; then
    WORKSPACE=""
    XCODE_ARG="-project $PROJECT"
  else
    echo "No workspace or project found. Exiting."
    exit 1
  fi
else
  XCODE_ARG="-workspace $WORKSPACE"
fi

# choose scheme if not provided
if [[ -z "$SCHEME" ]]; then
  SCHEME="$(xcodebuild -list $XCODE_ARG 2>/dev/null | sed -n '/Schemes:/,$p' | sed '1d' | head -n1 | xargs || true)"
  if [[ -z "$SCHEME" ]]; then
    echo "No scheme found. Export SCHEME env or update this script."
    exit 1
  fi
fi

echo "Using: $XCODE_ARG  scheme=$SCHEME  dest=$DEST"
env | sort > "$OUT_DIR/env.txt"

# deps
if [[ -f "Podfile" ]]; then
  pod install --repo-update | tee "$OUT_DIR/pod_install.log" || true
fi
swift package resolve || true

# build & test
xcodebuild $XCODE_ARG -scheme "$SCHEME" -configuration Debug -destination "$DEST" clean build | tee "$OUT_DIR/build.debug.log"
xcodebuild $XCODE_ARG -scheme "$SCHEME" -configuration Release -destination "$DEST" build | tee "$OUT_DIR/build.release.log" || true
xcodebuild $XCODE_ARG -scheme "$SCHEME" -destination "$DEST" -enableCodeCoverage YES test | tee "$OUT_DIR/test.log" || true
xcodebuild $XCODE_ARG -scheme "$SCHEME" -destination "$DEST" analyze | tee "$OUT_DIR/analyze.log" || true

echo "Logs collected in: $OUT_DIR"
ls -la "$OUT_DIR"
