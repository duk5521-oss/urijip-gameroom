"""chatgpt.com 탭에서 보낸 격자 이미지를 grids/ 폴더에 저장하는 로컬 전용 수신 서버 (127.0.0.1만)."""
import re
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

OUT = Path(__file__).resolve().parent.parent / "grids"
OUT.mkdir(exist_ok=True)
ALLOWED = "https://chatgpt.com"


class H(BaseHTTPRequestHandler):
    def cors(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED)
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def do_POST(self):
        name = parse_qs(urlparse(self.path).query).get("name", [""])[0]
        if not re.fullmatch(r"grid\d{2}\.png", name) or self.headers.get("Origin") != ALLOWED:
            self.send_response(400); self.cors(); self.end_headers(); return
        size = int(self.headers.get("Content-Length", 0))
        if size > 20_000_000:
            self.send_response(413); self.cors(); self.end_headers(); return
        (OUT / name).write_bytes(self.rfile.read(size))
        self.send_response(200); self.cors(); self.end_headers(); self.wfile.write(b"ok")


HTTPServer(("127.0.0.1", 8799), H).serve_forever()
