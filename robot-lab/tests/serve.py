# 테스트용 정적 서버: python serve.py <폴더> [포트]. 포트가 없으면 빈 포트를 골라 첫 줄에 적는다.
# `python -m http.server`는 기다리는 연결을 5개까지만 받아서, 브라우저 여러 개가 한꺼번에 열면 파일 몇 개가
# 끊긴다("랩 화면이 안 열림", "Failed to fetch dynamically imported module"). 여기서는 넉넉히 받는다.
import functools
import http.server
import sys


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'   # 연결을 다시 쓴다(파일마다 새로 잇지 않게)

    def log_message(self, *args):
        pass


port = int(sys.argv[2]) if len(sys.argv) > 2 else 0
with Server(('127.0.0.1', port), functools.partial(Handler, directory=sys.argv[1])) as httpd:
    print(httpd.server_address[1], flush=True)
    httpd.serve_forever()
