import smtplib
import ssl
import warnings
from email.message import EmailMessage
from getpass import GetPassWarning, getpass


MAILBOX = "naf.nafiki@mail.ru"


def main():
    message = EmailMessage()
    message["From"] = MAILBOX
    message["To"] = MAILBOX
    message["Subject"] = "Нафнафики — проверка SMTP"
    message.set_content("Проверка отправки почты через SMTP Mail прошла успешно.")

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", GetPassWarning)
            password = getpass("Пароль для внешнего приложения Mail: ").strip()
        if not password:
            print("Введи пароль для внешнего приложения Mail.")
            return 1

        with smtplib.SMTP_SSL(
            "smtp.mail.ru", 465, timeout=15, context=ssl.create_default_context()
        ) as smtp:
            smtp.login(MAILBOX, password)
            smtp.send_message(message)
    except GetPassWarning:
        print("Запусти проверку в интерактивном PowerShell, чтобы скрыть ввод пароля.")
        return 1
    except smtplib.SMTPAuthenticationError as error:
        print(f"Mail отклонил вход (SMTP {error.smtp_code}). Проверь пароль приложения.")
        return 1
    except smtplib.SMTPException as error:
        print(f"Ошибка SMTP ({type(error).__name__}).")
        return 1
    except OSError as error:
        print(f"Не удалось подключиться к smtp.mail.ru:465 ({type(error).__name__}).")
        return 1

    print(f"Mail принял тестовое письмо для {MAILBOX}. Проверь входящие.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
