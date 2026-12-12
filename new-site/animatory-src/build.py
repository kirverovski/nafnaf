#!/usr/bin/env python3
"""Build standalone, server-rendered, crawl-compatible pages for the Sochi service area."""
from pathlib import Path
import argparse, csv, html, json, re, shutil
from urllib.parse import urlparse

src = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--out", type=Path, required=True, help="directory with the existing assets/ from the redesign")
parser.add_argument("--origin", required=True, help="HTTPS origin serving the generated pages, without a path")
parser.add_argument("--home", required=True, help="absolute address of the approved homepage")
parser.add_argument("--adler", default="adler.html", choices=["index.html", "adler.html"])
parser.add_argument("--indexable", action="store_true", help="explicit production flag; public launch only")
args = parser.parse_args()
out = args.out.resolve()
origin = args.origin.rstrip("/")
assert urlparse(origin).scheme == "https" and urlparse(origin).path == ""
assert urlparse(args.home).scheme == "https"
assert not args.indexable or origin == "https://nafnafiki.ru", "Never allow preview indexing"
template = (src / "template.html").read_text()
E = lambda s: html.escape(s, quote=True)
groups = {"center":"Центральный район","khosta":"Хостинский район","adler":"Адлерский район","laz":"Лазаревский район"}
rows = []
keys = "group slug name loc lead tip question answer example".split()
for line in csv.reader((src / "areas.tsv").open(), delimiter="\t"):
    assert len(line) == len(keys), line
    item = dict(zip(keys, line))
    assert re.fullmatch(r"[a-z0-9-]+",item["slug"])
    item["path"] = args.adler if item["slug"] == "adler" else f"animatory/{item['slug']}.html"
    rows.append(item)
assert len(rows) == 31 and len({r["path"] for r in rows}) == len(rows)
variants = {key: [r for r in rows if r["group"] == key] for key in groups}
assert all(items[0]["name"]==groups[key] for key,items in variants.items())
imagepath = "assets/animators/originals/anim-superheroes.webp"

def absolute(path):
    if path == "index.html":return origin+"/"
    return origin+"/"+path

def json_script(obj):
    j=json.dumps(obj,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")
    return '<script type="application/ld+json">'+j+"</script>"

def seo(title,desc,url,structured,theme='#003e24'):
    image = absolute(imagepath)
    robots = "index,follow,max-image-preview:large" if args.indexable else "noindex,nofollow"
    return "\n".join([
        f'<meta name="robots" content="{robots}"><meta name="site-version" content="naf-sochi-regional-v14"><meta name="theme-color" content="{theme}">',
        f'<title>{E(title)}</title><meta name="description" content="{E(desc)}">',
        f'<link rel="canonical" href="{E(url)}">',
        '<meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Нафнафики">',
        f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">',
        f'<meta property="og:url" content="{E(url)}"><meta property="og:image" content="{E(image)}">',
        '<meta property="og:image:type" content="image/webp"><meta property="og:image:width" content="1280"><meta property="og:image:height" content="720"><meta property="og:image:alt" content="Костюмы супергероев агентства «Нафнафики»">',
        f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}"><meta name="twitter:image" content="{E(image)}">',
        json_script(structured)
    ])

