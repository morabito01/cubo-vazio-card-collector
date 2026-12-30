"""python3 ferramentas/monta_portal.py site: coloca o site em site/portal, usando os arquivos do próprio jogo"""
import sys,os,shutil,hashlib,re
O=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'portal'); D=os.path.join(sys.argv[1],'portal'); shutil.rmtree(D,ignore_errors=True); shutil.copytree(O,D)
s=open(D+'/index.html',encoding='utf-8').read(); s=s.replace('data-jogo="jogo/"','data-jogo="../"').replace('"jogo/','"../'); s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
a='<!-- config do servidor: entra aqui na versão publicada -->'; assert a in s; s=s.replace(a,'<script src="../online/config.js"></script>\n<script>window.RECARGA_API = "https://cubo-vazio-recarga.cubovazio.workers.dev"; window.RECARGA_TESTE = true;</script>')
def v(m):
    f=os.path.normpath(os.path.join(D,m.group(2))); return f'{m.group(1)}"{m.group(2)}?v={hashlib.sha1(open(f,"rb").read()).hexdigest()[:8]}"' if os.path.exists(f) else m.group(0)
s=re.sub(r'(src=|href=)"([\w./]+\.(?:js|css))"',v,s); open(D+'/index.html','w',encoding='utf-8').write(s); print('portal pronto')
