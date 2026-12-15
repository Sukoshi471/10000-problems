(() => {
  "use strict";

  // Parse just one logical CSV record, including embedded newlines and doubled quotes.
  function header(input, label, separator) {
    const text = (input || "").replace(/^\uFEFF/, "");
    if (!text || /^[\r\n]/.test(text)) {
      throw new Error(label + "第一行为空。请先去掉空行和说明文字，再放入表头。");
    }
    const names = [];
    let value = "", quoted = false, closed = false;
    const detect = !separator;
    for (let i = 0; i <= text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === undefined) throw new Error(label + "有双引号未闭合，请检查第一条记录。");
        if (ch !== '"') value += ch;
        else if (text[i + 1] === '"') { value += '"'; i++; }
        else { quoted = false; closed = true; }
        continue;
      }
      if (ch === undefined || ch === "\r" || ch === "\n") {
        names.push(value);
        break;
      }
      if (detect && ",;\t|".includes(ch)) {
        if (separator && separator !== ch) {
          throw new Error("标准表头含多种分隔符，请给含分隔符的列名加英文双引号。");
        }
        separator = ch;
      }
      if (ch === separator) {
        names.push(value);
        value = "";
        closed = false;
      } else if (closed) {
        throw new Error(label + "的结束引号后应紧跟分隔符或换行，请检查两份表格的分隔符。");
      } else if (ch === '"') {
        if (value) throw new Error(label + "的引号位置不正确，请用英文双引号包住整个列名。");
        quoted = true;
      } else value += ch;
    }
    return { names, separator: separator || "," };
  }

  function normalized(value) {
    return value.trim().replace(/\s+/gu, " ").toLowerCase().replace(/ß/g, "ss").replace(/ς/g, "σ");
  }

  function issues(names) {
    const seen = new Map();
    const result = [];
    names.forEach((name, i) => {
      const key = normalized(name);
      if (!key) result.push(["空列名", "第 " + (i + 1) + " 列", "填写列名"]);
      else if (seen.has(key)) {
        result.push(["列名重复或过于相似", "第 " + seen.get(key) + "、" + (i + 1) + " 列", "改用不同名称"]);
      } else seen.set(key, i + 1);
    });
    return result;
  }

  function compare([template, file]) {
    const { names: expected, separator } = header(template, "标准表头");
    const problem = issues(expected)[0];
    if (problem) throw new Error("标准表头" + problem[1] + problem[0] + "，请先" + problem[2] + "。");
    const { names: actual } = header(file, "待查表头", separator);
    const rows = issues(actual);
    const reference = new Set(expected), incoming = new Set(actual);
    const shared = expected.filter(name => incoming.has(name));
    const positions = new Map(expected.map((name, i) => [name, i + 1]));
    for (const name of expected) {
      if (!incoming.has(name)) rows.push(["缺少", JSON.stringify(name), "核对标准表第 " + positions.get(name) + " 列"]);
    }
    let index = 0;
    for (const name of incoming) {
      if (!reference.has(name)) {
        if (name.trim()) rows.push(["多出", JSON.stringify(name), "确认是否需要保留"]);
      } else if (name !== shared[index++]) {
        rows.push(["顺序变化", JSON.stringify(name), "标准表中位于第 " + positions.get(name) + " 列"]);
      }
    }
    const summary = rows.length
      ? "发现 " + rows.length + " 项差异，请核对列名和顺序后再导入。"
      : "两份表头的 " + expected.length + " 列名称和顺序一致。数据行未检查。";
    if (!rows.length) rows.push(["一致", expected.length + " 列", "无需调整表头"]);
    return { summary, columns: ["检查结果", "列名或位置", "建议"], rows };
  }

  function inventory(text, label) {
    const counts = new Map(), flagged = [], stack = [];
    let given = [], middle = [], nameLine;
    function finishName() {
      if (middle.some(m => !given.some(g => g.includes(" " + m + " ")))) flagged.push(nameLine);
      given = [];
      middle = [];
    }
    const lines = (text || "").replace(/^\uFEFF/, "").split(/\r\n?|\n/);
    lines.forEach((line, i) => {
      if (!line.trim()) return;
      const match = /^([0-9]{1,3}) +(?:@[^@ \t]+@ +)?([A-Za-z0-9_]{1,64})(?: +(.*))?$/u.exec(line);
      if (!match) throw new Error(label + "第 " + (i + 1) + " 行格式异常，请使用 UTF-8 编码的 GEDCOM 文本。");
      const level = Number(match[1]), tag = match[2].toUpperCase();
      if (level > stack.length || level > 99) {
        throw new Error(label + "第 " + (i + 1) + " 行层级异常。请从第 0 层开始，不要跳级。");
      }
      if (level <= 1) finishName();
      stack.length = level;
      stack.push(tag);
      if (tag.startsWith("_")) {
        const path = stack.join("/");
        counts.set(path, (counts.get(path) || 0) + 1);
      }
      if (stack[0] === "INDI" && stack[1] === "NAME") {
        if (level === 1) nameLine = i + 1;
        if (level === 2 && match[3]?.trim()) {
          if (tag === "GIVN") given.push(" " + normalized(match[3]) + " ");
          if (tag === "_MIDN") middle.push(normalized(match[3]));
        }
      }
    });
    if (!stack.length) throw new Error("请先粘贴" + label + "或选择 .ged 文件。");
    finishName();
    return { counts, flagged };
  }

  function inspect([source, target]) {
    const before = inventory(source, "原始家谱");
    const after = target?.trim() ? inventory(target, "导出家谱") : null;
    const paths = new Set([...before.counts.keys(), ...(after ? after.counts.keys() : [])]);
    const rows = [];
    for (const path of [...paths].sort()) {
      const a = before.counts.get(path) || 0, b = after?.counts.get(path) || 0;
      rows.push(after ? [path, String(a), String(b), (b > a ? "+" : "") + (b - a)] : [path, String(a)]);
    }
    const review = report => report.flagged.length ? report.flagged.join("、") : "无";
    rows.push(after ? ["需核对的 NAME 行号", review(before), review(after), "—"]
                    : ["需核对的 NAME 行号", review(before)]);
    const summary = "找到 " + paths.size + " 种自定义标签路径。原始家谱中有 " + before.flagged.length +
      " 处中间名（_MIDN）未完整出现在名字（GIVN）中。" +
      (after ? "导出后有 " + after.flagged.length + " 处。标签数量的变化不能证明姓名是否保留。" : "") +
      "请按行号核对原文。";
    return { summary, columns: after ? ["项目", "原始家谱", "导出家谱", "数量变化"] : ["项目", "原始家谱"], rows };
  }

  globalThis.dataTools = {
    21: {
      fields: [
        ["标准表头", "订单号,商品,数量,单价", "粘贴正确的第一行。自动识别英文逗号、分号、制表符或竖线，单列默认用英文逗号。", "text"],
        ["待查表头", "订单号,数量,商品,备注", "使用相同的分隔符。只检查第一条记录，表头前的说明请先删除。", "text"]
      ],
      run: compare
    },
    25: {
      fields: [
        ["原始家谱", "0 HEAD\n0 @I1@ INDI\n1 NAME Jo Ray /Example/\n2 GIVN Jo\n2 _MIDN Ray\n0 TRLR",
          "粘贴 UTF-8 格式的 GEDCOM 文本，保留层级数字。结果只列标签路径、数量和行号。", "text"],
        ["再次导出的家谱（可选）", "", "导入新软件后再导出一份 .ged 来比较标签数量。留空只检查原始家谱。", "text"]
      ],
      run: inspect
    }
  };
})();
