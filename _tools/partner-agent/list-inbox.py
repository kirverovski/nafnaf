import imaplib, sys
from email import message_from_bytes, policy
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from mail import MAILBOX, dpapi, UNPROTECT, SECRET

password = dpapi(UNPROTECT, SECRET.read_text(encoding="ascii").strip())
with imaplib.IMAP4_SSL("imap.mail.ru", 993, timeout=30) as imap:
    imap.login(MAILBOX, password)
    imap.select("INBOX")
    status, data = imap.search(None, "ALL")
    for number in data[0].split():
        _, parts = imap.fetch(number, "(BODY.PEEK[HEADER.FIELDS (FROM SUBJECT)])")
        raw = next((p[1] for p in parts if isinstance(p, tuple)), b"")
        header = message_from_bytes(raw, policy=policy.default)
        print(number.decode(), "|", str(header["From"]), "|", str(header["Subject"]))
