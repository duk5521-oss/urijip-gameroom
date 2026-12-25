#!/usr/bin/env bash
# 사용: bash robot-lab/tests/run.sh [parts,assembly,...] (쉼표로 구분한 테스트 모듈, 없으면 전부). PORT·EDGE 환경변수로 바꿀 수 있음
# 헤드리스 Edge로 test.html을 열어 결과를 읽는다. 서버(serve.py)는 빈 포트에 직접 켰다가 끝나면 끈다(PORT를 주면 그 포트에 이미 켜진 서버를 쓴다).
set -u
Q=""; [ $# -ge 1 ] && Q="&t=$1"
PROF="${TMPDIR:-/tmp}/rl-edge-$$-$RANDOM"; SRV=""
trap '[ -n "$SRV" ] && kill $SRV 2>/dev/null; rm -rf "$PROF" "$PROF.port"' EXIT
if [ -z "${PORT:-}" ]; then
  HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../.." && pwd)
  python "$HERE/serve.py" "$ROOT" > "$PROF.port" & SRV=$!
  for _ in $(seq 100); do PORT=$(tr -d '\r\n' < "$PROF.port"); [ -n "$PORT" ] && break; sleep 0.1; done
  [ -z "$PORT" ] && { echo "NO SERVER (serve.py가 안 켜짐)"; exit 1; }
fi
URL="http://localhost:$PORT/robot-lab/test.html?v=$RANDOM$Q"
EDGE=${EDGE:-"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"}
# 확장 프로그램·동기화는 끈다: 새 프로필에도 윈도 계정의 확장이 저절로 깔리는데, 그 순간 불러오던 파일이 끊긴다
OUT=$("$EDGE" --headless=new --disable-gpu --no-first-run --disable-extensions --disable-sync --disable-component-update --disable-background-networking --user-data-dir="$PROF" --autoplay-policy=no-user-gesture-required --virtual-time-budget=${VTB:-120000} --dump-dom "$URL" 2>/dev/null)
R=$(printf '%s' "$OUT" | grep -o 'RESULT {.*}' | head -1)
[ -z "$R" ] && { echo "NO RESULT (테스트가 끝나지 않음)"; printf '%s' "$OUT" | grep -o '<li class="f">[^<]*' | head; exit 1; }
printf '%s' "$OUT" | grep -o '<li class="f">[^<]*' | sed 's/<li class="f">//' | head -40
P=$(printf '%s' "$R" | grep -o '"pass":[0-9]*' | cut -d: -f2); F=$(printf '%s' "$R" | grep -o '"fail":[0-9]*' | cut -d: -f2)
[ "$P" = "0" ] && printf '%s\n' "$R"   # 테스트 파일을 못 불러왔을 때 까닭
echo "pass=$P fail=$F"
[ "$F" = "0" ] && [ "$P" != "0" ]
