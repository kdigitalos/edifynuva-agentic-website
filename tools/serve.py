# Local preview with the same clean URLs as the live server: /about serves about.html.
import http.server, os, sys
PORT = int(os.environ.get("PORT") or sys.argv[1]); ROOT = sys.argv[2]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def send_head(self):
        p = self.path.split('?')[0].split('#')[0].rstrip('/')
        if p and os.path.isfile(os.path.join(ROOT, p.lstrip('/') + '.html')): self.path = p + '.html'
        return super().send_head()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
