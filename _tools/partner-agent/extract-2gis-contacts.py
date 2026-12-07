import json
import re
import urllib.parse
import urllib.request

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/120"}

QUERIES = ["Crazy Hall", "Киносет", "Vanana", "Боулинг ТРЦ Олимп", "Gym Kids Сочи"]

FIELDS = ("phone", "website", "insta", "telega", "whatsapp", "email", "vk", "site", "link", "name", "primary")


def fetch(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8", errors="ignore")


def walk(node, hits):
    if isinstance(node, dict):
        for key, value in node.items():
            if key in FIELDS and isinstance(value, (str, int)) and value:
                hits.append(f"{key}={value}")
            walk(value, hits)
    elif isinstance(node, list):
        for item in node:
            walk(item, hits)


def main():
    for query in QUERIES:
        url = "https://2gis.ru/sochi/search/" + urllib.parse.quote(query)
        try:
            html = fetch(url)
        except Exception as error:
            print(f"=== {query} FAIL {error}")
            continue
        hits = []
        start = 0
        while True:
            brace = html.find("{", start)
            if brace < 0:
                break
            end = html.find("}", brace)
            if end < 0:
                break
            chunk = html[brace:end + 1]
            try:
                data = json.loads(chunk)
            except json.JSONDecodeError:
                pass
            else:
                walk(data, hits)
            start = brace + 1
        unique = sorted(set(hits))
        print(f"=== {query}")
        for hit in unique[:40]:
            print("  ", hit)


if __name__ == "__main__":
    main()
