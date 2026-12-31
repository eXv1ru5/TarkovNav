import os
import re
import sys
import platform
import logging
from logging.handlers import RotatingFileHandler

BASE_DIR = (os.path.dirname(os.path.dirname(os.path.abspath(__file__))) if os.path.basename(os.path.dirname(os.path.abspath(__file__))).lower() == "app" else os.path.dirname(os.path.abspath(__file__)))
LOG_DIR = os.path.join(BASE_DIR, "Logs")
LOG_FILE = os.path.join(LOG_DIR, "tarkovnav.log")

def sanitize_text(msg):
    txt = str(msg)
    user_home = os.path.expanduser("~")
    if user_home and len(user_home) > 4:
        txt = txt.replace(user_home, r"C:\Users\<USER>")
    txt = re.sub(r"([A-Za-z]:\\Users\\)[^\\/\s]+", r"\1<USER>", txt)
    return txt

class SanitizingFormatter(logging.Formatter):
    def format(self, record):
        raw = super().format(record)
        return sanitize_text(raw)

def get_logger(component="app"):
    os.makedirs(LOG_DIR, exist_ok=True)
    logger = logging.getLogger(f"TarkovNav.{component}")
    if not logger.handlers:
        logger.setLevel(logging.INFO)
        handler = RotatingFileHandler(LOG_FILE, maxBytes=1_000_000, backupCount=2, encoding="utf-8")
        fmt = SanitizingFormatter("%(asctime)s [%(levelname)s] [%(name)s] %(message)s", "%Y-%m-%d %H:%M:%S")
        handler.setFormatter(fmt)
        logger.addHandler(handler)

        def _excepthook(exc_type, exc_value, exc_tb):
            if issubclass(exc_type, KeyboardInterrupt):
                sys.__excepthook__(exc_type, exc_value, exc_tb)
                return
            logger.critical("Unhandled exception:", exc_info=(exc_type, exc_value, exc_tb))
            sys.__excepthook__(exc_type, exc_value, exc_tb)

        sys.excepthook = _excepthook
    return logger

def log_system_header(logger, extra=""):
    py_ver = sys.version.split()[0]
    os_info = f"{platform.system()} {platform.release()}"
    logger.info(f"=== Start | Python {py_ver} | OS {os_info} {extra}===")