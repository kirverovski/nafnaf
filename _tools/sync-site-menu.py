#!/usr/bin/env python3
"""Synchronize the owner-approved menu without changing page-specific controllers.
Canonical source: _tools/approved-site-menu.html and _tools/approved-site-menu.css.
Run from repo root: python _tools/sync-site-menu.py [--check]
"""
from pathlib import Path
import argparse, json, re, sys
root=Path(__file__).resolve().parents[1]
html=(root/'_tools/approved-site-menu.html').read_text().strip()
css=(root/'_tools/approved-site-menu.css').read_text().rstrip()+'\n'
assert html.count('nf-nav-info-tile')==5 and html.count('nf-nav-home')==1
assert html.index('nf-nav-season')<html.index('nf-nav-gallery')<html.index('nf-nav-quick')
assert html.count('data-nf-menu-version="2026-12-28"')==1
block=''' // BEGIN APPROVED MENU — generated from _tools/approved-site-menu.html
 const approvedMenuMarkup = '''+json.dumps(html,ensure_ascii=False)+''';
 const approvedMenuTemplate=document.createElement("template");
 approvedMenuTemplate.innerHTML=approvedMenuMarkup;
 const approvedMenuNode=approvedMenuTemplate.content.firstElementChild;
 let sheet=document.getElementById("site-menu");
 if(!sheet){sheet=approvedMenuNode;document.body.append(sheet);}
 else if(sheet.dataset.nfMenuVersion!=="2026-12-28"){
  const searchTrigger=sheet.querySelector(".nf-nav-scroll > .nfq-menu");
  sheet.replaceChildren(...approvedMenuNode.childNodes);
  if(searchTrigger)sheet.querySelector(".nf-nav-scroll")?.prepend(searchTrigger);
  sheet.classList.add("menu-sheet","nf-site-menu");
  sheet.setAttribute("aria-labelledby","nf-menu-heading");
  sheet.dataset.nfMenuVersion="2026-12-28";
 }
 // END APPROVED MENU
'''
js_files=['assets/animator-landing/menu.js','assets/bubble-landing/menu.js','glavnaya-assets/assets/naf-site-menu-v58.js']
css_files=['assets/animator-landing/menu.css','glavnaya-assets/assets/naf-site-menu-v58.css']
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args()
bad=[]
def save(path,new):
 old=path.read_text()
 if old==new:return
 if args.check:bad.append(str(path.relative_to(root)))
 else:path.write_text(new)
for f in js_files:
 p=root/f;s=p.read_text()
 if ' // BEGIN APPROVED MENU' in s:
  s,n=re.subn(r' // BEGIN APPROVED MENU[^\n]*\n.*? // END APPROVED MENU\n',lambda _:block,s,count=1,flags=re.S)
 else:
  s,n=re.subn(r' const sheet=document.getElementById\("site-menu"\)[^\n]*\n',lambda _:block,s,count=1)
 assert n==1,f
 save(p,s)
for f in css_files:
 p=root/f;s=p.read_text()
 s,n=re.subn(r'/\* BEGIN APPROVED MENU[^\n]*\n.*?/\* END APPROVED MENU \*/\n',lambda _: '/* BEGIN APPROVED MENU 2026-12-28 */\n'+css+'/* END APPROVED MENU */\n',s,flags=re.S,count=1)
 assert n==1,f
 save(p,s)
# Homepage remains a valid static menu before JS and is identical to canonical.
p=root/'index.html';s=p.read_text()
s,n=re.subn(r'<dialog class="menu-sheet nf-site-menu" id="site-menu".*?</dialog>',lambda _:html,s,count=1,flags=re.S);assert n==1
save(p,s)
if bad:print("Drift:",", ".join(bad));sys.exit(1)
print("Approved menu synchronized:",len(js_files),"controllers,",len(css_files),"styles, homepage")
