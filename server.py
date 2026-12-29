import http.server
import json
import os

PORT = 8000

class APIHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def _serve_app(self):
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')
        with open(path, 'r', encoding='utf-8') as f:
            html = f.read()
        html = html.replace('<head>', '<head><base href="/">', 1)
        data = html.encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        clean = self.path.split('?')[0].rstrip('/')
        if clean == '/keanggotaan/sukses':
            self._serve_app()
            return
        if self.path == '/health' or self.path == '/api/state':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            if self.path == '/health':
                self.wfile.write(json.dumps({"status": "ok"}).encode())
            else:
                self.wfile.write(json.dumps({
                    "plus": False,
                    "verified": 0,
                    "orders": [],
                    "listings": [],
                    "offers": [],
                    "requests": [],
                    "profile": "Pengguna Demo",
                    "campus": "Universitas Riau",
                    "agenda": [],
                    "groups": [],
                    "admin": False
                }).encode())
            return
        super().do_GET()

    def do_POST(self):
        if self.path.startswith('/api/'):
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({
                "plus": False,
                "verified": 0,
                "orders": [],
                "listings": [],
                "offers": [],
                "requests": [],
                "profile": "Pengguna Demo",
                "campus": "Universitas Riau",
                "agenda": [],
                "groups": [],
                "admin": False
            }).encode())
            return
        self.send_response(404)
        self.end_headers()

if __name__ == '__main__':
    server_address = ('', PORT)
    httpd = http.server.ThreadingHTTPServer(server_address, APIHandler)
    print(f"Server berjalan di http://localhost:{PORT}")
    httpd.serve_forever()
