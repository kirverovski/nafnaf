import re
import urllib.parse
import urllib.request

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/120"}

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
TL_RE = re.compile(r"t\.me/[A-Za-z0-9_]+")
WA_RE = re.compile(r"wa\.me/\d+|whatsapp://send\?phone=\d+")
VK_RE = re.compile(r"vk\.com/[A-Za-z0-9_.]+")
IG_RE = re.compile(r"instagram\.com/[A-Za-z0-9_.]+")
TEL_RE = re.compile(r"tel:\+?[0-9()\-\s]+")

TARGETS = {
    "VANANA PARK": ["vanana", "ванана"],
    "Crazy hall": ["crazyhall", "crazy-hall", "crazy hall"],
    "Боулинг": ["bowling", "боулинг"],
    "Кинотеатр KINOSET": ["kinoset", "киносет"],
    "GYM KIDS": ["gymkids", "gym kids"],
    "ТРЦ Олимп / Мика Авто": ["olymp", "trc-olymp", "мика"],
}

QUERIES = [
    "ванана парк сочи олимп",
    "vanana park sochi",
    "crazy hall сочи батут",
    "боулинг сочи олимп транспортная",
    "киносет сочи олимп",
    "gymkids сочи олимп контакты",
    "мика авто сочи олимп",
]

SEARCH_HTML = "https://html.duckduckgo.com/html/?q="


def harvest(text):
    found = set()
    for regex in (EMAIL_RE, TL_RE, WA_RE, VK_RE, IG_RE, TEL_RE):
        found.update(m.group(0) for m in regex.finditer(text))
    return found


def fetch(url):
    try:
        request = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(request, timeout=20) as response:
            if response.status == 200:
                return response.read().decode("utf-8", errors="ignore")
    except (OSError, urllib.error.URLError):
        pass
    return ""


def decode_joomla_cloak(html):
    # Joomla email cloak складывает адрес в фрагментах вида emailProtector.addCloakedMailto
    parts = re.findall(r'"[^"]*?([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})[^"]*?"', html)
    return {p for p in parts if "@" in p}


def main():
    results = {name: set() for name in TARGETS}
    for query in QUERIES:
        html = fetch(SEARCH_HTML + urllib.parse.quote(query))
        if not html:
            continue
        links = re.findall(r'href="(https?://[^"]+)"', html)
        interesting = []
        for link in links:
            lowered = link.lower()
            if any(word in lowered for word in ("vanana", "crazy", "bowling", "kinoset", "gymkids", "olymp", "мика")):
                interesting.append(link)
        for link in interesting[:12]:
            page = fetch(link)
            if not page:
                continue
            harvested = harvest(page) | decode_joomla_cloak(page)
            lowered = (link + page).lower()
            for name, words in TARGETS.items():
                if any(word in lowered for word in words):
                    results[name] |= harvested
    for name, contacts in results.items():
        print(f"== {name}")
        for contact in sorted(contacts):
            print("  ", contact)


if __name__ == "__main__":
    main()
