from pathlib import Path
import json, subprocess, zipfile, hashlib
from html.parser import HTMLParser
root=Path(__file__).resolve().parents[1]
class Parser(HTMLParser):
 def __init__(self):super().__init__();self.keys=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if 'data-cms-field' in d:self.keys.append(d['data-cms-field'])
p=Parser();p.feed((root/'index.html').read_text());catalog=json.loads((root/'cms/catalog.js').read_text().split('=',1)[1].rstrip(';\n'));keys=[f['key'] for page in catalog for f in page['fields']];assert len(keys)==len(set(keys));assert sorted(keys)==sorted(p.keys);print('PASS catalog mapping:',len(keys),'fields')
for f in root.glob('cms/*.js'):subprocess.run(['node','--check',str(f)],check=True)
print('PASS CMS JavaScript syntax')
source=root.parent/'Parish_Dynamic_CMS_V1.zip'
if source.exists():
 with zipfile.ZipFile(source) as z:
  for n in z.namelist():
   if n.endswith('/'):continue
   assert (root/n).is_file(),n
   if n.lower().endswith(('.png','.jpg','.jpeg','.webp','.svg')):assert (root/n).read_bytes()==z.read(n),n
 print('PASS all V1 files retained; original image bytes unchanged')
