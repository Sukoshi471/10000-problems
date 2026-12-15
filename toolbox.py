"""Local-only browser launcher. No external packages."""
import json
import secrets
import subprocess
import sys
import tempfile
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TOKEN = secrets.token_hex(24)
TOOLS = {
    "12": ("review-sheet", ["校对人数"], ["2"], ["0\t5\t开场\n5\t18\t嘉宾介绍\n18\t40\t访谈\n40\t60\t结语"], ["标签 TXT（开始秒、结束秒、文字，用 Tab 分隔）"]),
    "1": ("sleeve-rows", ["起始针数", "目标针数", "总行数", "每次变化针数", "跳过行号（可空）"], ["60","54","8","2","5"], [], []),
    "2": ("binding-mix", ["周长（英寸）","条宽","额外长度","各布料长度（英寸）"], ["40","2","4","12 16 20 14"], [], []),
    "3": ("gauge-drift", ["身体围度","图纸针密","松量下限和上限","成衣围度列表","样片针密列表"], ["90","20","4 12","90 96 102","18 20"], [], []),
    "8": ("warp-capacity", ["经线总长","单件成品长度","预留损耗","件间距","目标件数"], ["144","24","20","1","5"], [], []),
    "9": ("hoop-fit", ["宽（针）","高（针）","每英寸针数","绣绷内径列表（英寸）","布宽和高（英寸）","留白","夹持余量"], ["42","56","14","5 6 7","8 9","0.5","1"], [], []),
    "11": ("label-clock", [], [], ["00:00 - 开场\n01:12 - 访谈"], ["章节笔记 TXT，每行写 时间 - 标题"]),
    "13": ("cue-folder", [], [], ['FILE "album.wav" WAVE\n TRACK 01 AUDIO\n TITLE "Intro"\n INDEX 01 00:00:00\n TRACK 02 AUDIO\n INDEX 01 01:20:00'], ["单个 CUE 文件"]),
    "21": ("header-watch", [], [], ["id,name\n","name,id,city\n"], ["标准 CSV","待检查 CSV"]),
    "25": ("ged-inventory", [], [], ["0 @I1@ INDI\n1 NAME Alex Lee /Smith/\n2 GIVN Alex\n2 _MIDN Lee\n0 TRLR"], ["家谱 GEDCOM 文件"])
}


def run(key, values, texts):
    slug, fields, _, _, labels = TOOLS[key]
    if len(values) != len(fields) or len(texts) != len(labels):
        raise ValueError("参数数量不符")
    if any(len(v)>500 or not all(c in "0123456789 .-/x" for c in v) for v in values):
        raise ValueError("请检查数字，多个数用空格隔开")
    v = values
    script = ROOT/"tools"/f"{int(key):05}-{slug}"/(slug.replace("-", "_")+".py")
    with tempfile.TemporaryDirectory() as temp:
        folder = Path(temp)
        for i, s in enumerate(texts):
            (folder/f"{i}.cue").write_bytes(s.encode())
        output = None
        if key == "1":
            args = v[:3]+["--step",v[3]]+(["--skip"]+v[4].split() if v[4].strip() else [])
        elif key == "2":
            args = v[:3]+v[3].split()
        elif key == "3":
            args = v[:2]+["--ease",*v[2].split(),"--sizes",*v[3].split(),"--swatches",*v[4].split()]
        elif key == "8":
            args = v[:2]+["--waste",v[2],"--gap",v[3],"--goal",v[4]]
        elif key == "9":
            args = v[:2]+["--count",v[2],"--hoops",*v[3].split(),"--fabric",*v[4].split(),"--gap",v[5],"--grip",v[6]]
        elif key == "12":
            output = "review.html"
            args = ["0.cue",output,"--reviewers",v[0]]
        elif key == "11":
            output = "labels.txt"
            args = ["0.cue",output]
        elif key == "13":
            output = "labels/0.txt"
            args = [".","labels"]
        elif key == "21":
            args = ["0.cue","1.cue"]
        else:
            args = ["0.cue"]
        p = subprocess.run([sys.executable,"-I","-X","utf8",str(script),*args],
                           cwd=temp, capture_output=True, encoding="utf8", timeout=15)
        if p.returncode and not (key=="21" and p.returncode==1):
            raise ValueError((p.stderr or p.stdout).splitlines()[-1][:300])
        result = (folder/output).read_text(encoding="utf8") if output else p.stdout
        if key=="21":
            info = json.loads(result)
            result = ("表头一致" if info["match"] else "表头有差异") + "\n缺少列：%s\n新增列：%s\n顺序变化：%s\n歧义或空列：%s" % (
                info["missing"],info["extra"],"是" if info["order_changed"] else "否",info["ambiguous_or_blank"])
        return result


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, content, mime):
        body = content.encode()
        self.send_response(200)
        self.send_header("Content-Type", mime+"; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Length",str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def allowed(self):
        return self.headers.get("Host")==self.server.address and self.path=="/"+TOKEN

    def do_GET(self):
        if not self.allowed():
            return self.send_error(404)
        html = (ROOT/"toolbox.html").read_text(encoding="utf8")
        self.send(html.replace("/*CONFIG*/",json.dumps(TOOLS)), "text/html")

    def do_POST(self):
        if not self.allowed() or self.headers.get("Origin")!="http://"+self.server.address:
            return self.send_error(403)
        try:
            n = int(self.headers["Content-Length"] or 0)
            if not 0<n<=4000000:
                raise ValueError("文件太大，请用命令行版本处理")
            key, values, texts = json.loads(self.rfile.read(n))
            data = {"result":run(key,values,texts)}
        except Exception as exc:
            data = {"error":str(exc)[:300]}
        self.send(json.dumps(data,ensure_ascii=False), "application/json")


if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0), Handler) as server:
        server.address = "127.0.0.1:"+str(server.server_port)
        url = "http://"+server.address+"/"+TOKEN
        print("请保留这个窗口，关闭窗口即可停止工具箱。浏览器没有打开时请复制以下网址：",url,flush=True)
        webbrowser.open(url)
        server.timeout = 1
        end = time.monotonic()+7200
        while time.monotonic()<end:
            server.handle_request()
