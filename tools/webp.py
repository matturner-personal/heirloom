# webp.py <folder of svg> <folder for webp> : draws each SVG in Chrome and saves it as .webp
import sys,glob,os,io,re
from playwright.sync_api import sync_playwright
from PIL import Image
src,dst=sys.argv[1:3];os.makedirs(dst,exist_ok=True);small=('tvar-',)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1700,'height':1300})
    for f in sorted(glob.glob(src+'/*.svg')):
        s=open(f,encoding='utf8').read();n=os.path.basename(f)[:-4];g.set_content('<style>body{margin:0}body>svg{display:block}</style>'+s);im=Image.open(io.BytesIO(g.locator('body>svg').first.screenshot())).convert('RGB')
        if n.startswith(small): im=im.resize((240,240))
        elif max(im.size)>1300 and n!='uvod': im.thumbnail((1200,1200))
        im.save(f'{dst}/{n}.webp',quality=82 if n.startswith(small) else 76,method=6)
    b.close()
print(len(os.listdir(dst)),'pictures',sum(os.path.getsize(dst+'/'+x) for x in os.listdir(dst))//1024,'KB')
