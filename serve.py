import sys
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        sys.stderr.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), format % args))
        sys.stderr.flush()

os.chdir(os.path.dirname(os.path.abspath(__file__)))

try:
    server = ThreadingHTTPServer(('0.0.0.0', 8080), QuietHandler)
    print("SERVER_READY_8080", flush=True)
    server.serve_forever()
except Exception as e:
    print(f"SERVER_ERROR: {e}", flush=True)
