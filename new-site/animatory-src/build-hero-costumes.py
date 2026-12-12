from pathlib import Path
from PIL import Image
import html, sys
root=Path(sys.argv[1])
sources={
"chase":("anim-pawpatrol-transparent.webp","Щенячий патруль"),
"barbie":("anim-barbie-ken-transparent.webp","Барби и Кен"),
"super":("anim-superheroes3-transparent.webp","Супергерой"),
"clown":("anim-clowns-transparent.webp","Клоуны"),
"harry":("anim-harry-hermione-transparent.webp","Гарри Поттер и Гермиона"),
"sonic":("anim-sonic-transparent.webp","Соник"),
"minions":("anim-minions-transparent.webp","Миньоны"),
"pirates":("anim-pirates-transparent.webp","Пираты"),
"duet":("anim-ladybug-catnoir-transparent.webp","Леди Баг и Супер-Кот"),
"hedgehog":("anim-hedgehog-squirrel-transparent.webp","Ёжик и Белочка"),
"bears":("anim-mimimishki-transparent.webp","Ми-ми-мишки"),
}
def figure(key,cls="",lazy=True):
    fname,name=sources[key]
    path="assets/animators/transparent/"+fname
    with Image.open(root/path) as img:
        w,h=img.size
        alpha=img.getchannel("A")
        x0,y0,x1,y1=alpha.point(lambda x:255 if x>35 else 0).getbbox()
        x0,y0=max(0,x0-7),max(0,y0-7)
        x1,y1=min(w,x1+7),min(h,y1+7)
    return f'<svg class="pose {cls}" viewBox="{x0} {y0} {x1-x0} {y1-y0}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="{html.escape(name)}" focusable="false"><image href="./{path}" width="{w}" height="{h}"/></svg>'
parade=''.join(figure(k,c) for k,c in [("barbie","left-back"),("super","right-back"),("clown","left-front"),("harry","right-front"),("chase","parade-star")])
portals=''.join(f'<div class="portal {i}"><span class="portal-shape"></span>{figure(k)}<span class="portal-name">{sources[k][1]}</span></div>' for i,k in [("first","barbie"),("second","minions"),("third","pirates")])
gallery=''.join(f'<div class="focus-actor" data-character="{key}" {"" if i==0 else "hidden"}>{figure(key)}</div>' for i,key in enumerate(["sonic","minions","duet","bears"]))
gallery_buttons=''.join(f'<button type="button" class="choice-button" data-actor="{key}" aria-pressed="{str(i==0).lower()}" aria-controls="roll-stage">{title}</button>' for i,(key,title) in enumerate([("sonic","Соник"),("minions","Миньоны"),("duet","Леди Баг"),("bears","Ми-ми-мишки")]))
name_tags=['Парад героев','Сольный постер','Три портала','Дуэт крупным планом','Витрина с выбором']
keys=['parade','solo','portals','duet','showcase']
tabs=''.join(f'<button type="button" data-layout="{key}" class="layout-button" aria-pressed="{str(i==0).lower()}" aria-controls="costume-preview">{name}</button>' for i,(key,name) in enumerate(zip(keys,name_tags)))
htmlstr=Path("hero-costumes.template").read_text()
for k,v in dict(TABS=tabs,PARADE=parade,SOLO=figure("sonic"),PORTALS=portals,DUET=figure("duet"),GALLERY=gallery,GALLERY_BUTTONS=gallery_buttons).items():
    assert "@@"+k+"@@" in htmlstr
    htmlstr=htmlstr.replace("@@"+k+"@@",v)
assert "@@" not in htmlstr
(root/"hero-costumes.html").write_text(htmlstr)

