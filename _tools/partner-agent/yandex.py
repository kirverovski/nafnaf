import json
import re
import sys
import warnings
from getpass import GetPassWarning, getpass
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import urlopen

from mail import PROTECT, UNPROTECT, dpapi


SECRET = Path(__file__).with_name("yandex.dpapi")


def search(key, query):
    params = urlencode({"apikey": key, "text": query, "type": "biz", "format": "json",
                        "lang": "ru_RU", "results": 10})
    with urlopen("https://search-maps.yandex.ru/v1/?" + params, timeout=15) as response:
        return json.load(response)["features"]


def main(command, *args):
    if command == "setup":
        with warnings.catch_warnings():
            warnings.simplefilter("error", GetPassWarning)
            key = getpass("Yandex Organization Search API key: ").strip()
        if not key:
            raise ValueError("Empty API key")
        places = search(key, "детские центры Сочи")
        pending = SECRET.with_suffix(".pending")
        pending.write_text(dpapi(PROTECT, key) + "\n", encoding="ascii")
        pending.replace(SECRET)
        print(f"Ключ проверен. Яндекс вернул организаций: {len(places)}.")
        return
    if command != "preview":
        raise ValueError("Expected setup or preview")
    key = dpapi(UNPROTECT, SECRET.read_text(encoding="ascii").strip())
    query = " ".join(args).strip()
    if not query:
        raise ValueError("Укажите поисковый запрос с городом или районом.")
    for feature in search(key, query):
        company = feature["properties"]["CompanyMetaData"]
        print(f'{company["name"]} | {company.get("address", "")} | {company.get("url", "")}')


if __name__ == "__main__":
    try:
        main(*sys.argv[1:])
    except HTTPError as error:
        body = error.read(2048).decode("utf-8", errors="replace")
        try:
            details = str(json.loads(body).get("message", ""))
        except (ValueError, AttributeError):
            match = re.search(r"<message>([^<]*)</message>", body)
            details = match.group(1) if match else ""
        details = re.sub(r"[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}", "[скрыто]", details)
        request_id = error.headers.get("X-Req-Id", "")
        suffix = f" ({details[:160]})" if details else ""
        sys.exit(f"Яндекс вернул HTTP {error.code}{suffix}. Идентификатор запроса: {request_id}")
    except (URLError, OSError, GetPassWarning, ValueError, KeyError) as error:
        sys.exit(f"Поиск не выполнен ({type(error).__name__}).")
