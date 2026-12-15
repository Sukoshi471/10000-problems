(() => {
  "use strict";
  function fail(message) { throw new Error(message); }
  function bad(n, message) { fail("第 " + n + " 行：" + message); }
  function lines(text) {
    const list = String(text || "").replace(/^\uFEFF/, "").split(/\r\n?|\n/)
      .map((line, i) => [line, i + 1]).filter(([line]) => line.trim());
    if (!list.length) fail("请粘贴内容，或选择一个 UTF-8 文本文件。");
    return list;
  }
  function seconds(value, n, decimalOnly = false) {
    const input = value.trim();
    const match = /^(\d{1,9})(?::([0-5]\d)(?::([0-5]\d))?)?(?:[.,](\d{1,6}))?$/.exec(input);
    if (!match || (decimalOnly && /[:,]/.test(input))) {
      bad(n, decimalOnly ? "请使用秒数，例如 65.25。" : "时间请写成 1:05、01:02:03 或秒数，小数最多 6 位。");
    }
    let whole = Number(match[1]);
    if (match[2]) whole = whole * 60 + Number(match[2]);
    if (match[3]) whole = whole * 60 + Number(match[3]);
    if (whole > 999999999) bad(n, "时间过长，请检查小时数。");
    return whole * 1000000 + Number((match[4] || "").padEnd(6, "0"));
  }
  const stamp = us => Math.floor(us / 1000000) + "." + String(us % 1000000).padStart(6, "0");
  function title(text, n) {
    if (!text.trim() || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(text))
      bad(n, "请填写单行标题，去掉制表符和控制字符。");
    return text.trim();
  }
  function labels(rows) {
    return {
      summary: "已生成 " + rows.length + " 条标签。下载后，在 Audacity 中打开对应音频，再导入标签文件。",
      columns: ["开始（秒）", "结束（秒）", "标题"], rows,
      download: rows.map(row => row.join("\t") + "\n").join(""), filename: "标签.txt"
    };
  }

  function splitRow(line, delimiter, n) {
    const fields = [];
    let field = "", quoted = false, closed = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch !== '"') field += ch;
        else if (line[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; closed = true; }
      } else if (ch === delimiter) {
        fields.push(field); field = ""; closed = false;
      } else if (closed || (ch === '"' && field)) bad(n, "引号位置不正确，请检查表格。");
      else if (ch === '"') quoted = true;
      else field += ch;
    }
    if (quoted) bad(n, "引号未闭合，请把每条记录放在一行。");
    fields.push(field);
    return fields;
  }

  function chapters([text]) {
    const list = lines(text);
    let header, separator;
    if (/^"?(start|end|title)"?\s*[,;\t]/i.test(list[0][0])) {
      const [first, n] = list.shift();
      separator = first.match(/[,;\t]/)[0];
      header = splitRow(first, separator, n).map(x => x.trim().toLowerCase());
      if (!["start,title", "end,start,title"].includes([...header].sort().join(",")))
        bad(n, "表头请用 start,title 或 start,end,title。");
      if (!list.length) fail("请在表头下填写至少一行数据。");
    }
    let last = -1;
    return labels(list.map(([line, n]) => {
      let begin, finish, name;
      if (header) {
        const fields = splitRow(line, separator, n);
        if (fields.length !== header.length) bad(n, "列数与表头不一致，请检查分隔符。");
        begin = fields[header.indexOf("start")];
        finish = fields[header.indexOf("end")];
        name = fields[header.indexOf("title")];
      } else {
        const match = /^(\S+)\s+[-–—]\s+(.+)$/.exec(line.trim());
        if (!match) bad(n, "请按“00:15 - 开场”填写，短横线两边留空格。");
        begin = match[1]; name = match[2];
      }
      const start = seconds(begin, n);
      const end = finish && finish.trim() ? seconds(finish, n) : start;
      if (end < start) bad(n, "结束时间不能早于开始时间。");
      if (start < last) bad(n, "请按开始时间从早到晚排列。");
      last = start;
      return [stamp(start), stamp(end), title(name, n)];
    }));
  }

  function clock(us) {
    const s = Math.floor(us / 1000000);
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
      .map(x => String(x).padStart(2, "0")).join(":");
  }
  function escape(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function review([text, count = "1"]) {
    const data = lines(text).map(([line, n]) => {
      const parts = line.split("\t");
      if (parts.length < 2) bad(n, "请从 Audacity 导出标准标签 TXT，起止秒数之间用制表符分隔。");
      const start = seconds(parts[0], n, true), end = seconds(parts[1], n, true);
      if (start > end) bad(n, "结束时间不能早于开始时间。");
      const body = parts.slice(2).join(" ");
      return [String(n), clock(start), clock(end), body.trim() ? title(body, n) : ""];
    });
    const people = Number(count);
    if (!Number.isInteger(people) || people < 1 || people > data.length)
      fail("校对人数应为 1 到 " + data.length + " 之间的整数，不能超过标签条数。");
    const rows = [];
    const weights = data.map(row => Math.max(1, Array.from(row[3]).length));
    let remaining = weights.reduce((a, b) => a + b, 0), i = 0;
    let html = '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">' +
      '<title>录音校对表</title><style>body{max-width:60rem;margin:2rem auto;padding:0 1rem;font:1rem/1.6 system-ui;color:#163744}' +
      'p{overflow-wrap:anywhere;border-bottom:1px solid #abb;padding:.6rem 0}small{color:#075c56}' +
      '@media print{section+section{break-before:page}p{break-inside:avoid;padding-bottom:1.5rem}h2{break-after:avoid}}</style><body>';
    for (let left = people; left > 0; left--) {
      const group = String(people - left + 1);
      const begin = i;
      let size = weights[i++];
      while (i <= data.length - left) {
        if (left > 1 && Math.abs((size + weights[i]) * left - remaining) >= Math.abs(size * left - remaining)) break;
        size += weights[i++];
      }
      remaining -= size;
      html += "<section><h2>校对任务 " + group + " / " + people + " · " + (i - begin) + " 条</h2>";
      for (const row of data.slice(begin, i)) {
        rows.push([group, ...row]);
        html += "<p>□ <small>原文第 " + row[0] + " 行　" + row[1] + " – " + row[2] +
          "</small> <bdi>" + escape(row[3]) + "</bdi></p>";
      }
      html += "</section>";
    }
    return {
      summary: "已按文字量把 " + data.length + " 条标签分成 " + people +
        " 份。时间向下取整到秒。下载后用浏览器打开并打印，每份另起一页。",
      columns: ["分组", "原文行号", "开始", "结束", "内容"], rows,
      download: html + "</body></html>", filename: "录音校对表.html"
    };
  }

  function cue([text]) {
    const rows = [];
    let file = false, track = 0, index = -1, last = -1, name = "";
    for (const [line, n] of lines(text)) {
      const [, cmd, value = ""] = /^(\S+)(?:\s+(.+))?$/s.exec(line.trim());
      const key = cmd.toUpperCase();
      if (["REM", "PERFORMER", "SONGWRITER", "ISRC", "CATALOG", "FLAGS", "CDTEXTFILE"].includes(key)) continue;
      if (key === "FILE") {
        if (file) bad(n, "发现多个 FILE。只支持整张专辑共用一个音频文件的 CUE。");
        if (!/^(?:"[^"]+"|[^"\s]+)\s+[a-z0-9]+$/i.test(value)) bad(n, "请检查 FILE 声明，例如 FILE \"disc.flac\" WAVE。");
        file = true;
      } else if (key === "TRACK") {
        if (!file) bad(n, "请先声明 FILE。");
        if (track && index !== 1) bad(n, "上一曲缺少 INDEX 01。");
        const match = /^(\d{2})\s+AUDIO$/i.exec(value);
        if (!match || +match[1] <= track) bad(n, "曲号应递增，例如 TRACK 01 AUDIO。");
        track = +match[1]; index = -1; name = "";
      } else if (key === "TITLE") {
        if (!track) continue;
        if (index >= 0 || name) bad(n, "每曲只写一个 TITLE，放在 INDEX 前。");
        name = title(value.replace(/^"(.*)"$/, "$1"), n);
        if (name.includes('"')) bad(n, "请检查曲名的双引号。");
      } else if (key === "INDEX") {
        const match = /^(0[01])\s+(\d{2,5}):([0-5]\d):(\d{2})$/.exec(value);
        if (!track || !match || +match[4] >= 75)
          bad(n, "请在 TRACK 后填写 INDEX 00 或 01，格式为 分:秒:帧，帧数为 00 至 74。");
        const position = (+match[2] * 60 + +match[3]) * 75 + +match[4];
        if (position <= last || +match[1] <= index) bad(n, "索引或时间重复、倒序，请检查。");
        last = position; index = +match[1];
        if (index === 1) {
          const time = stamp(Math.round(position * 1000000 / 75));
          rows.push([time, time, name || "Track " + String(track).padStart(2, "0")]);
        }
      } else bad(n, "不支持这条指令，请使用标准单文件音频 CUE。");
    }
    if (!track || index !== 1) fail("请确认有音轨，并且最后一曲包含 INDEX 01。");
    return {...labels(rows), filename: "曲目标记.txt"};
  }

  globalThis.audio = {
    11: {fields: [["章节笔记或表格", "00:00 - 开场\n01:05.25 - 嘉宾介绍\n12:30 - 听众提问",
      "每行写“时间 - 标题”。也可用表头为 start,end,title 的 CSV 或制表符表格。结束时间留空可生成单点标签。", "text"]], run: chapters},
    12: {fields: [["Audacity 标签文本", "0.000000\t12.500000\t欢迎收听\n12.500000\t46.000000\t今天聊聊声音的采集\n46.000000\t62.000000\t设备演示",
      "选择 Audacity 导出的标准 TXT。每行依次为开始秒数、结束秒数和文字，列间用制表符分隔。", "text"],
      ["校对人数", "2", "自己校对填 1。每位校对者分到连续的一段。"]], run: review},
    13: {fields: [["单个 CUE 曲目表", 'FILE "album.flac" WAVE\n  TRACK 01 AUDIO\n    TITLE "序曲"\n    INDEX 01 00:00:00\n  TRACK 02 AUDIO\n    TITLE "远行"\n    INDEX 01 03:10:15',
      "选择 UTF-8 编码的 .cue 文件。一次处理一张共用同一音频文件的专辑，无需选择音频。批量处理可用命令行版。", "text"]], run: cue}
  };
})();
