import json
import re
import sys
import warnings
from getpass import GetPassWarning, getpass
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from mail import PROTECT, UNPROTECT, dpapi


SECRET = Path(__file__).with_name("telegram.dpapi")


def api(token, method, **params):
    if not re.fullmatch(r"[0-9]+:[A-Za-z0-9_-]+", token):
        raise ValueError("Некорректный формат токена BotFather.")
    request = Request(
        f"https://api.telegram.org/bot{token}/{method}",
        data=json.dumps(params).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urlopen(request, timeout=30) as response:
        result = json.load(response)
    if not result.get("ok"):
        raise RuntimeError("Telegram отклонил запрос.")
    return result["result"]


def main(command):
    if command == "setup":
        with warnings.catch_warnings():
            warnings.simplefilter("error", GetPassWarning)
            token = getpass("Telegram BotFather token: ").strip()
        bot = api(token, "getMe")
        pending = SECRET.with_suffix(".pending")
        pending.write_text(dpapi(PROTECT, token) + "\n", encoding="ascii")
        pending.replace(SECRET)
    else:
        token = dpapi(UNPROTECT, SECRET.read_text(encoding="ascii").strip())
        bot = api(token, "getMe")

    print(f"Бот подключён: https://t.me/{bot['username']}", flush=True)
    if command != "listen":
        return

    offset = 0
    print("Ожидаю команду /start в личном чате с ботом. Остановить: Ctrl+C.", flush=True)
    while True:
        updates = api(token, "getUpdates", offset=offset, timeout=20, allowed_updates=["message"])
        for update in updates:
            message = update.get("message", {})
            text = message.get("text", "").split(maxsplit=1)
            if message.get("chat", {}).get("type") == "private" and text and text[0] == "/start":
                api(token, "sendMessage", chat_id=message["chat"]["id"],
                    text="Здравствуйте! Это бот агентства «Наф Нафики». "
                         "Для обсуждения праздника напишите менеджеру в Telegram: https://t.me/nafsochi "
                         "или позвоните по номеру +7 (965) 474-52-62.")
            offset = update["update_id"] + 1


if __name__ == "__main__":
    try:
        if len(sys.argv) != 2 or sys.argv[1] not in {"setup", "check", "listen"}:
            sys.exit("Команды: setup, check, listen")
        main(sys.argv[1])
    except KeyboardInterrupt:
        pass
    except HTTPError as error:
        sys.exit(f"Telegram вернул HTTP {error.code}.")
    except (URLError, OSError, GetPassWarning, ValueError, RuntimeError) as error:
        sys.exit(f"Ошибка Telegram ({type(error).__name__}). Проверьте токен и соединение.")
