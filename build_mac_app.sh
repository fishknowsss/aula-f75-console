#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="/Users/fishknowsss/.gemini/antigravity/scratch/aula-f75-web-driver"
APP_NAME="AULA F75 控制台"
APP_PATH="/Applications/${APP_NAME}.app"
TMP_ICON_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_ICON_DIR"' EXIT

echo "== 1. Generate retina AppIcon.icns =="
swiftc -O "$SRC_DIR/make_icon.swift" -o "$TMP_ICON_DIR/make_icon" -framework AppKit -framework CoreGraphics -framework Foundation
"$TMP_ICON_DIR/make_icon" "$TMP_ICON_DIR/icon_1024.png"

ICONSET="$TMP_ICON_DIR/AppIcon.iconset"
mkdir -p "$ICONSET"
for sz in 16 32 128 256 512; do
  sips -z "$sz" "$sz" "$TMP_ICON_DIR/icon_1024.png" --out "$ICONSET/icon_${sz}x${sz}.png" >/dev/null
  dbl=$((sz * 2))
  sips -z "$dbl" "$dbl" "$TMP_ICON_DIR/icon_1024.png" --out "$ICONSET/icon_${sz}x${sz}@2x.png" >/dev/null
done
iconutil -c icns "$ICONSET" -o "$TMP_ICON_DIR/AppIcon.icns"

echo "== 2. Assemble self-contained App bundle =="
rm -rf "$APP_PATH"
mkdir -p "$APP_PATH/Contents/MacOS" "$APP_PATH/Contents/Resources/web/src"

cp "$TMP_ICON_DIR/AppIcon.icns" "$APP_PATH/Contents/Resources/AppIcon.icns"
cp "$SRC_DIR/index.html" "$SRC_DIR/styles.css" "$APP_PATH/Contents/Resources/web/"
cp "$SRC_DIR/src/app.js" "$SRC_DIR/src/keycodes.js" "$SRC_DIR/src/protocol.js" "$APP_PATH/Contents/Resources/web/src/"

cat > "$APP_PATH/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>zh_CN</string>
  <key>CFBundleDisplayName</key>
  <string>AULA F75 控制台</string>
  <key>CFBundleExecutable</key>
  <string>launcher</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>com.local.aula-f75-console</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>AULA F75 控制台</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1</string>
  <key>LSMinimumSystemVersion</key>
  <string>13.0</string>
  <key>LSUIElement</key>
  <true/>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLIST

cat > "$APP_PATH/Contents/Resources/server.py" <<'PY'
#!/usr/bin/env python3
"""On-demand local HTTP server for AULA F75 Console. Auto-exits when window closes."""
import http.server
import os
import sys
import threading
import time
from pathlib import Path

WEB_ROOT = Path(__file__).resolve().parent / "web"
PORT_FILE = Path("/tmp/aula-f75-console.port")
GRACE_SECONDS = 12.0
INITIAL_IDLE_SECONDS = 45.0

lock = threading.Lock()
active_clients = 0
ever_connected = False
last_disconnect = time.monotonic()
started_at = time.monotonic()


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_ROOT), **kwargs)

    def log_message(self, format, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        global active_clients, ever_connected, last_disconnect
        if self.path == "/__health":
            body = b"aula-f75-console"
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if self.path == "/__keepalive":
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Connection", "keep-alive")
            self.end_headers()
            with lock:
                active_clients += 1
                ever_connected = True
            try:
                while True:
                    self.wfile.write(b": ping\n\n")
                    self.wfile.flush()
                    time.sleep(5)
            except OSError:
                pass
            finally:
                with lock:
                    active_clients = max(0, active_clients - 1)
                    if active_clients == 0:
                        last_disconnect = time.monotonic()
            return

        super().do_GET()


def watchdog():
    while True:
        time.sleep(2)
        now = time.monotonic()
        with lock:
            if ever_connected and active_clients == 0 and (now - last_disconnect) >= GRACE_SECONDS:
                break
            if not ever_connected and (now - started_at) >= INITIAL_IDLE_SECONDS:
                break
    try:
        PORT_FILE.unlink(missing_ok=True)
    except OSError:
        pass
    os._exit(0)


class ReusableThreadingHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    port = None
    httpd = None
    for candidate in range(8750, 8761):
        try:
            httpd = ReusableThreadingHTTPServer(("127.0.0.1", candidate), Handler)
            port = candidate
            break
        except OSError:
            continue
    if httpd is None or port is None:
        sys.exit(1)

    PORT_FILE.write_text(str(port))
    threading.Thread(target=watchdog, daemon=True).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
PY
chmod +x "$APP_PATH/Contents/Resources/server.py"

cat > "$APP_PATH/Contents/MacOS/launcher" <<'SH'
#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SERVER_PY="$APP_DIR/Resources/server.py"
PORT_FILE="/tmp/aula-f75-console.port"

PYTHON="/opt/homebrew/bin/python3"
if [ ! -x "$PYTHON" ]; then
  PYTHON="/usr/bin/python3"
fi

is_healthy() {
  local p="$1"
  [ -n "$p" ] && [ "$(curl -sf --max-time 0.4 "http://127.0.0.1:${p}/__health" 2>/dev/null || true)" = "aula-f75-console" ]
}

PORT=""
if [ -f "$PORT_FILE" ]; then
  CAND="$(cat "$PORT_FILE" 2>/dev/null || true)"
  if is_healthy "$CAND"; then
    PORT="$CAND"
  fi
fi

if [ -z "$PORT" ] && is_healthy 8750; then
  PORT="8750"
fi

if [ -z "$PORT" ]; then
  rm -f "$PORT_FILE"
  nohup "$PYTHON" "$SERVER_PY" >/dev/null 2>&1 &
  for _ in $(seq 1 40); do
    if [ -f "$PORT_FILE" ]; then
      CAND="$(cat "$PORT_FILE" 2>/dev/null || true)"
      if is_healthy "$CAND"; then
        PORT="$CAND"
        break
      fi
    fi
    sleep 0.1
  done
fi

URL="http://127.0.0.1:${PORT:-8750}/"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ -x "$CHROME" ]; then
  nohup "$CHROME" "--app=$URL" >/dev/null 2>&1 &
else
  open "$URL"
fi
SH
chmod +x "$APP_PATH/Contents/MacOS/launcher"

echo "== 3. Ad-hoc sign & refresh Spotlight/LaunchServices =="
codesign --force --deep --sign - "$APP_PATH"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP_PATH" 2>/dev/null || true
echo "Built: $APP_PATH"
ls -la "$APP_PATH/Contents/Resources/"
