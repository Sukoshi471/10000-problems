const test = require("node:test");
const assert = require("node:assert/strict");
require("./craft.js");
const tools = globalThis.craft;
const example = id => tools[id].fields.map(field => field[1]);
const run = (id, values = example(id)) => tools[id].run(values);

test("all samples have readable results and optional fields can be empty", () => {
  for (const key of [1,2,3,8,9]) {
    const tool = tools[key];
    const {summary, columns, rows} = run(key);
    assert.match(summary, /[一-龥]/);
    assert.ok(rows.length && rows.every(row => row.length === columns.length));
    run(key, tool.fields.map(([name,value]) => name.includes("可选") ? "" : value));
    for (const [i,field] of tool.fields.entries()) {
      const values = example(key);
      values[i] = "nan";
      assert.throws(() => run(key,values), /[一-龥]/, field[0]);
    }
  }
});

test("sleeves distribute fractional intervals and reserve later events", () => {
  assert.deepEqual(run(1).rows.map(row => row[0]), [3,5,8]);
  assert.deepEqual(run(1,["60","54","8","","","5"]).rows.map(row => row[0]), [3,6,8]);
  assert.deepEqual(run(1,["8","11","9","1","奇数","7，9"]).rows.map(row => row[0]), [1,3,5]);
  assert.equal(run(1,["8","8","2","","",""]).rows.length,0);
  assert.throws(() => run(1,["8","3","2","","",""]), /整除/);
  assert.throws(() => run(1,["8","2","2","","",""]), /可用行/);
});

test("binding respects per-print stock and diagonal joins", () => {
  assert.deepEqual(run(2,["20","2","0","10 5 10"]).rows.map(r => r[2]),[9.5,5,9.5]);
  assert.ok(run(2,["320","2","12","48×10"]).rows.every(r => r[2] === 8.875));
  assert.throws(() => run(2,["320","2","12","48x7"]), /90 英寸/);
  assert.throws(() => run(2,["320","2.1","12","48x7"]), /1\/8/);
});

test("gauge compares ranges exactly, including negative ease", () => {
  assert.deepEqual(run(3).rows.map(r=>r.at(-1)),["临界","偏松","偏紧","符合"]);
  assert.equal(run(3,["100","20","-6","-5","94","20",""]).rows[0].at(-1),"符合");
  assert.throws(() => run(3,["100","20","-6","-5","94","20","20"]), /测量误差/);
});

test("warp handles gaps, exact fits, and safe rounding", () => {
  assert.deepEqual(run(8).rows.map(r=>r[1]),["6.000","23.000","20.400"]);
  assert.match(run(8,["71","25","3","2","1","10","10","2"]).summary,/最多织 2 件/);
  assert.match(run(8,["0.3","0.1","","","","","",""]).summary,/最多织 3 件/);
  assert.equal(run(8,["1","2","0","0","0","0","0","3"]).rows[2][1],"0.333");
  assert.throws(() => run(8,["5","1","","","","100","",""]),/缩水率/);
});

test("hoop compares squared dimensions in both units without rounding", () => {
  assert.deepEqual(run(9).rows.map(r=>r[2]),["图案四角离边太近","合适","布料不够大"]);
  assert.match(run(9,["42","56","14","12.7","14.7","15","0","1","厘米"]).summary,/12.7 厘米/);
  assert.match(run(9,["42","56","14","4.999999","10","10","0","0","in"]).summary,/没有/);
});

const vm = require("node:vm");
const localizedSource = require("node:fs").readFileSync(require.resolve("./craft.js"), "utf8");
function localize(lang) {
  const context = {L: lang, trad: s => s.replaceAll("针","針").replaceAll("图","圖").replaceAll("织","織")};
  vm.runInNewContext(localizedSource, context);
  context.L = "zh";
  return context.craft;
}

for (const [lang,first,action,fit] of [
  ["en","Initial stitches","decrease 2 sts","Fits"],
  ["de","Maschen zu Beginn","2 M abnehmen","Passt"],
  ["ja","開始目数","2目減らす","適合"],
  ["tw","起始針数","减 2 針","合适"]
]) {
  test(lang + " translates labels, results and input errors while preserving dropdown values", () => {
    const local = localize(lang);
    assert.equal(local[1].fields[0][0],first);
    assert.equal(local[1].run(example(1)).rows[0][1],action);
    assert.equal(local[9].run(example(9)).rows[1][2],fit);
    for (const [id,tool] of Object.entries(local)) {
      const values = example(id);
      const result = tool.run(values);
      assert.equal(result.rows.length,run(id).rows.length);
      const verify = text => {
        assert.ok(text.length && !text.includes("undefined"));
        if (lang === "en" || lang === "de") assert.doesNotMatch(text,/[\u3400-\u9fff]/);
      };
      verify(JSON.stringify(result));
      for (const [i,[label,value,hint]] of tool.fields.entries()) {
        assert.equal(value,values[i]);
        verify(label);
        verify(hint);
        const invalid = values.slice();
        invalid[i] = "nan";
        assert.throws(() => tool.run(invalid), error => {
          verify(error.message);
          return true;
        });
      }
    }
  });
}
