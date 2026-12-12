from PIL import Image
from pathlib import Path
import sys,json,re
root=Path(sys.argv[1])
t=root/"assets/animators/transparent"
groups={
"barbie-ken":"Барби и Кен", "chemist":"Безумный химик", "clowns":"Клоуны", "gamers":"Геймеры",
"harry-hermione":"Гарри Поттер и Гермиона", "hedgehog-squirrel":"Ёжик и Белочка", "huggy-kissy":"Хаги Ваги и Киси Миси",
"ladybug-catnoir":"Леди Баг и Супер-Кот", "lions":"Львята", "mickey-minnie":"Микки и Минни", "mimimishki":"Ми-ми-мишки",
"minions":"Миньоны", "modern-hosts":"Современные ведущие", "pawpatrol":"Щенячий патруль", "pirates":"Пираты",
"rainbow-friends":"Радужные друзья", "sonic":"Соник", "superheroes":"Супергерои"
}
specific={"sonic":"Спереди","sonic2":"Сбоку","minions":"Вдвоём","minions2":"В движении","superheroes2":"Железный человек","superheroes3":"Человек-паук","superheroes4":"Халк","superheroes5":"Два героя","superheroes6":"Крупный план","hedgehog-squirrel":"Белочка","hedgehog-squirrel2":"Ёжик","ladybug-catnoir":"Два героя","ladybug-catnoir2":"Леди Баг","ladybug-catnoir3":"Леди Баг и Бамблби"}
data=[]
for path in sorted(t.glob("anim-*-transparent.webp")):
 key=path.name.removeprefix("anim-").removesuffix("-transparent.webp")
 group=re.sub(r"\d+$","",key)
 with Image.open(path) as im:
  a=im.getchannel("A")
  left,top,right,bottom=a.point(lambda x:255 if x>35 else 0).getbbox()
  left=max(0,left-3);top=max(0,top-3);right=min(im.width,right+3);bottom=min(im.height,bottom+3)
  crop=[left,top,right-left,bottom-top]
 n=int(key[len(group):] or "1")
 data.append({"id":key,"group":group,"name":groups[group],"caption":specific.get(key,f"Фото {n}"),"src":"./"+path.relative_to(root).as_posix(),"box":crop})
assert len(data)>=30 and len(set(a["id"] for a in data))==len(data)
data.sort(key=lambda x:(x["group"] not in ["minions","sonic","pawpatrol","ladybug-catnoir"],{"minions":0,"sonic":1,"pawpatrol":2,"ladybug-catnoir":3}.get(x["group"],4),x["name"],x["id"]))
Path("costume-editor-catalog.js").write_text("window.NAF_COSTUMES="+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";\n")
print(len(data), "transparent source photos")

