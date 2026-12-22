import hashlib
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / "dist" / "com.saruteki.hide-whats-new.star"
INSTALL = ROOT / "pack" / "INSTALLATION.txt"
BAT = ROOT / "pack" / "INSTALL_HIDE_WHATS_NEW.bat"
UNINSTALL = ROOT / "pack" / "UNINSTALL_HIDE_WHATS_NEW.bat"
OUT = ROOT / "dist" / "hide-whats-new.zip"
ROOT_ZIP = ROOT / "hide-whats-new.zip"

for path in (PLUGIN, INSTALL, BAT, UNINSTALL):
    if not path.is_file():
        raise SystemExit(f"Missing file: {path}")


def crlf_bytes(path: Path) -> bytes:
    text = path.read_text(encoding="utf-8")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    return text.replace("\n", "\r\n").encode("utf-8")


OUT.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    zf.write(PLUGIN, arcname="com.saruteki.hide-whats-new.star")
    zf.writestr("INSTALL_HIDE_WHATS_NEW.bat", crlf_bytes(BAT))
    zf.writestr("UNINSTALL_HIDE_WHATS_NEW.bat", crlf_bytes(UNINSTALL))
    zf.writestr("INSTALLATION.txt", crlf_bytes(INSTALL))

# In a git checkout, keep the downloadable ZIP at the repository root in sync.
if (ROOT / ".git").exists():
    shutil.copyfile(OUT, ROOT_ZIP)
    print(f"Updated {ROOT_ZIP} ({ROOT_ZIP.stat().st_size} bytes)")

print(f"Created {OUT} ({OUT.stat().st_size} bytes)")
print("SHA256", hashlib.sha256(OUT.read_bytes()).hexdigest())
with zipfile.ZipFile(OUT) as zf:
    for info in zf.infolist():
        print(f"  {info.filename}  {info.file_size} bytes  crc={info.CRC:08x}")
    print("ZIP test:", zf.testzip())
