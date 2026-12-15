const test = require("node:test");
const assert = require("node:assert/strict");
require("./audio.js");
const tools = globalThis.audio;
const run = (id, ...values) => tools[id].run(values);
for (const [id, tool] of Object.entries(tools)) {
  test("示例 " + id, () => {
    const result = tool.run(tool.fields.map(x => x[1]));
    assert.ok(result.rows.length && result.summary && result.filename && result.download);
    assert.ok(result.rows.every(row => row.length === result.columns.length));
    assert.throws(() => run(id, ""), /粘贴/);
  });
}
test("章节时间与带引号表格", () => {
  assert.equal(run(11, "25:00:00.1 — 歌").download, "90000.100000\t90000.100000\t歌\n");
  assert.equal(run(11, '\uFEFFtitle,start,end\r\n"A, B",1:15,76').download,
    "75.000000\t76.000000\tA, B\n");
  assert.equal(run(11, "start;title\n1,25;歌").rows[0][0], "1.250000");
  for (const text of ["1:60 - 歌", "3 - A\n2 - B", "start,end,title\n2,1,a", 'start,title\n0,"A', "1 - A\tX"])
    assert.throws(() => run(11, text), /行/);
});
test("打印内容转义并保留原始行号", () => {
  const result = run(12, "\n3600.9\t90000\t<script>alert(1)</script>&", "1");
  assert.deepEqual(result.rows[0].slice(0, 4), ["1","2","01:00:00","25:00:00"]);
  assert.ok(result.download.includes("&lt;script&gt;") && !result.download.includes("<script>"));
  for (const values of [["0\t1","2"],["0\t1","1.5"],["1\t0","1"],["0 1","1"]])
    assert.throws(() => run(12, ...values), /人数|时间|制表符/);
});
test("连续分组无遗漏", () => {
  const text = Array.from({length: 24}, (_, i) => i + "\t" + i + "\t" + "字".repeat(i)).join("\n");
  for (let k = 1; k <= 24; k++) {
    const {rows} = run(12, text, String(k));
    assert.equal(new Set(rows.map(r => r[0])).size, k);
    assert.equal(rows.length, 24);
    rows.forEach((r, i) => assert.equal(+r[1], i + 1));
  }
});
const head = 'FILE "../../private file.wav" WAVE\nTRACK 01 AUDIO\n';
test("帧换算与隐藏路径", () => {
  const result = run(13, head + "INDEX 00 00:00:00\nINDEX 01 00:00:74");
  assert.equal(result.download, "0.986667\t0.986667\t曲目 01\n");
  assert.equal(run(12, result.download, "1").rows[0][4], "曲目 01");
});
test("拒绝多文件、错误帧、重复或缺失索引", () => {
  for (const suffix of ["", "INDEX 01 00:00:75", "INDEX 01 00:00:00\nfile b.wav WAVE",
    "INDEX 01 00:00:00\nINDEX 01 00:00:01", "TRACK 02 AUDIO", "PREGAP 00:02:00"])
    assert.throws(() => run(13, head + suffix), /行|最后/);
});
test("时间与标题可用空白、短横线或长横线分隔", () => {
  for (const sep of [" ", "  ", "\t", "-", " – ", "—", " - "]) {
    assert.equal(run(11, "0:07" + sep + "A - B").rows[0][2], "A - B");
  }
  for (const value of ["0:07", "00:07 - ", "-3 item", "0:60 Intro"]) {
    assert.throws(() => run(11, value), /行/);
  }
});
const source = require("node:fs").readFileSync(require.resolve("./audio.js"), "utf8");
for (const [L, tag, first, error] of [
  ["zh", "zh-CN", "章节", "第 1 行"],
  ["tw", "zh-TW", "章節", "第 1 行"],
  ["en", "en", "Chapter", "Line 1"],
  ["ja", "ja", "章の", "1 行目"],
  ["de", "de", "Kapitel", "Zeile 1"]
]) {
  test("本地化与原文隔离 " + L, () => {
    const context = { L, trad: s => s.replaceAll("节", "節").replaceAll("签", "簽") };
    require("node:vm").runInNewContext(source, context);
    const local = context.audio;
    assert.ok(local[11].fields[0][0].startsWith(first));
    for (const tool of Object.values(local)) {
      const result = tool.run(tool.fields.map(f => f[1]));
      assert.doesNotMatch(JSON.stringify(result), /undefined|\{\d\}/);
      if (L === "en" || L === "de") {
        assert.doesNotMatch(JSON.stringify([tool.fields, result]), /\p{Script=Han}/u);
      }
      assert.throws(() => tool.run(["???"]), e => e.message.includes(error));
    }
    const raw = "章节签名";
    const labels = local[11].run(["01:02 " + raw]).download;
    const html = local[12].run([labels, "1"]).download;
    assert.ok(html.includes('lang="' + tag + '"') && html.includes(raw));
    assert.ok(local[13].run([head + "TITLE " + raw + "\nINDEX 01 00:00:01"]).download.includes(raw));
  });
}
