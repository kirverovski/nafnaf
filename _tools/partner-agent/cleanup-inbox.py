# Разовая очистка ящика: переносит служебные/мусорные письма в корзину.
import imaplib
import ssl
import sys
from email import message_from_bytes, policy
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from mail import MAILBOX, dpapi, UNPROTECT, SECRET


def folders(imap):
    status, data = imap.list()
    found = {}
    for entry in data:
        if not isinstance(entry, bytes):
            continue
        flags, _, name = entry.partition(b' "/" ')
        name = name.decode().strip('"')
        if b"\\Trash" in flags:
            found["trash"] = name
        if b"\\Sent" in flags:
            found["sent"] = name
    return found


def main():
    password = dpapi(UNPROTECT, SECRET.read_text(encoding="ascii").strip())
    with imaplib.IMAP4_SSL("imap.mail.ru", 993, timeout=30) as imap:
        imap.login(MAILBOX, password)
        boxes = folders(imap)
        trash = boxes.get("trash")
        if not trash:
            raise SystemExit("Не найдена папка корзины.")
        imap.select("INBOX")
        status, data = imap.search(None, "ALL")
        targets = ("mailer-daemon@corp.mail.ru",)
        moved = []
        for number in (data[0].split() if status == "OK" else []):
            _, parts = imap.fetch(number, "(BODY.PEEK[])")
            raw = next((p[1] for p in parts if isinstance(p, tuple)), None)
            if not raw:
                continue
            message = message_from_bytes(raw, policy=policy.default)
            sender = str(message["From"])
            if any(address in sender for address in targets):
                imap.store(number, "+FLAGS", r"(\Deleted)")
                imap.copy(number, trash)
                moved.append(f'{message["Date"]} | {sender} | {message["Subject"]}')
        imap.expunge()
    print(f"Перенесено в корзину ({trash}): {len(moved)}")
    for line in moved:
        print(" -", line)


if __name__ == "__main__":
    main()
