#!/usr/bin/env bash
# Build APK preview for AÏLA Mobile Native (distinct from the Vercel web app).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
MOBILE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
FRONTEND_DIR="$ROOT/frontend"
BUILDS_DIR="$MOBILE_DIR/builds"
PROFILE="aila-mobile-native-preview"

mkdir -p "$BUILDS_DIR"
cd "$FRONTEND_DIR"

if [[ -z "${EXPO_TOKEN:-}" ]]; then
  echo "EXPO_TOKEN manquant."
  echo "1) Crée un token : https://expo.dev/settings/access-tokens"
  echo "2) Exporte-le puis relance :"
  echo "   export EXPO_TOKEN=..."
  echo "   ./aila-mobile-native/scripts/build-preview-apk.sh"
  exit 1
fi

echo "==> Build EAS profile: $PROFILE (AÏLA Mobile Native)"
npx --yes eas-cli build \
  --platform android \
  --profile "$PROFILE" \
  --non-interactive \
  --wait \
  --json > "$BUILDS_DIR/last-build.json"

echo "==> Résultat JSON : $BUILDS_DIR/last-build.json"

python3 - <<PY
import json, pathlib, sys, urllib.request
builds = pathlib.Path("$BUILDS_DIR")
raw = (builds / "last-build.json").read_text()
data = json.loads(raw)
items = data if isinstance(data, list) else [data]
url = None
for item in items:
    arts = item.get("artifacts") or {}
    url = arts.get("buildUrl") or arts.get("applicationArchiveUrl") or item.get("applicationArchiveUrl")
    if url:
        break
if not url:
    print("Pas d'URL APK dans last-build.json — ouvre le dashboard Expo.")
    print(raw[:2000])
    sys.exit(2)
out = builds / "AILA-Mobile-Native-preview.apk"
print(f"Téléchargement: {url}")
urllib.request.urlretrieve(url, out)
print(f"APK prêt: {out}")
print(f"Taille: {out.stat().st_size} octets")
PY
