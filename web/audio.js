(() => {
  "use strict";
  const locale = ["zh", "tw", "en", "ja", "de"].includes(globalThis.L) ? globalThis.L : "zh";
  const lang = locale === "tw" ? "zh-TW" : locale === "zh" ? "zh-CN" : locale;
  // Translate only UI literals. Document contents never go through the converter.
  function t(zh, en, ja, de, ...numbers) {
    const template = locale === "tw" ? globalThis.trad(zh) : {zh, en, ja, de}[locale];
    return template.replace(/\{(\d+)\}/g, (_, index) => numbers[index]);
  }
  function fail(message) { throw new Error(message); }
  function bad(n, message) { fail(t("第 {0} 行：", "Line {0}: ", "{0} 行目：", "Zeile {0}: ", n) + message); }
  function lines(text) {
    const list = String(text || "").replace(/^\uFEFF/, "").split(/\r\n?|\n/)
      .map((line, i) => [line, i + 1]).filter(([line]) => line.trim());
    if (!list.length) fail(t("请粘贴内容，或选择一个 UTF-8 文本文件。", "Paste text or choose a UTF-8 text file.", "テキストを貼り付けるか、UTF-8 のテキストファイルを選んでください。", "Text einfügen oder eine UTF-8-Textdatei auswählen."));
    return list;
  }
  function seconds(value, n, decimalOnly = false) {
    const input = value.trim();
    const match = /^(\d{1,9})(?::([0-5]\d)(?::([0-5]\d))?)?(?:[.,](\d{1,6}))?$/.exec(input);
    if (!match || (decimalOnly && /[:,]/.test(input))) {
      bad(n, decimalOnly ? t("请使用秒数，例如 65.25。", "Enter seconds, e.g. 65.25.", "秒数を入力してください。例：65.25", "Sekunden angeben, z. B. 65.25.") : t("时间请写成 1:05、01:02:03 或秒数，小数最多 6 位。", "Use 1:05, 01:02:03 or seconds with up to six decimal places.", "1:05、01:02:03 または秒数を入力してください。小数点以下は最大 6 桁です。", "1:05, 01:02:03 oder Sekunden mit bis zu sechs Nachkommastellen eingeben."));
    }
    let whole = Number(match[1]);
    if (match[2]) whole = whole * 60 + Number(match[2]);
    if (match[3]) whole = whole * 60 + Number(match[3]);
    if (whole > 999999999) bad(n, t("时间过长，请检查小时数。", "Time too large. Check the hours.", "時間が長すぎます。時間の桁を確認してください。", "Zeit zu groß. Bitte die Stunden prüfen."));
    return whole * 1000000 + Number((match[4] || "").padEnd(6, "0"));
  }
  const stamp = us => Math.floor(us / 1000000) + "." + String(us % 1000000).padStart(6, "0");
  function title(text, n) {
    if (!text.trim() || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(text))
      bad(n, t("请填写单行标题，去掉制表符和控制字符。", "Enter a single-line title without tabs or control characters.", "タイトルはタブや制御文字を含めず、1 行で入力してください。", "Einzeiligen Titel ohne Tabulatoren oder Steuerzeichen eingeben."));
    return text.trim();
  }
  function labels(rows) {
    return {
      summary: t("已生成 {0} 条标签。下载后，在 Audacity 中打开对应音频，再导入标签文件。", "Labels created: {0}. Download the file, open the audio in Audacity and import the labels.", "ラベルを {0} 件作成しました。ファイルをダウンロードし、Audacity で音声を開いてラベルを読み込んでください。", "Erstellte Textmarken: {0}. Datei herunterladen, Audio in Audacity öffnen und Textmarken importieren.", rows.length),
      columns: [t("开始（秒）", "Start (s)", "開始（秒）", "Start (s)"), t("结束（秒）", "End (s)", "終了（秒）", "Ende (s)"), t("标题", "Title", "タイトル", "Titel")], rows,
      download: rows.map(row => row.join("\t") + "\n").join(""), filename: t("标签.txt", "labels.txt", "ラベル.txt", "Textmarken.txt")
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
      } else if (closed || (ch === '"' && field)) bad(n, t("引号位置不正确，请检查表格。", "Check the placement of quotation marks.", "引用符の位置を確認してください。", "Position der Anführungszeichen prüfen."));
      else if (ch === '"') quoted = true;
      else field += ch;
    }
    if (quoted) bad(n, t("引号未闭合，请把每条记录放在一行。", "Close the quotation marks and keep each record on one line.", "引用符を閉じ、1 行に 1 件ずつ入力してください。", "Anführungszeichen schließen und jeden Eintrag auf eine Zeile beschränken."));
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
        bad(n, t("表头请用 start,title 或 start,end,title。", "Use start,title or start,end,title as the header.", "見出し行は start,title または start,end,title にしてください。", "Als Kopfzeile start,title oder start,end,title verwenden."));
      if (!list.length) fail(t("请在表头下填写至少一行数据。", "Add at least one row below the header.", "見出しの下に 1 行以上入力してください。", "Unter der Kopfzeile mindestens eine Datenzeile einfügen."));
    }
    let last = -1;
    return labels(list.map(([line, n]) => {
      let begin, finish, name;
      if (header) {
        const fields = splitRow(line, separator, n);
        if (fields.length !== header.length) bad(n, t("列数与表头不一致，请检查分隔符。", "Column count differs from the header. Check the separator.", "見出しと列数が異なります。区切り文字を確認してください。", "Spaltenzahl weicht von der Kopfzeile ab. Trennzeichen prüfen."));
        begin = fields[header.indexOf("start")];
        finish = fields[header.indexOf("end")];
        name = fields[header.indexOf("title")];
      } else {
        const match = /^([0-9:.,]+)(?:\s*[-–—]\s*|\s+)(.+)$/.exec(line.trim());
        if (!match || /^[-–—]$/.test(match[2])) bad(n, t("请按“00:15 开场”或“00:15 - 开场”填写。", "Try “00:15 Intro” or “00:15 - Intro”.", "「00:15 開始」または「00:15 - 開始」の形式で入力してください。", "„00:15 Auftakt“ oder „00:15 - Auftakt“ eingeben."));
        begin = match[1]; name = match[2];
      }
      const start = seconds(begin, n);
      const end = finish && finish.trim() ? seconds(finish, n) : start;
      if (end < start) bad(n, t("结束时间不能早于开始时间。", "End time cannot precede start time.", "終了時刻は開始時刻以降にしてください。", "Das Ende darf nicht vor dem Start liegen."));
      if (start < last) bad(n, t("请按开始时间从早到晚排列。", "Sort by start time, earliest first.", "開始時刻の早い順に並べてください。", "Nach aufsteigender Startzeit sortieren."));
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
      if (parts.length < 2) bad(n, t("请从 Audacity 导出标准标签 TXT，起止秒数之间用制表符分隔。", "Export a standard Audacity label TXT with a tab between start and end seconds.", "Audacity の標準ラベル TXT を書き出してください。開始秒と終了秒はタブで区切ります。", "Standard-Textmarken aus Audacity als TXT exportieren. Start und Ende in Sekunden mit Tabulator trennen."));
      const start = seconds(parts[0], n, true), end = seconds(parts[1], n, true);
      if (start > end) bad(n, t("结束时间不能早于开始时间。", "End time cannot precede start time.", "終了時刻は開始時刻以降にしてください。", "Das Ende darf nicht vor dem Start liegen."));
      const body = parts.slice(2).join(" ");
      return [String(n), clock(start), clock(end), body.trim() ? title(body, n) : ""];
    });
    const people = Number(count);
    if (!Number.isInteger(people) || people < 1 || people > data.length)
      fail(t("校对人数应为 1 到 {0} 之间的整数，不能超过标签条数。", "Enter a whole number of reviewers from 1 to {0}, at most one per label.", "校正人数は 1 から {0} までの整数にしてください。ラベル数を超えることはできません。", "Anzahl der Prüfenden als ganze Zahl von 1 bis {0} angeben, höchstens eine Person pro Textmarke.", data.length));
    const rows = [];
    const weights = data.map(row => Math.max(1, Array.from(row[3]).length));
    let remaining = weights.reduce((a, b) => a + b, 0), i = 0;
    let html = '<!doctype html><html lang="' + lang + '"><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">' +
      '<title>' + t("录音校对表", "Transcript review", "文字起こし校正表", "Transkriptprüfung") + '</title><style>body{max-width:60rem;margin:2rem auto;padding:0 1rem;font:1rem/1.6 system-ui;color:#163744}' +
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
      html += "<section><h2>" + t("校对任务 {0} / {1} · {2} 条", "Section {0} / {1} · Labels: {2}", "担当 {0} / {1} · {2} 件", "Abschnitt {0} / {1} · Textmarken: {2}", group, people, i - begin) + "</h2>";
      for (const row of data.slice(begin, i)) {
        rows.push([group, ...row]);
        html += "<p>□ <small>" + t("原文第 {0} 行　", "Source line {0} · ", "原文 {0} 行目　", "Originalzeile {0} · ", row[0]) + row[1] + " – " + row[2] +
          "</small> <bdi>" + escape(row[3]) + "</bdi></p>";
      }
      html += "</section>";
    }
    return {
      summary: t("已按文字量把 {0} 条标签分成 {1} 份。时间向下取整到秒。下载后用浏览器打开并打印，每份另起一页。", "Labels: {0}. Sections by text length: {1}. Times round down to whole seconds. Open the download in a browser to print each section on a fresh page.", "ラベル {0} 件を文字数に応じて {1} 組に分けました。秒未満は切り捨てています。ダウンロード後にブラウザーで開いて印刷すると、各組が新しいページから始まります。", "Textmarken: {0}. Abschnitte nach Textlänge: {1}. Zeiten sind auf ganze Sekunden abgerundet. Zum Drucken die Datei im Browser öffnen. Jeder Abschnitt beginnt auf einer neuen Seite.", data.length, people),
      columns: [t("分组", "Section", "担当", "Abschnitt"), t("原文行号", "Source line", "原文行番号", "Originalzeile"), t("开始", "Start", "開始", "Start"), t("结束", "End", "終了", "Ende"), t("内容", "Text", "本文", "Text")], rows,
      download: html + "</body></html>", filename: t("录音校对表.html", "transcript-review.html", "文字起こし校正表.html", "Transkriptprüfung.html")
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
        if (file) bad(n, t("发现多个 FILE。只支持整张专辑共用一个音频文件的 CUE。", "Multiple FILE entries found. Use a CUE sheet for one audio file.", "FILE が複数あります。音声ファイルが 1 つの CUE を使用してください。", "Mehrere FILE-Einträge gefunden. Nur CUE-Dateien für eine einzelne Audiodatei verwenden."));
        if (!/^(?:"[^"]+"|[^"\s]+)\s+[a-z0-9]+$/i.test(value)) bad(n, t("请检查 FILE 声明，例如 FILE \"disc.flac\" WAVE。", "Check the declaration, e.g. FILE \"disc.flac\" WAVE.", "FILE の指定を確認してください。例：FILE \"disc.flac\" WAVE", "Dateiangabe prüfen, z. B. FILE \"disc.flac\" WAVE."));
        file = true;
      } else if (key === "TRACK") {
        if (!file) bad(n, t("请先声明 FILE。", "Declare FILE first.", "先に FILE を指定してください。", "Zuerst FILE angeben."));
        if (track && index !== 1) bad(n, t("上一曲缺少 INDEX 01。", "The previous track has no INDEX 01.", "前の曲に INDEX 01 がありません。", "Beim vorherigen Titel fehlt INDEX 01."));
        const match = /^(\d{2})\s+AUDIO$/i.exec(value);
        if (!match || +match[1] <= track) bad(n, t("曲号应递增，例如 TRACK 01 AUDIO。", "Use increasing track numbers, e.g. TRACK 01 AUDIO.", "曲番号を昇順にしてください。例：TRACK 01 AUDIO", "Aufsteigende Titelnummern verwenden, z. B. TRACK 01 AUDIO."));
        track = +match[1]; index = -1; name = "";
      } else if (key === "TITLE") {
        if (!track) continue;
        if (index >= 0 || name) bad(n, t("每曲只写一个 TITLE，放在 INDEX 前。", "Use one TITLE per track before INDEX.", "各曲に TITLE を 1 つだけ、INDEX の前に指定してください。", "Pro Titel nur ein TITLE vor INDEX verwenden."));
        name = title(value.replace(/^"(.*)"$/, "$1"), n);
        if (name.includes('"')) bad(n, t("请检查曲名的双引号。", "Check the double quotes around the track title.", "曲名の二重引用符を確認してください。", "Doppelte Anführungszeichen um den Titel prüfen."));
      } else if (key === "INDEX") {
        const match = /^(0[01])\s+(\d{2,5}):([0-5]\d):(\d{2})$/.exec(value);
        if (!track || !match || +match[4] >= 75)
          bad(n, t("请在 TRACK 后填写 INDEX 00 或 01，格式为 分:秒:帧，帧数为 00 至 74。", "After TRACK, enter INDEX 00 or 01 as MM:SS:FF with frames 00–74.", "TRACK の後に INDEX 00 または 01 を分:秒:フレームで指定してください。フレームは 00～74 です。", "Nach TRACK folgt INDEX 00 oder 01 im Format MM:SS:FF mit Frames von 00 bis 74."));
        const position = (+match[2] * 60 + +match[3]) * 75 + +match[4];
        if (position <= last || +match[1] <= index) bad(n, t("索引或时间重复、倒序，请检查。", "Check for duplicate or out-of-order indexes or times.", "インデックスや時刻の重複と順序を確認してください。", "Indizes und Zeiten auf Wiederholungen und Reihenfolge prüfen."));
        last = position; index = +match[1];
        if (index === 1) {
          const time = stamp(Math.round(position * 1000000 / 75));
          rows.push([time, time, name || t("曲目 ", "Track ", "トラック ", "Titel ") + String(track).padStart(2, "0")]);
        }
      } else bad(n, t("不支持这条指令，请使用标准单文件音频 CUE。", "Unsupported command. Use a standard single-file audio CUE.", "未対応の命令です。音声ファイルが 1 つの標準 CUE を使用してください。", "Unbekannte Anweisung. Standard-CUE für eine einzelne Audiodatei verwenden."));
    }
    if (!track || index !== 1) fail(t("请确认有音轨，并且最后一曲包含 INDEX 01。", "Include an audio track and make sure the last track contains INDEX 01.", "音声トラックがあり、最後の曲に INDEX 01 があるか確認してください。", "Mindestens einen Audiotitel angeben und beim letzten Titel INDEX 01 prüfen."));
    return {...labels(rows), filename: t("曲目标记.txt", "track-labels.txt", "曲ラベル.txt", "Titelmarken.txt")};
  }

  globalThis.audio = {
    11: {fields: [[t("章节笔记或表格", "Chapter notes or table", "章のメモまたは表", "Kapitelnotizen oder Tabelle"), t("00:00 开场\n01:05.25 - 嘉宾介绍\n12:30 - 听众提问", "00:00 Intro\n01:05.25 - Meet the guest\n12:30 - Listener questions", "00:00 はじめに\n01:05.25 - ゲスト紹介\n12:30 - リスナーからの質問", "00:00 Auftakt\n01:05.25 - Unser Gast\n12:30 - Fragen aus dem Publikum"),
      t("每行写“时间 标题”或“时间 - 标题”。也可用表头为 start,end,title 的 CSV 或制表符表格。结束时间留空可生成单点标签。", "Enter “time title” or “time - title” per line. CSV and tab-separated tables can use start,end,title. Leave end blank for a point label.", "各行に「時刻 タイトル」または「時刻 - タイトル」を入力します。CSV やタブ区切り表では見出しを start,end,title にします。終了時刻を空欄にするとポイントラベルになります。", "Pro Zeile „Zeit Titel“ oder „Zeit - Titel“ eingeben. Für CSV oder Tabulatoren die Kopfzeile start,end,title verwenden. Für eine Punktmarke das Ende leer lassen."), "text"]], run: chapters},
    12: {fields: [[t("Audacity 标签文本", "Audacity label text", "Audacity ラベルテキスト", "Audacity-Textmarken"), t("0.000000\t12.500000\t欢迎收听\n12.500000\t46.000000\t今天聊聊声音的采集\n46.000000\t62.000000\t设备演示", "0.000000\t12.500000\tWelcome\n12.500000\t46.000000\tRecording sound\n46.000000\t62.000000\tEquipment demo", "0.000000\t12.500000\tようこそ\n12.500000\t46.000000\t音の収録について\n46.000000\t62.000000\t機材の実演", "0.000000\t12.500000\tWillkommen\n12.500000\t46.000000\tTon aufnehmen\n46.000000\t62.000000\tGerätevorführung"),
      t("选择 Audacity 导出的标准 TXT。每行依次为开始秒数、结束秒数和文字，列间用制表符分隔。", "Choose a standard Audacity label TXT. Separate start seconds, end seconds and text with tabs.", "Audacity の標準ラベル TXT を選択します。各行の開始秒、終了秒、本文はタブで区切ります。", "Standard-TXT mit Audacity-Textmarken auswählen. Start und Ende in Sekunden sowie Text durch Tabulatoren trennen."), "text"],
      [t("校对人数", "Reviewers", "校正人数", "Anzahl der Prüfenden"), "2", t("自己校对填 1。每位校对者分到连续的一段。", "Enter 1 if working alone. Each person gets a continuous section.", "1 人で校正する場合は 1 と入力します。各担当者に連続した範囲を割り当てます。", "Für eine Einzelprüfung 1 eingeben. Jede Person erhält einen zusammenhängenden Abschnitt.")]], run: review},
    13: {fields: [[t("单个 CUE 曲目表", "Single CUE sheet", "CUE シート 1 枚", "Einzelne CUE-Datei"), 'FILE "album.flac" WAVE\n  TRACK 01 AUDIO\n    TITLE "' + t("序曲", "Overture", "序曲", "Ouvertüre") + '"\n    INDEX 01 00:00:00\n  TRACK 02 AUDIO\n    TITLE "' + t("远行", "Journey", "旅立ち", "Aufbruch") + '"\n    INDEX 01 03:10:15',
      t("选择 UTF-8 编码的 .cue 文件。一次处理一张共用同一音频文件的专辑，无需选择音频。批量处理可用命令行版。", "Choose a UTF-8 .cue file for an album stored in one audio file. No audio needed. Use the command line for batches.", "アルバム全体が 1 つの音声ファイルに入った UTF-8 の .cue を選択します。音声は不要です。一括処理にはコマンドライン版を使用してください。", "Eine UTF-8-Datei mit Endung .cue für ein Album in einer Audiodatei auswählen. Die Audiodatei wird nicht benötigt. Für Stapelverarbeitung die Kommandozeile nutzen."), "text"]], run: cue}
  };
})();
