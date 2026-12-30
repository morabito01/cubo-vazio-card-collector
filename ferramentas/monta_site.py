"""Monta a pasta site/ a partir do jogo: python3 ferramentas/monta_site.py <pasta do jogo>
Acrescenta o login próprio e a versão em cada arquivo, para todo mundo receber as mudanças na hora."""
import sys,os,re,shutil,hashlib,json
G='https://www.gstatic.com/firebasejs/11.0.2/firebase-'
PRESSA=''.join(f'\n<link rel="modulepreload" href="{G}{n}.js" crossorigin>' for n in ('app','auth','firestore'))+''.join(f'\n<link rel="preconnect" href="https://{h}" crossorigin>' for h in ('firestore.googleapis.com','identitytoolkit.googleapis.com'))
J=os.path.abspath(sys.argv[1]); S=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site')
for n in ('audio','cartas','css','dados','img','js'): shutil.rmtree(os.path.join(S,n),ignore_errors=True); shutil.copytree(os.path.join(J,n),os.path.join(S,n))
s=open(os.path.join(J,'index.html'),encoding='utf-8').read(); s=s.replace('  <claude-share></claude-share>\n',''); s=re.sub(r'<meta name="claude:[^>]*>\n?','',s)
a='<script src="js/base.js"></script>'; assert a in s; s=s.replace(a,'<script src="online/config.js"></script>\n<script src="online/login.js"></script>\n<script>if ("serviceWorker" in navigator) addEventListener("load", () => setTimeout(() => navigator.serviceWorker.register("guarda.js", { updateViaCache: "none" }).catch(() => { }), 3000))</script>\n'+a)
if '<link rel="icon"' not in s: s=s.replace('</title>','</title>\n<link rel="icon" href="icone.png">\n<link rel="manifest" href="app.webmanifest">\n<link rel="apple-touch-icon" href="icone-180.png">\n<meta name="theme-color" content="#070304">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Cubo Vazio">\n<meta name="apple-mobile-web-app-status-bar-style" content="black">'+PRESSA,1)
c=os.path.join(S,'css','estilo.css'); open(c,'a').write('#login form .trocas{display:flex;flex-wrap:wrap;justify-content:center;margin:0}input[type=password]{font:inherit;color:var(--osso);width:100%;height:48px;padding:0 14px;background:#0b0406d9;border:1px solid #fff3e045}#e-erro{margin:0!important;color:#ff9a8c!important}#e-erro:empty{display:none}#entrar[hidden]{display:none!important}\n')
def v(m):
    f=os.path.join(S,m.group(2)); return f'{m.group(1)}"{m.group(2)}?v={hashlib.sha1(open(f,"rb").read()).hexdigest()[:8]}"' if os.path.exists(f) else m.group(0)
s=re.sub(r'(src=|href=)"((?:js|css|dados|online)/[^"?]+)"',v,s); s=s if s.lstrip().lower().startswith('<!doctype') else '<!DOCTYPE html>\n'+s
# versão do que só é baixado durante o jogo (ver App.versao em js/base.js)
D={}
for d,_,fs in os.walk(S):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/')
        if re.match(r'(js|css|img)/(batalha|[a-z0-9]+-malha)',p): D[p]=hashlib.sha1(open(os.path.join(d,f),'rb').read()).hexdigest()[:8]
i=s.index('<script src="online/config.js'); s=s[:i]+'<script>window.VERSOES='+json.dumps(dict(sorted(D.items())),separators=(',',':'))+'</script>\n'+s[i:]
open(os.path.join(S,'index.html'),'w',encoding='utf-8').write(s)
# o site (cartas, baixar, recarga) vai em site/portal e usa os arquivos do próprio jogo
import subprocess; subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'monta_portal.py'),S],check=True)
# guarda.js: a lista de versões faz cada aparelho baixar de novo só o que mudou
m={}
for d,_,fs in os.walk(S):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/')
        if p not in ('guarda.js','index.html','cubo-abertura.mp3') and not p.endswith('cubo-abertura.mp3'): m[p]=hashlib.sha1(open(os.path.join(d,f),'rb').read()).hexdigest()[:8]
g=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'guarda.js'),encoding='utf-8').read().replace('__VERSOES__',json.dumps(dict(sorted(m.items())),separators=(',',':')))
open(os.path.join(S,'guarda.js'),'w',encoding='utf-8').write(g); print('site pronto')
