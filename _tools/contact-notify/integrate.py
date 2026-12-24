#!/usr/bin/env python3
"""Prepare only a verified sitemap's public pages for the separately created gateway."""
import argparse, json, re, sys, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

SCRIPT = '/assets/naf-contact/notify.js'
HOSTS = {'nafnafiki.ru','www.nafnafiki.ru'}
ENDPOINT = re.compile(r'https://[a-z0-9.-]+\.apigw\.yandexcloud\.net/contact-events\Z')
TAG = re.compile(r'<script defer src="/assets/naf-contact/notify\.js" data-endpoint="([^\"]+)"></script>')
CSP = re.compile(r'(<meta\b[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*content=")([^"]*)(")',re.I)
SAFE_PATH = re.compile(r'/(?:[a-z0-9][a-z0-9_.-]*/)*[a-z0-9_.-]*\Z')

def inventory(root):
    pages = {}
    for node in ET.parse(root/'sitemap.xml').getroot().findall('.//{*}loc'):
        u=urlsplit(node.text or '')
        if u.scheme!='https' or u.netloc not in HOSTS or u.query or u.fragment or not SAFE_PATH.fullmatch(u.path or '/'):
            raise ValueError('Unexpected public sitemap location')
        p=u.path or '/'; segments=p.split('/')
        if any(s in ('.','..') for s in segments) or any(s.startswith(('_','preview-')) for s in segments) or p in ('/admin.html',):
            raise ValueError('Non-public location in sitemap')
        file=root/(p.lstrip('/')+'index.html' if p.endswith('/') else p.lstrip('/'))
        if not file.is_file() or file.is_symlink() or not file.resolve().is_relative_to(root.resolve()) or file.suffix != '.html':
            raise ValueError(f'No safe HTML for {p}')
        pages[p]=file
    if not pages: raise ValueError('Empty sitemap')
    return pages

def patch(text, endpoint):
    existing=TAG.findall(text)
    if existing and existing!=[endpoint]: raise ValueError('Existing contact tag differs or appears more than once')
    if SCRIPT in text and not existing: raise ValueError('Unexpected existing contact script tag')
    if not existing:
        text,n=re.subn(r'</head>',lambda m:f'<script defer src="{SCRIPT}" data-endpoint="{endpoint}"></script>'+m.group(),text,count=1,flags=re.I)
        if n!=1: raise ValueError('Missing head')
    def csp(m):
        parts=m.group(2).split(';'); updated=False
        for i,p in enumerate(parts):
            t=p.split()
            if t and t[0].lower()=='connect-src':
                if endpoint not in t[1:]: parts[i]=p+' '+endpoint
                updated=True
        if not updated: parts.append(' connect-src '+endpoint+" 'self'")
        return m.group(1)+';'.join(parts)+m.group(3)
    text,n=CSP.subn(csp,text)
    if re.search(r'http-equiv=["\']Content-Security-Policy["\']',text,re.I) and not n: raise ValueError('Unsupported CSP syntax; review manually')
    return text

def run(root, endpoint, apply=False, manifest=None):
    if not ENDPOINT.fullmatch(endpoint): raise ValueError('Expected HTTPS Yandex Cloud API Gateway /contact-events URL')
    pages=inventory(root); edits={}; csp_count=0; aliases=set(pages)
    for path,file in pages.items():
        raw=file.read_bytes(); text=raw.decode('utf-8'); result=patch(text,endpoint).encode('utf-8')
        if result!=raw: edits[file]=result
        if CSP.search(text): csp_count+=1
        if path.endswith('/'): aliases.add(path+'index.html')
    if apply:
        for file,data in edits.items(): file.write_bytes(data)
        if manifest:
            manifest.write_text(json.dumps(sorted(aliases),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'Pages={len(pages)} CSP={csp_count} changed={len(edits)} (apply={apply})')
    return len(pages),len(edits)

if __name__=='__main__':
    a=argparse.ArgumentParser(); a.add_argument('--root',type=Path,default=Path('.')); a.add_argument('--endpoint',required=True); a.add_argument('--apply',action='store_true'); a.add_argument('--manifest',type=Path)
    args=a.parse_args(); run(args.root,args.endpoint,args.apply,args.manifest)
