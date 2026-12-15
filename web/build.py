"""Build a portable single file. No runtime or network required."""
from pathlib import Path
base = Path(__file__).resolve().parent
root = base.parent
scripts = ["craft.js","audio.js","data.js","app.js"]
code = "\n;\n".join((base/s).read_text(encoding="utf8") for s in scripts)
page = (base/"page.html").read_text(encoding="utf8").replace("/*BUNDLE*/",code.replace("</script>",r"<\/script>"))
for path in [root/"工具箱.html",root/"share-site/dist/index.html"]:
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_bytes(page.encode())
