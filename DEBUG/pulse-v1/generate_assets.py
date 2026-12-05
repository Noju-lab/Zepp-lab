from PIL import Image, ImageDraw
from pathlib import Path
import sys
out=Path(sys.argv[1])/'pulse'
out.mkdir(parents=True,exist_ok=True)
for i in range(6):
    im=Image.new('RGBA',(112,112))
    d=ImageDraw.Draw(im)
    ink=(98,98,98,255)
    pts=[(56,93),(16,52),(12,37),(16,24),(27,16),(40,16),(56,30),(72,16),(85,16),(96,24),(100,37),(96,52),(56,93)]
    if i==1: d.polygon(pts,fill=ink)
    else: d.line(pts,fill=ink,width=6,joint='curve')
    im.resize((28,28),Image.Resampling.LANCZOS).save(out/f'heart_{i}.png')
