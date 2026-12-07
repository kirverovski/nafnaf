import smtplib
import imaplib
import json
import re
import shutil
import ssl
import subprocess
import sys
import warnings
from datetime import datetime, timedelta, timezone
from email import message_from_bytes, policy
from email.message import EmailMessage
from email.headerregistry import Address
from email.utils import formatdate, make_msgid
from getpass import GetPassWarning, getpass
from html import escape, unescape
from pathlib import Path


MAILBOX = "naf.nafiki@mail.ru"
SENDER_NAME = "Праздничное агентство Наф Нафики"
CHANNELS = (
    ("Написать в WhatsApp", "https://wa.me/79654745262", "#75F1A2"),
    ("Написать в Telegram", "https://t.me/nafsochi", "#83DAFF"),
    ("Написать в MAX", "https://max.ru/u/f9LHodD0cOL0OJUZMmoUbL_nn3hX7E8AfjA9xqHTZ54bXV3me0yTwdmjR6M", "#CFB5FF"),
)
ICONS = ("whatsapp", "telegram", "max")
SIGNATURE = (
    "Команда NAF NAFIKI · https://nafnafiki.ru/\n"
    "Менеджер: +7 (965) 474-52-62. Можно позвонить, написать в WhatsApp, "
    "Telegram или MAX либо просто ответить на это письмо.\n"
    + "\n".join(f"{label}: {url}" for label, url, _ in CHANNELS)
)
SECRET = Path(__file__).with_name("mail.dpapi")
PROTECT = "$ErrorActionPreference='Stop'; ConvertFrom-SecureString (ConvertTo-SecureString ([Console]::ReadLine()) -AsPlainText -Force)"
UNPROTECT = "$ErrorActionPreference='Stop'; (New-Object System.Net.NetworkCredential('', (ConvertTo-SecureString ([Console]::ReadLine())))).Password"


def dpapi(command, value):
    result = subprocess.run(
        [shutil.which("pwsh") or "powershell", "-NoProfile", "-NonInteractive", "-Command", command],
        input=value + "\n",
        capture_output=True,
        text=True,
        check=True,
        timeout=15,
    )
    return result.stdout.strip()


def connect(password):
    smtp = smtplib.SMTP_SSL(
        "smtp.mail.ru", 465, timeout=15, context=ssl.create_default_context()
    )
    try:
        smtp.login(MAILBOX, password)
    except Exception:
        smtp.close()
        raise
    return smtp


def html_body(body):
    paragraphs = "".join(
        '<p style="margin:0 0 16px">' + escape(part).replace("\n", "<br>") + "</p>"
        for part in body.split("\n\n")
    )
    buttons = "".join(
        f'<a href="{escape(url, quote=True)}" style="display:inline-block;margin:0 8px 8px 0;'
        f'padding:11px 18px;border-radius:999px;background-color:{color};color:#15213a;'
        f'font-weight:bold;text-decoration:none">'
        f'<img src="cid:{icon}.logo@nafnafiki.ru" width="18" height="18" alt="" '
        f'style="vertical-align:middle;border:0;margin-right:6px">{escape(label)}</a>'
        for (label, url, color), icon in zip(CHANNELS, ICONS)
    )
    return (
        '<!doctype html><html lang="ru"><body>'
        '<div style="max-width:620px;margin:0 auto;padding:16px;'
        'font:16px/1.55 Arial,sans-serif;color:#252235">'
        + paragraphs
        + '<div style="border-top:1px solid #ddd;padding-top:16px">'
        '<p style="margin:0 0 12px"><strong>Команда «Нафнафики»</strong><br>'
        'Менеджер <a href="tel:+79654745262">+7 (965) 474-52-62</a><br>'
        'Позвоните, напишите в мессенджер или ответьте на это письмо.</p>'
        + buttons
        + '<p style="margin:8px 0 0"><a href="https://nafnafiki.ru/" '
        'style="display:inline-block;padding:11px 18px;border-radius:999px;'
        'background-color:#FFD36E;color:#15213a;font-weight:bold;text-decoration:none">'
        'Перейти на сайт «Нафнафики»</a></p>'
        '</div></div></body></html>'
    )


def sent_folder(imap):
    status, folders = imap.list()
    sent = next((entry.split(b' "/" ', 1)[1] for entry in folders
                 if entry and b"\\Sent" in entry and b' "/" ' in entry), None)
    if status != "OK" or not sent:
        raise RuntimeError("Sent folder missing")
    return sent


