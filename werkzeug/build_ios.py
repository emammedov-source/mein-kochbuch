# Baut die iPhone-Version (installierbare Web-App) nach ../web/
# Original-Kochbuch + Android-Erweiterung (addon/) + iPhone-Brücke (ios.js). Ändert keine Quellen.
import os,sys,subprocess,shutil,json,hashlib
from PIL import Image
K='/mnt/project-files/kochbuch'; HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../web')
ADD=K+'/android/projekt/addon'
if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(OUT+'/img')
subprocess.run([sys.executable,K+'/android/projekt/build_web.py',OUT+'/index.html'],check=True)
h=open(OUT+'/index.html').read()
pre=open(ADD+'/pre.js').read(); assert h.count(pre)==1
h=h.replace(pre,open(HERE+'/ios.js').read()+'\n'+pre)
h=h.replace('z. B. in Google Drive oder schick sie dir selbst','z. B. in iCloud Drive („In Dateien sichern“) oder schick sie dir selbst')
head='''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" href="icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Kochbuch">
'''
assert '<meta charset="utf-8">' in h
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+head,1)
open(OUT+'/index.html','w').write(h)
files=['./','./index.html','./manifest.webmanifest','./icons/apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png']
for f in sorted(os.listdir(K+'/img')):
    if f.endswith('.jpg'): shutil.copy(K+'/img/'+f,OUT+'/img/'+f); files.append('./img/'+f)
os.makedirs(OUT+'/icons')
ic=Image.open(K+'/android/app-icon.png').convert('RGBA')
bg=Image.new('RGBA',ic.size,(14,14,12,255)); bg.alpha_composite(ic); bg=bg.convert('RGB')  # iOS: kein transparenter Rand
for n,s in [('apple-touch-icon',180),('icon-192',192),('icon-512',512)]: bg.resize((s,s),Image.LANCZOS).save(f'{OUT}/icons/{n}.png',optimize=True)
json.dump({"name":"Mein Kochbuch","short_name":"Kochbuch","lang":"de","start_url":"./index.html","scope":"./","display":"standalone",
 "background_color":"#0E0E0C","theme_color":"#0E0E0C","orientation":"portrait",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png"}]},
 open(OUT+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
ver=hashlib.sha1(h.encode()+json.dumps(files).encode()).hexdigest()[:10]
sw=open(HERE+'/sw.template.js').read().replace('__VERSION__',ver).replace('__FILES__',json.dumps(files))
open(OUT+'/sw.js','w').write(sw)
open(OUT+'/.nojekyll','w').write('')
print('iPhone-Version gebaut:',OUT,'Version',ver,len(files),'Dateien')
