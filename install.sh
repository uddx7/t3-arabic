#!/bin/sh
set -eu

COMMAND="${1:-install}"
CLI_URL="https://raw.githubusercontent.com/uddx7/t3-arabic/main/bin/t3-arabic"

# curl | sh leaves $0 as "sh", so only trust a local checkout when install.sh is a real file.
LOCAL_CLI=""
case "$0" in
  install.sh|*/install.sh)
    ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
    if [ -f "$ROOT/bin/t3-arabic" ]; then
      LOCAL_CLI="$ROOT/bin/t3-arabic"
    fi
    ;;
esac

if [ -n "$LOCAL_CLI" ]; then
  export T3_ARABIC_CLI_SOURCE="$LOCAL_CLI"
  exec "$LOCAL_CLI" "$COMMAND"
fi

TMP="$(mktemp -t t3-arabic-cli)"
curl -fsSL "$CLI_URL" -o "$TMP"
chmod 755 "$TMP"
export T3_ARABIC_CLI_SOURCE="$TMP"
exec "$TMP" "$COMMAND"
