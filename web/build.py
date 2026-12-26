from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

base=Path(__file__).resolve().parent
root=base.parent
dist=root/"share-site/dist"
dist.mkdir(parents=True,exist_ok=True)
(dist/"downloads").mkdir(exist_ok=True)
read=lambda name:(base/name).read_text(encoding="utf8")
modules={"craft":[1,2,3,8,9],"audio":[11,12,13],"data":[21,25],"media":[23],"neck":[5],"pickup":[4],"export":[19],"pairs":[20],"quilt":[7],"repeat":[10],"flac":[15],"events":[24],"story":[14],"even":[6],"paths":[27]}
# Standalone files keep shared parsers but omit the other tools' calculations.
blocks={1:["sleeves"],2:["eighths","binding"],3:["gauge"],8:["warp"],9:["hoop"],
        11:["splitRow","chapters"],12:["clock","escape","review"],13:["cue"],
        21:["header","issues","compare"],25:["inventory","inspect"]}

def module(name,key):
    code=read(name+".js")
    if not key:
        return code
    for other in modules[name]:
        if other!=key:
            for fn in blocks[other]:
                code,n=re.subn(r"^  function "+fn+r"\(.*?(?=^  (?:function |const |globalThis\.))","",code,flags=re.M|re.S)
                assert n==1,(key,fn)
            code,n=re.subn(r"^    "+str(other)+r": \{.*?(?=^    \d+: \{|^  \};)","",code,flags=re.M|re.S)
            assert n==1,(key,other)
    return code

def build(key=0):
    parts=[module(name,key) for name,ids in modules.items() if not key or key in ids]
    cards=read("cards.js")
    locales=read("locale.js")
    if key:
        cards="\n".join(line for line in cards.splitlines() if not re.match(r"^ \[\d+,",line) or line.startswith(f" [{key},"))
        locales="\n".join(line for line in locales.splitlines() if not re.match(r"^\d+:\[",line) or line.startswith(f"{key}:"))
    code="\n;\n".join([f"const single={key}",locales,cards,"function installTools(){",*parts,"}",read("app.js")])
    return read("page.html").replace("/*BUNDLE*/",code.replace("</script>",r"<\/script>")).encode()

def hosted(page):
    anchor=b" $('#offline').title=w('downloadHelp');"
    feature=read("margin21.js").encode()
    assert page.count(anchor)==1 and b"</script" not in feature.lower()
    return page.replace(anchor,anchor+b"\n if(id===21) marginExample(app,L);\n"+feature)

page=build()
(root/"工具箱.html").write_bytes(page)
(dist/"index.html").write_bytes(hosted(page))
for ids in modules.values():
    for key in ids:
        page=build(key)
        dest=dist/"tools"/str(key)
        dest.mkdir(exist_ok=True,parents=True)
        (dest/"index.html").write_bytes(hosted(page) if key==21 else page)
        with ZipFile(dist/"downloads"/f"{key}.zip","w",ZIP_DEFLATED) as z:
            z.writestr("index.html",page)
            z.write(root/"LICENSE","LICENSE")
