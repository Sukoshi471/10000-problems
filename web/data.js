(() => {
  "use strict";
  const lang = globalThis.L || "zh";
  const locale = ["zh", "en", "ja", "de"].indexOf(lang);
  function ui(zh, en, ja, de) {
    if (lang === "tw") return globalThis.trad(zh);
    return [zh, en, ja, de][locale] || zh;
  }
  const words = {
    template: ui("标准表头", "Reference header", "基準の見出し行", "Referenzkopfzeile"),
    incoming: ui("待查表头", "Header to check", "確認する見出し行", "Zu prüfende Kopfzeile"),
    templateExample: ui("订单号,商品,数量,单价", "Order ID,Product,Quantity,Unit price", "注文番号,商品,数量,単価", "Bestellnummer,Artikel,Menge,Stückpreis"),
    incomingExample: ui("订单号,数量,商品,备注", "Order ID,Quantity,Product,Notes", "注文番号,数量,商品,備考", "Bestellnummer,Menge,Artikel,Anmerkungen"),
    templateHint: ui("粘贴正确的第一行。自动识别英文逗号、分号、制表符或竖线，单列默认用英文逗号。",
      "Paste the expected first row. Commas, semicolons, tabs and vertical bars are detected automatically. A single column defaults to a comma.",
      "正しい先頭行を貼り付けます。カンマ、セミコロン、タブ、縦棒を自動判別します。1列のみの場合はカンマを使用します。",
      "Die erwartete erste Zeile einfügen. Komma, Semikolon, Tabulator und senkrechter Strich werden erkannt. Bei nur einer Spalte gilt das Komma."),
    incomingHint: ui("使用相同的分隔符。只检查第一条记录，表头前的说明请先删除。",
      "Use the same separator. Only the first record is checked. Remove introductory notes first.",
      "同じ区切り文字を使います。最初のレコードのみ確認するので、見出しの前の説明文は削除してください。",
      "Dasselbe Trennzeichen verwenden. Nur der erste Datensatz wird geprüft. Hinweise vor der Kopfzeile bitte entfernen."),
    empty: ui("第一行为空。请先去掉空行和说明文字，再放入表头。", " has an empty first line. Remove any blank lines or notes above the header.", "の先頭行が空です。見出しの前の空行や説明文を削除してください。", " enthält eine leere erste Zeile. Leerzeilen oder Hinweise vor der Kopfzeile entfernen."),
    openQuote: ui("有双引号未闭合，请检查第一条记录。", " has an unclosed quote. Check the first record.", "の引用符が閉じていません。先頭のレコードを確認してください。", " enthält ein offenes Anführungszeichen. Bitte den ersten Datensatz prüfen."),
    mixed: ui("标准表头含多种分隔符，请给含分隔符的列名加英文双引号。", "The reference header mixes separators. Enclose names containing separators in double quotes.", "基準の見出し行に複数の区切り文字があります。区切り文字を含む列名は半角の二重引用符で囲んでください。", "Die Referenzkopfzeile enthält mehrere Trennzeichen. Spaltennamen mit Trennzeichen in doppelte Anführungszeichen setzen."),
    trailing: ui("的结束引号后应紧跟分隔符或换行，请检查两份表格的分隔符。", " needs a separator or line break after a closing quote. Check both separators.", "の閉じ引用符の直後には区切り文字か改行が必要です。両方の区切り文字を確認してください。", " benötigt nach dem schließenden Anführungszeichen ein Trennzeichen oder einen Zeilenumbruch. Beide Trennzeichen prüfen."),
    misplaced: ui("的引号位置不正确，请用英文双引号包住整个列名。", " has a misplaced quote. Enclose the entire column name in double quotes.", "の引用符の位置が不正です。列名全体を半角の二重引用符で囲んでください。", " enthält ein falsch gesetztes Anführungszeichen. Den gesamten Spaltennamen in doppelte Anführungszeichen setzen."),
    blank: ui("空列名", "Blank name", "列名が空です", "Spaltenname fehlt"),
    fill: ui("填写列名", "Enter a column name", "列名を入力してください", "Spaltennamen eintragen"),
    collision: ui("列名重复或过于相似", "Duplicate or similar names", "列名が重複または類似しています", "Gleiche oder ähnliche Spaltennamen"),
    rename: ui("改用不同名称", "Choose distinct names", "異なる名前を付けてください", "Unterschiedliche Namen wählen"),
    col: ui("第 {0} 列", "Column {0}", "{0} 列目", "Spalte {0}"),
    pair: ui("第 {0}、{1} 列", "Columns {0} and {1}", "{0} 列目と {1} 列目", "Spalten {0} und {1}"),
    missing: ui("缺少", "Missing", "不足", "Fehlt"),
    extra: ui("多出", "Extra", "追加", "Zusätzlich"),
    added: ui("确认是否需要保留", "Decide whether to keep it", "残すかどうか確認してください", "Prüfen, ob die Spalte benötigt wird"),
    position: ui("核对标准表第 {0} 列", "Check reference column {0}", "基準の {0} 列目を確認してください", "Spalte {0} der Referenz prüfen"),
    moved: ui("顺序变化", "Order changed", "順序が変更されています", "Reihenfolge geändert"),
    oldPosition: ui("标准表中位于第 {0} 列", "Reference position {0}", "基準では {0} 列目", "In der Referenz an Position {0}"),
    diff: ui("发现 {0} 项差异，请核对列名和顺序后再导入。", "Differences found ({0}). Check names and order before importing.", "相違点が {0} 件あります。取り込む前に列名と順序を確認してください。", "Abweichungen gefunden ({0}). Vor dem Import Namen und Reihenfolge prüfen."),
    same: ui("两份表头的 {0} 列名称和顺序一致。数据行未检查。", "Column names and order match ({0} total). Data rows were not checked.", "全 {0} 列の名前と順序が一致しました。データ行は確認していません。", "Namen und Reihenfolge stimmen überein ({0} insgesamt). Datenzeilen wurden nicht geprüft."),
    match: ui("一致", "Match", "一致", "Übereinstimmung"),
    total: ui("{0} 列", "Column count {0}", "{0} 列", "Spaltenanzahl {0}"),
    unchanged: ui("无需调整表头", "No header changes needed", "見出しの変更は不要です", "Keine Änderung nötig"),
    result: ui("检查结果", "Result", "結果", "Ergebnis"),
    column: ui("列名或位置", "Name or position", "列名または位置", "Name oder Position"),
    action: ui("建议", "Suggestion", "対応", "Empfehlung"),
    source: ui("原始家谱", "Original tree", "元の家系図", "Ursprünglicher Stammbaum"),
    target: ui("导出家谱", "Exported tree", "出力後の家系図", "Exportierter Stammbaum"),
    optional: ui("再次导出的家谱（可选）", "Re-exported tree (optional)", "再出力した家系図（任意）", "Erneut exportierter Stammbaum (optional)"),
    sourceHint: ui("粘贴 UTF-8 格式的 GEDCOM 文本，保留层级数字。结果只列标签路径、数量和行号。",
      "Paste UTF-8 GEDCOM text with the level numbers. Results show only tag paths, counts and line numbers.",
      "階層番号を残したまま UTF-8 の GEDCOM テキストを貼り付けます。結果にはタグのパス、件数、行番号だけを表示します。",
      "GEDCOM-Text in UTF-8 mit Ebenennummern einfügen. Angezeigt werden nur Tag-Pfade, Anzahlen und Zeilennummern."),
    targetHint: ui("导入新软件后再导出一份 .ged 来比较标签数量。留空只检查原始家谱。",
      "Export a .ged file from the new software to compare tag counts. Leave blank to check only the original.",
      "新しいソフトで再出力した .ged ファイルを使ってタグの件数を比較できます。空欄なら元の家系図のみを確認します。",
      "Nach dem Import eine .ged-Datei aus dem neuen Programm exportieren, um die Anzahl der Tags zu vergleichen. Leer lassen, um nur das Original zu prüfen."),
    example: ui("小 明 /陈/", "Jo Ray /Example/", "さくら メイ /田中/", "Anna Marie /Beispiel/"),
    invalid: ui("第 {0} 行格式异常，请使用 UTF-8 编码的 GEDCOM 文本。", " has invalid formatting on line {0}. Use UTF-8 GEDCOM text.", "の {0} 行目の形式が不正です。UTF-8 の GEDCOM テキストを使ってください。", " enthält einen Formatfehler in Zeile {0}. GEDCOM-Text in UTF-8 verwenden."),
    nesting: ui("第 {0} 行层级异常。请从第 0 层开始，不要跳级。", " has invalid nesting on line {0}. Start at level 0 and do not skip levels.", "の {0} 行目の階層が不正です。階層 0 から始め、途中の階層を飛ばさないでください。", " enthält eine ungültige Ebene in Zeile {0}. Bei Ebene 0 beginnen und keine Ebene überspringen."),
    required: ui("请先粘贴原始家谱或选择 .ged 文件。", "Paste the original tree or choose a .ged file.", "元の家系図を貼り付けるか .ged ファイルを選択してください。", "Ursprünglichen Stammbaum einfügen oder eine .ged-Datei auswählen."),
    review: ui("需核对的 NAME 行号", "NAME lines to review", "要確認の NAME 行番号", "Zu prüfende NAME-Zeilen"),
    none: ui("无", "None", "なし", "Keine"),
    list: ui("、", ", ", "、", ", "),
    count: ui("找到 {0} 种自定义标签路径。原始家谱中有 {1} 处中间名（_MIDN）未完整出现在名字（GIVN）中。",
      "Found {0} distinct custom tag paths. Original entries with a middle name (_MIDN) missing in whole or in part from GIVN: {1}. ",
      "独自タグのパスは {0} 種類です。元の家系図でミドルネーム（_MIDN）の全部または一部が GIVN にない箇所は {1} 件です。",
      "Es gibt {0} verschiedene Pfade für eigene Tags. Im Original fehlt der zweite Vorname (_MIDN) bei {1} Einträgen ganz oder teilweise in GIVN. "),
    change: ui("导出后有 {0} 处。标签数量的变化不能证明姓名是否保留。",
      "After export, {0} entries need review. Tag counts alone cannot show whether names were preserved. ",
      "出力後は {0} 件です。タグの件数だけでは名前が保持されたかどうか判断できません。",
      "Nach dem Export sind es {0}. Die Anzahl der Tags allein zeigt nicht, ob Namen erhalten blieben. "),
    check: ui("请按行号核对原文。", "Check the listed lines in the files.", "表示された行番号を元のファイルで確認してください。", "Die angegebenen Zeilen in den Dateien prüfen."),
    item: ui("项目", "Item", "項目", "Eintrag"),
    delta: ui("数量变化", "Count change", "件数の変化", "Differenz")
  };
  function format(pattern, ...args) {
    return pattern.replace(/\{(\d+)\}/g, (_, index) => args[index]);
  }

  // Parse just one logical CSV record, including embedded newlines and doubled quotes.
  function header(input, label, separator) {
    const text = (input || "").replace(/^\uFEFF/, "");
    if (!text || /^[\r\n]/.test(text)) {
      throw new Error(label + words.empty);
    }
    const names = [];
    let value = "", quoted = false, closed = false;
    const detect = !separator;
    for (let i = 0; i <= text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === undefined) throw new Error(label + words.openQuote);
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
          throw new Error(words.mixed);
        }
        separator = ch;
      }
      if (ch === separator) {
        names.push(value);
        value = "";
        closed = false;
      } else if (closed) {
        throw new Error(label + words.trailing);
      } else if (ch === '"') {
        if (value) throw new Error(label + words.misplaced);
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
      if (!key) result.push([words.blank, format(words.col, i + 1), words.fill]);
      else if (seen.has(key)) {
        result.push([words.collision, format(words.pair, seen.get(key), i + 1), words.rename]);
      } else seen.set(key, i + 1);
    });
    return result;
  }

  function compare([template, file]) {
    const { names: expected, separator } = header(template, words.template);
    const problem = issues(expected)[0];
    if (problem) throw new Error([words.template, problem[1], problem[0], problem[2]].join(" · "));
    const { names: actual } = header(file, words.incoming, separator);
    const rows = issues(actual);
    const reference = new Set(expected), incoming = new Set(actual);
    const shared = expected.filter(name => incoming.has(name));
    const positions = new Map(expected.map((name, i) => [name, i + 1]));
    for (const name of expected) {
      if (!incoming.has(name)) rows.push([words.missing, JSON.stringify(name), format(words.position, positions.get(name))]);
    }
    let index = 0;
    for (const name of incoming) {
      if (!reference.has(name)) {
        if (name.trim()) rows.push([words.extra, JSON.stringify(name), words.added]);
      } else if (name !== shared[index++]) {
        rows.push([words.moved, JSON.stringify(name), format(words.oldPosition, positions.get(name))]);
      }
    }
    const summary = rows.length ? format(words.diff, rows.length) : format(words.same, expected.length);
    if (!rows.length) rows.push([words.match, format(words.total, expected.length), words.unchanged]);
    return { summary, columns: [words.result, words.column, words.action], rows };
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
      if (!match) throw new Error(label + format(words.invalid, i + 1));
      const level = Number(match[1]), tag = match[2].toUpperCase();
      if (level > stack.length || level > 99) {
        throw new Error(label + format(words.nesting, i + 1));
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
    if (!stack.length) throw new Error(words.required);
    finishName();
    return { counts, flagged };
  }

  function inspect([source, target]) {
    const before = inventory(source, words.source);
    const after = target?.trim() ? inventory(target, words.target) : null;
    const paths = new Set([...before.counts.keys(), ...(after ? after.counts.keys() : [])]);
    const rows = [];
    for (const path of [...paths].sort()) {
      const a = before.counts.get(path) || 0, b = after?.counts.get(path) || 0;
      rows.push(after ? [path, String(a), String(b), (b > a ? "+" : "") + (b - a)] : [path, String(a)]);
    }
    const review = report => report.flagged.length ? report.flagged.join(words.list) : words.none;
    rows.push(after ? [words.review, review(before), review(after), "—"]
                    : [words.review, review(before)]);
    const summary = format(words.count, paths.size, before.flagged.length) +
      (after ? format(words.change, after.flagged.length) : "") + words.check;
    const columns = [words.item, words.source];
    if (after) columns.push(words.target, words.delta);
    return { summary, columns, rows };
  }

  const [first, middle] = words.example.split(" ");
  const sample = ["0 HEAD", "0 @I1@ INDI", "1 NAME " + words.example,
    "2 GIVN " + first, "2 _MIDN " + middle, "0 TRLR"].join("\n");
  globalThis.dataTools = {
    21: {
      fields: [
        [words.template, words.templateExample, words.templateHint, "text"],
        [words.incoming, words.incomingExample, words.incomingHint, "text"]
      ],
      run: compare
    },
    25: {
      fields: [
        [words.source, sample, words.sourceHint, "text"],
        [words.optional, "", words.targetHint, "text"]
      ],
      run: inspect
    }
  };
})();
