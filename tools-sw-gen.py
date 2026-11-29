# יוצר את sw.js עם רשימת כל קובצי האתר וגרסה חדשה (להרצה לפני כל פרסום)
import os, time, json
files=['./','index.html','manifest.webmanifest','css/app.css']
for root,_,fs in os.walk('js'):
    files += [os.path.join(root,f) for f in sorted(fs) if f.endswith('.js')]
files += ['icons/'+f for f in sorted(os.listdir('icons')) if f.endswith('.png')]
ver=time.strftime('%Y%m%d%H%M%S')
sw=open('sw.template.js').read().replace('__VERSION__',ver).replace('__FILES__',json.dumps(files,ensure_ascii=False,indent=1))
open('sw.js','w').write(sw)
print('sw.js version',ver,len(files),'files')
