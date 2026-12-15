const test = require("node:test");
const assert = require("node:assert/strict");
require("./data.js");
const { 21: csv, 25: ged } = globalThis.dataTools;

test("beginner examples generate complete tables", () => {
  for (const tool of [csv, ged]) {
    const report = tool.run(tool.fields.map(field => field[1]));
    assert.ok(report.summary && report.rows.length);
    for (const row of report.rows) assert.equal(row.length, report.columns.length);
  }
});

test("CSV header ignores payload, handles quoted embedded newlines and escapes", () => {
  for (const separator of [",", ";", "|", "\t"]) {
    const names = ["a", '"b,;|\nc"', '"d""e"'].join(separator);
    const report = csv.run(["\uFEFF" + names, names + "\r\nsecret,data"]);
    assert.match(report.summary, /3 列名称和顺序一致/);
    assert.ok(!JSON.stringify(report).includes("secret"));
  }
});

test("CSV identifies a moved pair, deletion, addition and collisions", () => {
  const { rows } = csv.run(["订单,产品,金额", "金额,订单,备注, 备注 ,"]);
  assert.deepEqual(rows.map(row => row[0]), ["列名重复或过于相似", "空列名", "缺少", "顺序变化", "顺序变化", "多出", "多出"]);
  assert.deepEqual(csv.run(["a,b,c", "b,c"]).rows.map(row => row[0]), ["缺少"]);
});

test("CSV rejects ambiguous references and malformed input", () => {
  for (const ref of ["", "a, A ", "a,b;c", "a,,c", "\nx,y", "a,ß,SS"]) {
    assert.throws(() => csv.run([ref, "a,b"]), /标准表头/);
  }
  for (const file of ["", '"a,b', '"a"x,b', 'a,b"']) {
    assert.throws(() => csv.run(["a,b", file]), /待查表头/);
  }
});

test("GEDCOM scopes warnings per name and uses whole words", () => {
  const file = "\uFEFF0 @ID1@ INDI\r\n1 NAME Private\r\n2 _MIDN Ann\r\n2 GIVN Anna\r\n1 NAME\r\n2 GIVN Anna Ann\r\n2 _MIDN ANN";
  const report = ged.run([file]);
  assert.deepEqual(report.rows, [["INDI/NAME/_MIDN", "2"], ["需核对的 NAME 行号", "2"]]);
  assert.doesNotMatch(JSON.stringify(report), /ID1|Private|Ann/);
});

test("GEDCOM counts paths before and after while preserving privacy", () => {
  const report = ged.run(["0 INDI\n1 NAME\n2 _MIDN Hidden", "0 INDI\n1 _MIDN Secret"]);
  assert.deepEqual(report.rows, [
    ["INDI/NAME/_MIDN", "1", "0", "-1"], ["INDI/_MIDN", "0", "1", "+1"],
    ["需核对的 NAME 行号", "2", "无", "—"]
  ]);
  assert.doesNotMatch(JSON.stringify(report), /Hidden|Secret/);
});

test("GEDCOM errors identify location without echoing user data", () => {
  assert.throws(() => ged.run([" "]), /原始家谱/);
  assert.throws(() => ged.run(["0 INDI", "0 HEAD\n2 NAME"]), /导出家谱第 2 行层级异常/);
  assert.throws(() => ged.run(["0 HEAD\nbad Secret"]), e => e.message.includes("第 2 行") && !e.message.includes("Secret"));
});

const vm = require("node:vm");
const script = require("node:fs").readFileSync(require.resolve("./data.js"), "utf8");
for (const [L, label, optional, review] of [
  ["zh", "标准表头", "可选", "需核对的 NAME 行号"],
  ["tw", "標準表頭", "可選", "需核對的 NAME 行號"],
  ["en", "Reference header", "optional", "NAME lines to review"],
  ["ja", "基準の見出し行", "任意", "要確認の NAME 行番号"],
  ["de", "Referenzkopfzeile", "optional", "Zu prüfende NAME-Zeilen"]
]) {
  test("localized examples, errors, results and unchanged user data in " + L, () => {
    const context = { L, trad(s) {
      assert.equal(L, "tw");
      assert.ok(!s.includes("用户数据"));
      return s.replace(/标准表头/g, "標準表頭").replace(/选/g, "選").replace(/对/g, "對").replace(/号/g, "號");
    }};
    vm.runInNewContext(script, context);
    const {21: c, 25: g} = context.dataTools;
    assert.equal(c.fields[0][0], label);
    assert.ok(g.fields[1][0].includes(optional));
    assert.throws(() => c.run(["", "x"]), e => e.message.includes(label));
    assert.throws(() => g.run(["0 HEAD\n2 NAME"]), e => e.message.includes(g.fields[0][0]));
    assert.ok(c.run(["用户数据,名字", "名字"]).rows[0][1].includes("用户数据"));
    const checks = [c.run(c.fields.map(f => f[1])), c.run(["a,b", "a,b"]),
      c.run(["a,b", "a,a,"]), g.run([g.fields[0][1], "0 HEAD"])];
    assert.equal(checks[3].rows.at(-1)[0], review);
    assert.equal(checks[3].rows.at(-1)[1], "3");
    assert.doesNotMatch(JSON.stringify(checks), /\{[01]\}/);
    if (L === "en" || L === "de") {
      assert.doesNotMatch(JSON.stringify([checks, c.fields, g.fields]), /[\u4e00-\u9fff]/u);
      assert.throws(() => c.run(["a,b;c", "x"]), e => !/[\u4e00-\u9fff]/u.test(e.message));
    }
  });
}
