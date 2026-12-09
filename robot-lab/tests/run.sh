#!/usr/bin/env bash
# 사용: bash robot-lab/tests/run.sh [parts,assembly,...] (쉼표로 구분한 테스트 모듈, 없으면 전부). PORT·EDGE 환경변수로 바꿀 수 있음
# 미리보기 서버(포트 8775)가 켜져 있어야 함. 헤드리스 Edge로 test.html을 열어 결과를 읽는다.
set -u
Q=""; [ $# -ge 1 ] && Q="&t=$1"
PORT=${PORT:-8775}
URL="http://localhost:$PORT/robot-lab/test.html?v=$RANDOM$Q"
PROF="${TMPDIR:-/tmp}/rl-edge-$$-$RANDOM"; trap 'rm -rf "$PROF"' EXIT
EDGE=${EDGE:-"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"}
OUT=$("$EDGE" --headless=new --disable-gpu --no-first-run --user-data-dir="$PROF" --autoplay-policy=no-user-gesture-required --virtual-time-budget=${VTB:-120000} --dump-dom "$URL" 2>/dev/null)
R=$(printf '%s' "$OUT" | grep -o 'RESULT {.*}' | head -1)
[ -z "$R" ] && { echo "NO RESULT (테스트가 끝나지 않음)"; printf '%s' "$OUT" | grep -o '<li class="f">[^<]*' | head; exit 1; }
printf '%s' "$OUT" | grep -o '<li class="f">[^<]*' | sed 's/<li class="f">//' | head -40
P=$(printf '%s' "$R" | grep -o '"pass":[0-9]*' | cut -d: -f2); F=$(printf '%s' "$R" | grep -o '"fail":[0-9]*' | cut -d: -f2)
echo "pass=$P fail=$F"
[ "$F" = "0" ] && [ "$P" != "0" ]