def send_mail(recipient, subject, body, signature=False):
    password = dpapi(UNPROTECT, SECRET.read_text(encoding="ascii").strip())
    message = EmailMessage()
    message["From"] = Address(display_name=SENDER_NAME, addr_spec=MAILBOX)
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body + "\n\n" + SIGNATURE if signature else body)
    if signature:
        message.add_alternative(html_body(body), subtype="html")
        html_part = message.get_payload()[-1]
        for icon in ICONS:
            path = Path(__file__).with_name(f"{icon}-email.png")
            html_part.add_related(path.read_bytes(), maintype="image", subtype="png",
                                  cid=f"<{icon}.logo@nafnafiki.ru>")
    message["Date"] = formatdate(localtime=True)
    message["Message-ID"] = make_msgid(domain="mail.ru")
    with imaplib.IMAP4_SSL("imap.mail.ru", 993, timeout=15) as imap:
        imap.login(MAILBOX, password)
        sent = sent_folder(imap)
        smtp = connect(password)
        try:
            smtp.send_message(message)
        finally:
            smtp.close()
        try:
            result, _ = imap.append(sent, "(\\Seen)", None, message.as_bytes(policy=policy.SMTP))
            if result != "OK":
                raise RuntimeError("IMAP append failed")
        except (imaplib.IMAP4.error, OSError, RuntimeError):
            print("SMTP accepted the message, but saving the Sent copy failed.", file=sys.stderr)


def snippet(message):
    try:
        if message.is_multipart():
            part = next((item for item in message.walk()
                         if item.get_content_type() == "text/plain"), None)
            text = part.get_content() if part else ""
            if not str(text).strip():
                part = next((item for item in message.walk()
                             if item.get_content_type() == "text/html"), None)
                text = unescape(re.sub(r"<[^>]+>", " ", part.get_content())) if part else ""
        else:
            text = message.get_content()
            if message.get_content_type() == "text/html":
                text = unescape(re.sub(r"<[^>]+>", " ", str(text)))
    except (LookupError, ValueError, KeyError):
        text = ""
    lines = " ".join(str(text).split()).split(">")[0]
    return lines[:600]


def read_mailbox(days, query=""):
    password = dpapi(UNPROTECT, SECRET.read_text(encoding="ascii").strip())
    since = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%d-%b-%Y")
    criteria = f"(SINCE {since}{' ' + query if query else ''})"
    result = {"since": since, "inbox": [], "sent": []}
    with imaplib.IMAP4_SSL("imap.mail.ru", 993, timeout=30) as imap:
        imap.login(MAILBOX, password)
        sent = sent_folder(imap)
        for key, folder in (("inbox", "INBOX"), ("sent", sent)):
            status, _ = imap.select(folder, readonly=True)
            if status != "OK":
                continue
            status, data = imap.search(None, criteria)
            for number in (data[0].split() if status == "OK" else []):
                status, parts = imap.fetch(number, "(BODY.PEEK[]<0.60000>)")
                raw = next((part[1] for part in parts if isinstance(part, tuple)), None)
                if not raw:
                    continue
                message = message_from_bytes(raw, policy=policy.default)
                result[key].append({
                    "date": message["Date"],
                    "from": message["From"],
                    "to": message["To"],
                    "cc": message["Cc"],
                    "subject": message["Subject"],
                    "snippet": snippet(message),
                })
    print(json.dumps(result, ensure_ascii=False, indent=2))


def main(command, *args):
    if command == "setup":
        with warnings.catch_warnings():
            warnings.simplefilter("error", GetPassWarning)
            password = getpass("Mail application password: ").strip()
        if not password:
            raise ValueError("Empty password")
        with connect(password):
            pass
        pending = SECRET.with_suffix(".pending")
        pending.write_text(dpapi(PROTECT, password) + "\n", encoding="ascii")
        pending.replace(SECRET)
        print("Mail SMTP login verified. Credential saved with Windows DPAPI.")
    elif command == "test":
        send_mail(MAILBOX, "Нафнафики — проверка капсульных кнопок", "Тест оформления письма.", signature=True)
        print(f"Mail accepted the agent test message for {MAILBOX}.")
    elif command == "send":
        payload = json.loads(sys.stdin.buffer.read())
        send_mail(payload["recipient"], payload["subject"], payload["body"], signature=True)
    elif command == "inbox":
        read_mailbox(int(args[0]) if args else 7, args[1] if len(args) > 1 else "")
    else:
        raise ValueError("Expected setup, test, send or inbox")


if __name__ == "__main__":
    try:
        main(*sys.argv[1:])
    except (OSError, smtplib.SMTPException, imaplib.IMAP4.error, RuntimeError, subprocess.SubprocessError, GetPassWarning, ValueError) as error:
        code = getattr(error, "smtp_code", None)
        print(f"Mail setup/test failed: {type(error).__name__}" + (f" (SMTP {code})" if code else ""), file=sys.stderr)
        sys.exit(1)
