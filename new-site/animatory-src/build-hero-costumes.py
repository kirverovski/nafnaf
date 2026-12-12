from pathlib import Path
from PIL import Image
import html, sys
root=Path(sys.argv[1])
# Each actor is an untouched photo in its own rendered layer. Only the framing changes.
# x center, y of the top of the opaque silhouette, width of the opaque silhouette.
SCENES=[
 ("patrol","Патруль в центре", "Чейз доминирует в кадре, а яркие лица на втором плане видны выше его плеч. По краям два отдельных костюма.",
  ("#ffe7c0","#ff89e3"), [
   ("modern-hosts",173,106,223),("superheroes2",608,96,272),
   ("clowns2",67,224,217),("gamers2",703,234,244),("pawpatrol",380,24,342)]),
 ("sonic","Соник в движении","Соник на переднем плане, вокруг него герои игр и ведущие. Лица идут по диагонали, а не по одной линии.",
  ("#ceefff","#66afff"), [
   ("rainbow-friends",175,107,300),("huggy-kissy",629,112,312),
   ("modern-hosts2",101,263,210),("gamers",680,301,220),("sonic",375,12,357)]),
 ("minions","Миньоны впереди","Два Миньона крупно в центре, рядом клоун и лесные персонажи. В одном кадре несколько разных образов.",
  ("#fff4b1","#ffc783"), [
   ("hedgehog-squirrel2",137,94,215),("clowns2",606,102,218),
   ("hedgehog-squirrel",66,225,222),("lions2",706,216,240),("minions2",382,40,455)]),
 ("super-team","Команда супергероев","Леди Баг и Супер-Кот остаются вместе в центре. Халк, Железный человек и Человек-паук образуют отдельные слои вокруг пары.",
  ("#ffd4da","#ff689c"), [
   ("superheroes2",58,78,238),("superheroes4",641,109,343),
   ("superheroes3",96,255,270),("ladybug-catnoir",393,29,486)]),
 ("magic","Сказочная команда","В центре Гарри и Гермиона, сзади Барби и пираты, у края кадра клоун и Львёнок. Костюмы читаются по цветам и силуэтам.",
  ("#ffe5f1","#ee8df4"), [
   ("barbie-ken",183,112,293),("pirates2",616,126,287),
   ("lions",68,232,218),("clowns",696,237,230),("harry-hermione",388,20,418)]),
]
LABEL={
"pawpatrol":"Чейз","modern-hosts":"Современная ведущая","modern-hosts2":"Современный ведущий","superheroes2":"Железный человек","clowns2":"Клоун","clowns":"Клоун","gamers2":"Ведущая в игровом костюме","gamers":"Ведущая в игровом костюме","rainbow-friends":"Радужные друзья","huggy-kissy":"Хаги Ваги и Киси Миси","sonic":"Соник","hedgehog-squirrel2":"Ёжик","hedgehog-squirrel":"Белочка","lions2":"Львица","lions":"Львёнок","minions2":"Миньоны","superheroes4":"Халк","superheroes3":"Человек-паук","ladybug-catnoir":"Леди Баг и Супер-Кот","barbie-ken":"Барби и Кен","pirates2":"Пираты","harry-hermione":"Гарри Поттер и Гермиона"}
cache={}
def cutout(key, cx, y, sw, hero=False):
    fname="anim-"+key+"-transparent.webp"
    path="assets/animators/transparent/"+fname
    if key not in cache:
        with Image.open(root/path) as img:
            cache[key]=(*img.size,*img.getchannel("A").point(lambda x:255 if x>35 else 0).getbbox())
    w,h,left,top,right,bottom=cache[key]
    scale=sw/(right-left)
    return (f'<g class="parade-layer{" lead-costume" if hero else ""}" transform="translate({cx-sw/2:g} {y}) scale({scale:.6f})">'
            f'<image href="./{path}" width="{w}" height="{h}" x="{-left}" y="{-top}"/></g>')
def layout(i, row):
    key,name,desc,(core,edge),poses=row
    actors=", ".join(LABEL[k] for k,*_ in poses)
    art="".join(cutout(*item,hero=j==len(poses)-1) for j,item in enumerate(poses))
    gradient=f'<defs><radialGradient id="glow-{key}" cx="51%" cy="47%" rx="60%" r="62%"><stop stop-color="{core}" stop-opacity=".95"/><stop offset=".43" stop-color="{edge}" stop-opacity=".64"/><stop offset="1" stop-color="{edge}" stop-opacity="0"/></radialGradient></defs>'
    return (f'<div class="costume-scene parade-scene" data-scene="{key}" {"hidden" if i else ""}>'
      f'<svg class="parade-artwork" viewBox="0 0 760 550" role="img" aria-labelledby="cast-{key}" focusable="false"><title id="cast-{key}">{html.escape(actors)}</title>{gradient}'
      f'<ellipse cx="380" cy="301" rx="395" ry="291" fill="url(#glow-{key})"/>'
      '<path d="M92 148l5.8 15 15.2 5-15.2 4.7L92 188l-4.9-15.3L72 168l15.1-5L92 148Zm556-44 4 11 11 3-11 3-4 11-3-11-11-3 11-3 3-11Z" fill="#fff3de" opacity=".8"/>'
      f'{art}</svg></div>')
def minions_studio():
    poses=[
      ("hedgehog-squirrel2",133,53,243),
      ("clowns2",608,75,252),
      ("lions2",98,250,242),
      ("modern-hosts",681,244,221),
      ("minions",381,24,515),
    ]
    layers="".join(cutout(*item,hero=j==4) for j,item in enumerate(poses))
    return f'''<svg class="parade-artwork studio-scene" viewBox="0 0 760 550" role="img" aria-labelledby="cast-minions-studio" focusable="false">
     <title id="cast-minions-studio">Двое Миньонов на переднем плане, Ёжик, клоун, Львица и ведущая вокруг</title>
     <defs>
      <radialGradient id="studio-back" cx="50%" cy="54%" r="62%"><stop stop-color="#ffe4c5" stop-opacity=".85"/><stop offset=".37" stop-color="#f8a6da" stop-opacity=".78"/><stop offset=".78" stop-color="#c475ff" stop-opacity=".52"/><stop offset="1" stop-color="#906dff" stop-opacity="0"/></radialGradient>
      <radialGradient id="studio-edge" cx="48%" cy="58%" r="74%"><stop offset=".62" stop-color="#906dff" stop-opacity="0"/><stop offset="1" stop-color="#6039c8" stop-opacity=".2"/></radialGradient>
     </defs>
     <rect width="760" height="550" fill="url(#studio-back)"/>
     <rect width="760" height="550" fill="url(#studio-edge)"/>
     {layers}
    </svg>'''
def scene(i,row):
    regular=layout(i,row)
    if row[0]!="minions":return regular
    original=regular[regular.index("<svg"):regular.rindex("</div>")]
    return '<div class="costume-scene parade-scene" data-scene="minions" hidden><div class="studio-layout" data-polish="new">'+minions_studio()+'</div><div class="studio-layout" data-polish="previous" hidden>'+original+'</div></div>'

tabs="".join(f'<button type="button" class="layout-button" data-layout="{key}" aria-pressed="{str(i==0).lower()}" aria-controls="costume-preview">{name}</button>' for i,(key,name,*_) in enumerate(SCENES))
s=Path("hero-costumes.template").read_text()
assert s.count("@@TABS@@")==s.count("@@PARADES@@")==1
s=s.replace("@@TABS@@",tabs).replace("@@PARADES@@","".join(scene(i,row) for i,row in enumerate(SCENES)))
(root/"hero-costumes.html").write_text(s)