def crumbs(items):
    return {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":label,"item":url} for i,(label,url) in enumerate(items)]}

def place_links(row,root):
    its=variants[row["group"]]
    is_parent=its[0]["slug"]==row["slug"]
    title = "Выберите микрорайон или посёлок" if is_parent else "Куда ещё выезжаем"
    links = []
    for r in its:
        if r==row:
            continue
        links.append(f'<li><a href="{root}{r["path"]}">{E(r["name"])}</a></li>')
    return f'''<nav class="regional-links" aria-label="Ближайшие районы и посёлки"><h3>{title}</h3>
<ul class="adler-zone-list">{"".join(links)}</ul>
<a class="region-hub-link" href="{root}rayony.html">Все районы Большого Сочи</a></nav>'''

# A different local emphasis is reflected visibly, in the description tag and in service metadata.
for r in rows:
    root = "../" if "/" in r["path"] else "./"
    url = absolute(r["path"])
    title = f"Аниматоры на день рождения {r['loc']} от 4 500 ₽ | Нафнафики"
    lead_meta = {"roza-khutor":"Выезд в Роза Долину и Горную Олимпийскую деревню согласуем по адресу", "solokhaul":"Подберём программу для гостевого дома или двора и уточним выезд"}.get(r["slug"], r["tip"].split(". ")[0].rstrip("."))
    desc = f"Детские аниматоры {r['loc']} от 4 500 ₽. Герои, фото и пакеты «Нафнафиков». {lead_meta}."
    graph={"@context":"https://schema.org","@graph":[
        {"@type":"Service","name":f"Аниматоры на день рождения {r['loc']}","serviceType":"Выездная организация детских праздников","url":url,"description":desc,
         "areaServed":{"@type":"Place","name":r["name"]+", Сочи"},
         "provider":{"@type":"Organization","name":"Нафнафики","url":"https://nafnafiki.ru/","telephone":"+79098261926"}},
         crumbs([("Главная",args.home),("Аниматоры по районам",absolute("rayony.html")),(r["name"],url)])
    ]}
    settings={"SEO":seo(title,desc,url,graph,theme="#906dff"),"ASSET":root+"assets/","ROOT":root,"HOME":E(args.home),"HUB":root+"rayony.html",
              "NAME":E(r["name"]),"LOC":E(r["loc"]),"LEAD":E(r["lead"]),"BADGE":E(r["name"].upper()+" · СОЧИ"),
              "REGIONAL_LINKS":place_links(r,root),"LOCAL_TIP":E(r["tip"]),"EXAMPLE":E(r["example"]),
              "FAQ_Q":E(r["question"]),"FAQ_A":E(r["answer"])}
    page=re.sub(r'\{\{([A-Z_]+)\}\}',lambda m:settings[m[1]],template)
    assert "{{" not in page and page.count('class="character-card')==19 and 'id="gallery"' not in page
    assert "ВЫЕЗД ПО АДЛЕРУ" not in page
    dest=out/r["path"]
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(page)

summary=[]
for group, name in groups.items():
    first,*items=variants[group]
    cards=''.join(f'<li><a href="./{r["path"]}">{E(r["name"])}<span aria-hidden="true">↗</span></a></li>' for r in items)
    summary.append(f'<section class="area-group" id="{group}"><h2><a href="./{first["path"]}">{E(name)}</a></h2><ul>{cards}</ul></section>')
url=absolute("rayony.html")
title="Аниматоры на детский праздник по районам Сочи | Нафнафики"
desc="Аниматоры «Нафнафики» с выездом по Большому Сочи. Выберите район или посёлок, посмотрите костюмы, программы и условия выезда."
graph={"@context":"https://schema.org","@graph":[{"@type":"CollectionPage","name":title,"description":desc,"url":url,"mainEntity":{"@type":"ItemList","itemListElement":[{"@type":"ListItem","position":i+1,"name":r["name"],"url":absolute(r["path"])} for i,r in enumerate(rows)]}},crumbs([("Главная",args.home),("Аниматоры по районам",url)])]}
hub=(src/"rayony-template.html").read_text()
hub_settings={"SEO":seo(title,desc,url,graph),"SUMMARY":"\n".join(summary),"ADLER":args.adler,
              "NUM":str(len(rows)),"PALETTE":'' if args.indexable else '<a class="quiet" href="./hero-colors.html">Сравнить палитры первого экрана</a>'}
if not args.indexable:
    for route,label in (("banana-palettes.html","Фоны по референсу Banana Show"),("party-builder.html","Конструктор праздника"),("hero-costumes.html","Пять парадов героев"),("costume-editor.html","Редактор костюмов")):
        if (out / route).is_file():
            hub_settings["PALETTE"]+=f'<a class="quiet" href="./{route}">{label}</a>'
hub=re.sub(r'\{\{([A-Z_]+)\}\}',lambda m:hub_settings[m[1]],hub)
(out/"rayony.html").write_text(hub)
for name in ("animatory.css","animatory.js","hero-colors.html"):
    if name=="hero-colors.html" and args.indexable:continue
    dest=(out/name)
    if dest!=src/name:
        if name=="hero-colors.html" and args.adler!="index.html":
            dest.write_text((src/name).read_text().replace('href="./"',f'href="./{args.adler}"'))
        else:shutil.copy2(src/name,dest)

if args.indexable:
    urls=[absolute(r["path"]) for r in rows]+[absolute("rayony.html")]
    (out/"area-sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"\n".join(f"  <url><loc>{E(url)}</loc></url>" for url in urls)+"\n</urlset>\n")
print(f"{len(rows)} regional pages + directory + {0 if args.indexable else 1} palette page. {'Indexable' if args.indexable else 'Noindex'}: {origin}")
