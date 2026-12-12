from pathlib import Path
import json,re,csv,argparse
args=argparse.ArgumentParser()
args.add_argument("--landing",type=Path,required=True,help="generated landing page with costume data; use adler.html or a preview index.html")
args.add_argument("--areas",type=Path,required=True,help="areas.tsv")
args.add_argument("--out",type=Path,required=True,help="output party-catalog.js")
opts=args.parse_args()
root=opts.landing.resolve().parent
raw=opts.landing.read_text()
costumes=json.loads(re.search('id="costume-data">(.*?)</script>',raw,re.S)[1])
items=[]
for key,entry in costumes.items():
    prices=[int(re.sub(r"\D","",match.group(1))) for p in entry["price"] if (match:=re.search(r"(\d[\d\s]*)\s*₽",p))]
    numbers=[int(x) for x in re.findall(r"\d+",entry["age"])]
    photo=entry["photos"][0]
    items.append(dict(id=key,kind="anim",name=entry["name"],price=prices[0] if prices else None,duo=prices[1] if len(prices)>1 else None,start=bool(prices),age=entry["age"],minAge=numbers[0] if numbers else 0,maxAge=numbers[1] if len(numbers)>1 else None,duration=entry["duration"],image=photo["src"],original=photo["original"]))
def append(kind, ident, name, price, start=False, age="", duration="", asset=None, desc=None):
    years=[int(x) for x in re.findall(r"\d+",age)]
    items.append(dict(id=ident,kind=kind,name=name,price=price,start=start,age=age,minAge=years[0] if years else 0,maxAge=None,duration=duration,image=f"./assets/media/images/{asset}" if asset else None,original=True,detail=desc))
for row in [
    ("bubbles","Шоу мыльных пузырей",6000,False,"0+","30–40 мин","show-bubbles.webp"),
    ("cryo","Крио-шоу",7000,True,"0+","40 мин","show-cryo.webp"),
    ("paper","Бумажное шоу",11000,True,"0+","30–40 мин","show-paper.webp"),
    ("magic","Школа мини-фокусов",5500,False,"5+","30–40 мин","show-magic.webp"),
    ("bumblebee","Трансформеры: Миссия Бамблби",11000,False,"4+","1 час","show-bumblebee.webp"),
    ("mafia","Мафия",5000,False,"7+","1 час",None,"От 6 участников"),
    ("foam","Пенное шоу",9000,True,"0+","1 час"),
    ("neon","Неоновое шоу",17000,False,"0+","40 мин"),
    ("neon-bubbles","Неоновое шоу с мыльными пузырями",25000,False,"0+","90 мин")
]:append("show",*row)
for row in [
    ("slime","Мастер-класс по слаймам",9000,True,"","1 час","cat-masters.webp"),
    ("plaster","Мастер-класс по росписи фигурок",8000,True,"","1 час","cat-masters.webp"),
    ("watercolor","Мастер-класс по акварели",7000,True,"","1 час","cat-masters.webp"),
    ("quest","Квест по выбранной тематике",None,False,"","",None,"Согласуем программу по возрасту и площадке")
]:append("activity",*row)
for row in [
    ("photozone","Фотозона",15000,True,"","",None,"Стоимость зависит от темы и размера"),
    ("photographer","Фотограф",None,False,"","",None,"Ставка зависит от длительности съёмки"),
    ("videographer","Видеограф",3500,True),
    ("sweet","Сладкий стол",3000,True),
    ("cake","Торт на заказ",2500,True),
    ("garland","Гирлянда из шаров",None,False,"","",None,"От 1 500 ₽ за метр; нужно уточнить длину"),
    ("decor","Оформление зала",10000,True),
    ("cotton","Сладкая вата",5500,True),
    ("popcorn","Попкорн",6500,True)
]:append("extras",*row)
packs=[
dict(id="pack-standard",kind="pack",name="Стандарт",price=10990,old=14300,detail="1 аниматор на 2 часа, аквагрим, фигурки из шаров и вынос торта."),
dict(id="pack-super",kind="pack",name="Супер",price=17990,old=23400,detail="2 аниматора на 2 часа, мыльное или химическое шоу, шар-сюрприз."),
dict(id="pack-mega",kind="pack",name="Мега Пати",price=33990,old=44200,detail="2 аниматора на 2 часа, бумажное шоу (20 кг), дым-машина и пушка.")
]
def fee(slug,group):
    # Illustrative brackets ONLY. Not public or approved rates.
    if slug=="sochi-center":return 0
    if slug=="roza-khutor":return 3000
    if slug in {"esto-sadok","krasnaya-polyana","solokhaul","lazarevskoye","golovinka","yakornaya-shchel","lazarevskiy-rayon"}:return 2500
    if group=="laz" or slug in {"malyy-akhun","chkalovskiy","kudepsta","blinovo"}:return 1500
    return 700
areas=[]
with opts.areas.open() as f:
    for row in csv.reader(f,delimiter="\t"):
        group,slug,name=row[:3]
        areas.append(dict(slug=slug,name=name,group=group,exampleFee=fee(slug,group)))
assert len(areas)==31
assert len({i["id"] for i in items+packs})==len(items+packs)
assert all((root/i["image"]).is_file() for i in items if i["image"])
opts.out.write_text("/* Catalog data adapted from nafnafiki.ru. Example travel fees are not tariffs. */\nconst PARTY_CATALOG = "+json.dumps(dict(items=items,packs=packs,areas=areas),ensure_ascii=False,indent=1)+";\n")

