#!/bin/sh

set -eu

umask 0027

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$SCRIPT_DIR/server"

API_URL="https://changelogs-live.fivem.net/api/changelog/versions/linux/server"
ARCHIVE="artifacts.tar.xz"
RELEASE_TYPE="${1:-}"
INTERACTIVE=false

if [ -z "$RELEASE_TYPE" ]; then
    INTERACTIVE=true
fi

printf "Downloading Changelog for 'linux'\n"

CHANGELOG=$(curl -fsSL "$API_URL")

if [ -z "$RELEASE_TYPE" ]; then
    printf 'Usage: %s <release_type>\n' "$0"
    printf 'Available release types: recommended, optional, latest, critical\n\n'
    printf "Please enter the release type (or press Enter to use the default 'latest'):\n"

    read -r RELEASE_TYPE
    RELEASE_TYPE="${RELEASE_TYPE:-latest}"
fi

case "$RELEASE_TYPE" in
    recommended|optional|latest|critical)
        ;;
    *)
        printf "Invalid release type: '%s'\n" "$RELEASE_TYPE"
        exit 1
        ;;
esac

VERSION=$(printf '%s' "$CHANGELOG" | jq -er ".${RELEASE_TYPE}")
DOWNLOAD_URL=$(printf '%s' "$CHANGELOG" | jq -er ".${RELEASE_TYPE}_download")
TXADMIN=$(printf '%s' "$CHANGELOG" | jq -er ".${RELEASE_TYPE}_txadmin")

printf "\nDownloading '%s' artifacts, version '%s' (txAdmin '%s')...\n" \
    "$RELEASE_TYPE" "$VERSION" "$TXADMIN"

EXISTS=false

if [ -d alpine ] || [ -f run.sh ]; then
    EXISTS=true
fi

TOTAL=$(curl -fsIL "$DOWNLOAD_URL" | awk '
    tolower($1) == "content-length:" {
        gsub("\r", "", $2)
        size = $2
    }
    END { print size + 0 }
')

rm -f "$ARCHIVE"

START=$(date +%s%N)

curl -fsSL "$DOWNLOAD_URL" -o "$ARCHIVE" &
PID=$!

progress() {
    CURRENT=$(stat -c %s "$ARCHIVE" 2>/dev/null || printf '0')
    NOW=$(date +%s%N)

    awk -v current="$CURRENT" \
        -v total="$TOTAL" \
        -v start="$START" \
        -v now="$NOW" '
    BEGIN {
        elapsed = (now - start) / 1000000000
        remaining = 0
        filled = 0

        if (total > 0) {
            filled = int(current / total * 40)

            if (current > 0)
                remaining = elapsed * (total - current) / current
        }

        if (filled > 40)
            filled = 40

        if (remaining < 0)
            remaining = 0

        printf "\r  [%02d:%02d:%02d] [\033[36m", \
            int(elapsed / 3600), \
            int(elapsed / 60) % 60, \
            int(elapsed) % 60

        for (i = 0; i < 40; i++) {
            if (i < filled)
                printf "#"
            else if (i == filled)
                printf ">"
            else
                printf "-"
        }

        printf "\033[0m] %.2f MiB/%.2f MiB (%ds)\033[K", \
            current / 1048576, \
            total / 1048576, \
            int(remaining)
    }'
}

while kill -0 "$PID" 2>/dev/null; do
    progress
    sleep 0.1
done

if ! wait "$PID"; then
    printf '\nDownload failed.\n'
    exit 1
fi

TOTAL=$(stat -c %s "$ARCHIVE")

progress

printf '\nExtracting archive...\n'

tar --no-same-owner --no-same-permissions -xJf "$ARCHIVE"

chown -hR root:starling alpine
chmod -R u=rwX,g=rX,o= alpine

chown root:starling run.sh
chmod 750 run.sh

rm -f "$ARCHIVE"

if [ "$EXISTS" = true ]; then
    printf 'Artifacts already exist. So they have been overwritten.\n'
else
    printf 'Artifacts have been successfully installed.\n'
fi

if [ "$INTERACTIVE" = true ]; then
    printf '\nPress enter to terminate...\n'
    read -r _
fi