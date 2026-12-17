"""Servidor local de La aventura de Santino. No expone la carpeta a la red."""
from pathlib import Path
import http.server, http.client, webbrowser, os, sys
# Las escenas cargan muchos archivos pequeños a la vez, especialmente en el arranque.
class ServidorLocal(http.server.ThreadingHTTPServer):
    request_queue_size=96

class Juego(http.server.SimpleHTTPRequestHandler):
    protocol_version="HTTP/1.1"
    disable_nagle_algorithm=True
    timeout=15
    def send_head(self):
        path=Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(Path.cwd()) or path.relative_to(Path.cwd()).parts[:1] not in [('juego',),('vendor',),('vista-previa',)]:
            return self.send_error(404)
        return super().send_head()
    def end_headers(self):
        self.send_header('X-Santino','capitulos-1')
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
    def list_directory(self,path):
        return self.send_error(404)
    def log_message(self,fmt,*args):
        if len(args)>1 and str(args[0]).startswith('GET') and str(args[1]) not in ('200','304'):
            print(args,flush=True)

def jugar():
    os.chdir(Path(__file__).resolve().parent)
    ip='127.0.0.1'
    port=8199
    url=f'http://{ip}:{port}/juego/'
    try:
        servidor=ServidorLocal((ip,port),Juego)
    except OSError:
        con=http.client.HTTPConnection(ip,port,timeout=2)
        con.request("HEAD","/juego/")
        if con.getresponse().getheader("X-Santino")!="capitulos-1":
            raise RuntimeError("El puerto 8199 está ocupado por otro programa.")
        con.close()
        if '--sin-abrir' not in sys.argv: webbrowser.open(url)
        return
    with servidor:
        print('La aventura de Santino',url,flush=True)
        print('Dejá esta ventana abierta mientras jugás. Ctrl+C cierra el servidor.',flush=True)
        if '--sin-abrir' not in sys.argv: webbrowser.open(url)
        try: servidor.serve_forever()
        except KeyboardInterrupt: pass
if __name__ == '__main__':
    jugar()
