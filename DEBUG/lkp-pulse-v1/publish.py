import io,json,zipfile,pathlib,time
root=pathlib.Path.cwd()
out=root/'DEBUG/install'
out.mkdir(parents=True,exist_ok=True)
def getpkg(folder):
 paths=list(folder.rglob('*.zpk'))
 if paths:return paths[0].read_bytes()
 for p in folder.rglob('*.zab'):
  with zipfile.ZipFile(p) as z:
   names=[n for n in z.namelist() if n.endswith('.zpk')]
   if names:return z.read(names[0])
 raise RuntimeError('No package in '+str(folder))
with zipfile.ZipFile(root/'STABLE/NOJU-Stealth-Pulse.zpk') as z:
 with zipfile.ZipFile(io.BytesIO(z.read('device.zip'))) as d:
  assets={n:d.read(n) for n in d.namelist() if n.startswith('assets/') and not n.endswith('/')}
assert len(assets)==33,len(assets)
for role,name in [('noju-geo-app','geo-lkp-pulse-v1'),('face','stealth-lkp-pulse-v1')]:
 raw=getpkg(root/'build'/role/'dist')
 with zipfile.ZipFile(io.BytesIO(raw)) as z,zipfile.ZipFile(out/(name+'.zpk'),'w',zipfile.ZIP_DEFLATED) as result:
  for entry in z.infolist():
   data=z.read(entry)
   if entry.filename in ('device.zip','app-side.zip'):
    b=io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(data)) as d,zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as target:
     seen=set()
     for e in d.infolist():
      blob=d.read(e)
      if e.filename=='app.json':
       cfg=json.loads(blob)
       cfg['debug']=True
       cfg['packageInfo'].update(mode='preview',timeStamp=int(time.time()),expiredTime=172800)
       blob=json.dumps(cfg,separators=(',',':')).encode()
      if role=='face' and entry.filename=='device.zip' and e.filename in assets:
       blob=assets[e.filename];seen.add(e.filename)
      target.writestr(e,blob)
     if role=='face' and entry.filename=='device.zip':
      for n in assets.keys()-seen:target.writestr(n,assets[n])
    data=b.getvalue()
   result.writestr(entry,data)
 with zipfile.ZipFile(out/(name+'.zpk')) as z:
  assert z.testzip() is None
  for part in ('device.zip','app-side.zip'):
   with zipfile.ZipFile(io.BytesIO(z.read(part))) as test:
    assert json.loads(test.read('app.json'))['packageInfo']['mode']=='preview'
  with zipfile.ZipFile(io.BytesIO(z.read('device.zip'))) as d:
   assert d.testzip() is None
   if role=='face':
    assert all(d.read(n)==b for n,b in assets.items())
   print(name,json.loads(d.read('app.json'))['app'])
