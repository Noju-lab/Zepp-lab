import io,json,zipfile,pathlib,shutil,time
root=pathlib.Path.cwd()
out=root/'build'
with zipfile.ZipFile(root/'SOURCE/NOJU-GEO-v1.2-source.zip') as z:
 z.extractall(out)
geo=out/'noju-geo-app'
p=geo/'page/index.js'
s=p.read_text()
s="import { ShareTypedStorage } from '@zos/storage'\nimport { home } from '@zos/router'\n"+s
s=s.replace("finish('POSIZIONE ACQUISITA')", """finish('POSIZIONE ACQUISITA')
            try {
              const store = new ShareTypedStorage('watchface-data')
              const record = JSON.stringify({v:1,t:Date.now(),lat,lon})
              const code = store.putString('noju-lkp',record)
              if (code !== 0 || store.getString('noju-lkp','') !== record) {
                set(status,'LKP NON SALVATA'); return
              }
              set(status,'LKP SALVATA')
              returnTimer = setTimeout(()=>{if(!disposed) home()},700)
            } catch (_) { set(status,'LKP NON SALVATA') }""")
s=s.replace('let displayOverride = false','let displayOverride = false, returnTimer = null')
s=s.replace('this.cleanup = () => { disposed = true; stop() }','this.cleanup = () => { disposed = true; if(returnTimer!==null)clearTimeout(returnTimer); stop() }\n    setTimeout(()=>{if(!disposed&&!active)acquire()},300)')
assert 'LKP SALVATA' in s
p.write_text(s)
cfg=json.loads((geo/'app.json').read_text())
cfg['app'].update(appId=19372694,appName='NOJU GEO LKP',version={'code':1,'name':'1.0.0'})
cfg['runtime']['apiVersion']={'compatible':'3.0.0','target':'3.0.0','minVersion':'3.0.0'}
for lang in cfg.get('i18n',{}).values():lang['appName']='NOJU GEO LKP'
(geo/'app.json').write_text(json.dumps(cfg))
face=out/'face'
(face/'watchface').mkdir(parents=True,exist_ok=True)
(face/'assets/active-2').mkdir(parents=True,exist_ok=True)
shutil.copy(root/'DEBUG/lkp-pulse-v1/watchface.js',face/'watchface/index.js')
(face/'app.js').write_text('App({onCreate(){},onDestroy(){}})')
(face/'package.json').write_text(json.dumps({'name':'noju-lkp-pulse','version':'1.0.0','private':True}))
with zipfile.ZipFile(root/'STABLE/NOJU-Stealth-Pulse.zpk') as z:
 with zipfile.ZipFile(io.BytesIO(z.read('device.zip'))) as d:
  original=json.loads(d.read('app.json'))
  for n in d.namelist():
   if n.startswith('assets/') and not n.endswith('/'):
    p=face/'assets/active-2'/n.removeprefix('assets/')
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_bytes(d.read(n))
manifest={k:v for k,v in original.items() if k not in ['packageInfo','module','platforms','designWidth','watchfacePreview']}
manifest['configVersion']='v3'
manifest['app'].update(appId=19372695,appName='NOJU LKP Pulse',version={'code':1,'name':'1.0.0'},description='Pulse with shared LKP')
manifest['runtime']['apiVersion']={'compatible':'3.0.0','target':'3.0.0','minVersion':'3.0.0'}
manifest['targets']={'active-2':{'module':original['module'],'platforms':[{'name':'active-2',**p} for p in original['platforms']],'designWidth':466}}
for lang in manifest.get('i18n',{}).values():lang['appName']='NOJU LKP Pulse'
(face/'app.json').write_text(json.dumps(manifest))
# Native graphics are already encoded; preserve them byte-for-byte in final package.
# Use ordinary placeholder PNGs only for Zeus compilation.
from PIL import Image
for p in (face/'assets/active-2').rglob('*.png'):
 if not p.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'):
  Image.new('RGB',(80,80)).save(p)
