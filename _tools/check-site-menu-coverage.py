#!/usr/bin/env python3
"""Verify canonical indexed pages use one of the approved menu entry points."""
from pathlib import Path
from urllib.parse import urlparse
from collections import Counter
import xml.etree.ElementTree as ET
import re, subprocess, sys
root=Path(__file__).resolve().parents[1]
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[p.text for p in ET.parse(root/'sitemap.xml').findall('s:url/s:loc',ns)]
assert len(urls)==len(set(urls)), "duplicates in sitemap"
count=Counter();errors=[]
for url in urls:
 path=urlparse(url).path.lstrip('/') or 'index.html'
 if path.endswith('/'):path+='index.html'
 p=root/path
 if not p.is_file():errors.append(f"{path}: missing");continue
 s=p.read_text(encoding='utf-8')
 if re.search(r'<script[^>]+src="[^"]*assets/bubble-landing/menu\.js(?:\?|")',s):count['bubble']+=1
 elif re.search(r'<script[^>]+src="[^"]*assets/animator-landing/menu\.js(?:\?|")',s):count['shared']+=1
 elif re.search(r'<script[^>]+src="[^"]*glavnaya-assets/assets/naf-site-menu-v58\.js(?:\?|")',s):count['home']+=1
 elif re.search(r'<script[^>]+src="[^"]*assets/newyear-2027/newyear\.js(?:\?|")',s):
  if '/assets/animator-landing/menu.js?' in (root/'assets/newyear-2027/newyear.js').read_text():count['holiday']+=1
  else:errors.append(f"{path}: holiday loader missing")
 else:errors.append(f"{path}: no approved menu controller")
if errors:print(*errors,sep='\n');sys.exit(1)
subprocess.run([sys.executable,str(root/'_tools/sync-site-menu.py'),'--check'],check=True)
print('Coverage:',sum(count.values()),'of',len(urls),dict(count))
