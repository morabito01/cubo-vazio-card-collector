"""Cria as versões leves das cartas e molduras usadas no álbum: python3 ferramentas/minis.py <pasta do jogo>"""
import sys,os,glob,cv2
J=sys.argv[1]
for d,l in (('cartas',454),('img/molduras',500)):
    os.makedirs(f'{J}/{d}/mini',exist_ok=True)
    for f in glob.glob(f'{J}/{d}/*.webp'):
        if '-verso' in f: continue
        i=cv2.imread(f,-1); w=500 if i.shape[1]==1000 else l
        cv2.imwrite(f'{J}/{d}/mini/{os.path.basename(f)}',cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
