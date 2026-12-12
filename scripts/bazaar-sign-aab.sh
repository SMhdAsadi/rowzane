#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AAB_PATH="${1:-$REPO_ROOT/android/app/build/outputs/bundle/release/app-release.aab}"
OUT_DIR="${2:-$(dirname "$AAB_PATH")}"
KEYSTORE_PROPS="$REPO_ROOT/android/keystore.properties"

find_bundle_signer_jar() {
  if [[ -n "${BUNDLE_SIGNER_JAR:-}" ]]; then
    if [[ -f "$BUNDLE_SIGNER_JAR" ]]; then
      printf '%s\n' "$BUNDLE_SIGNER_JAR"
      return 0
    fi
    echo "Error: BUNDLE_SIGNER_JAR points to missing file: $BUNDLE_SIGNER_JAR" >&2
    return 1
  fi

  local candidates=()
  local dir
  shopt -s nullglob
  for dir in \
    "$REPO_ROOT/tools" \
    "$HOME/bin" \
    "$HOME/.local/bin" \
    "$HOME/Downloads"
  do
    for jar in "$dir"/bundlesigner*.jar; do
      candidates+=("$jar")
    done
  done
  shopt -u nullglob

  if [[ ${#candidates[@]} -gt 0 ]]; then
    # Pick the highest versioned jar if multiple exist.
    printf '%s\n' "${candidates[@]}" | sort -V | tail -n 1
    return 0
  fi

  return 1
}

if ! JAR_PATH="$(find_bundle_signer_jar)"; then
  cat >&2 <<'EOF'
Error: Cafe Bazaar bundle-signer JAR (bundlesigner*.jar) was not found.

To install it:
  1. Download the latest bundlesigner-*.jar from:
     https://github.com/cafebazaar/bundle-signer/releases
  2. Place it in ~/bin/ (or tools/ or ~/Downloads/), OR set:
     export BUNDLE_SIGNER_JAR=/path/to/bundlesigner-<version>.jar
  3. Re-run: bun run android:bazaar-bin
EOF
  exit 1
fi

if ! command -v java >/dev/null 2>&1; then
  echo "Error: 'java' is required to run $JAR_PATH." >&2
  exit 1
fi

if [[ ! -f "$AAB_PATH" ]]; then
  echo "Error: AAB not found at $AAB_PATH" >&2
  echo "Run 'bun run android:aab' first." >&2
  exit 1
fi

if [[ ! -f "$KEYSTORE_PROPS" ]]; then
  echo "Error: Missing $KEYSTORE_PROPS" >&2
  echo "Copy android/keystore.properties.example to android/keystore.properties and fill in your signing details." >&2
  exit 1
fi

STORE_FILE=""
STORE_PASSWORD=""
KEY_ALIAS=""
KEY_PASSWORD=""

while IFS= read -r raw_line || [[ -n "$raw_line" ]]; do
  line="${raw_line%$'\r'}"
  [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
  [[ "$line" != *=* ]] && continue

  key="${line%%=*}"
  val="${line#*=}"
  # Trim surrounding whitespace on key
  key="${key#"${key%%[![:space:]]*}"}"
  key="${key%"${key##*[![:space:]]}"}"

  case "$key" in
    storeFile) STORE_FILE="$val" ;;
    storePassword) STORE_PASSWORD="$val" ;;
    keyAlias) KEY_ALIAS="$val" ;;
    keyPassword) KEY_PASSWORD="$val" ;;
  esac
done < "$KEYSTORE_PROPS"

if [[ -z "$STORE_FILE" || -z "$STORE_PASSWORD" || -z "$KEY_ALIAS" || -z "$KEY_PASSWORD" ]]; then
  echo "Error: android/keystore.properties must define storeFile, storePassword, keyAlias, and keyPassword." >&2
  exit 1
fi

if [[ "$STORE_FILE" == /* ]]; then
  KEYSTORE_PATH="$STORE_FILE"
else
  KEYSTORE_PATH="$REPO_ROOT/android/$STORE_FILE"
fi

if [[ ! -f "$KEYSTORE_PATH" ]]; then
  echo "Error: Keystore file not found at $KEYSTORE_PATH" >&2
  exit 1
fi

mkdir -p "$OUT_DIR"

echo "Signing AAB with Cafe Bazaar bundle-signer ($(basename "$JAR_PATH"))..."
ROWZANE_KS_PASS="$STORE_PASSWORD" \
ROWZANE_KEY_PASS="$KEY_PASSWORD" \
java -jar "$JAR_PATH" genbin -v \
  --bundle "$AAB_PATH" \
  --bin "$OUT_DIR" \
  --v2-signing-enabled true \
  --v3-signing-enabled false \
  --ks "$KEYSTORE_PATH" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass env:ROWZANE_KS_PASS \
  --key-pass env:ROWZANE_KEY_PASS

echo "Done. Generated Cafe Bazaar .bin signature in: $OUT_DIR"
