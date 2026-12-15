/* Five offline craft calculators. Numbers in the public result are ordinary
   numbers or text. Exact comparisons use integer millionths internally. */
(function () {
  "use strict";
  const lang = globalThis.L || "zh";
  function t(zh, en, ja, de) {
    if (lang === "tw") return globalThis.trad(zh);
    if (lang === "en") return en;
    if (lang === "ja") return ja;
    if (lang === "de") return de;
    return zh;
  }

  const scale = 1000000n;
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  function positiveInt(value, name, max = 100000) {
    const s = value.trim();
    check(/^\d+$/.test(s) && Number(s) > 0 && Number(s) <= max,
      t(`${name}请填 1 到 ${max} 之间的整数。`, `${name} must be a whole number from 1 to ${max}.`, `${name}は1から${max}までの整数で入力してください。`, `${name} muss eine ganze Zahl zwischen 1 und ${max} sein.`));
    return Number(s);
  }
  function fixed(value, name, mode = "positive", digits = 6, places = 6) {
    const s = value.trim();
    const parts = s.replace(/^-/, "").split(".");
    check(s.length <= digits + places + 2 && /^-?\d*\.?\d+$/.test(s) && parts[0].length <= digits && (parts[1] || "").length <= places,
      t(`${name}请填数字，整数最多 ${digits} 位，小数最多 ${places} 位，请勿加单位。`, `${name} needs a number with up to ${digits} digits before the point and ${places} after. Omit units.`, `${name}は整数部${digits}桁、小数部${places}桁以内で、単位を付けずに入力してください。`, `${name} als Zahl ohne Einheit eingeben. Maximal ${digits} Stellen vor und ${places} nach dem Dezimalpunkt.`));
    const n = BigInt(parts[0]) * scale + BigInt((parts[1] || "").padEnd(6, "0"));
    const signed = s.startsWith("-") ? -n : n;
    if (mode === "positive") check(signed > 0n, t(`${name}必须大于零。`, `${name} must be positive.`, `${name}は正の数にしてください。`, `${name} muss positiv sein.`));
    if (mode === "zero") check(signed >= 0n, t(`${name}不能小于零。`, `${name} cannot be negative.`, `${name}は0以上にしてください。`, `${name} darf nicht negativ sein.`));
    return signed;
  }
  function list(value, name) {
    const parts = value.trim().split(/[\s,，、;；]+/);
    check(parts.every(Boolean) && parts.length <= 10000, t(`${name}请填 1 至 10000 个数，用空格分隔。`, `${name} requires 1 to 10000 values separated by spaces.`, `${name}は1個から10000個まで、空白で区切って入力してください。`, `${name} mit 1 bis 10000 Werten eingeben. Werte durch Leerzeichen trennen.`));
    return parts;
  }
  function fmt(n, places) {
    return Number(n).toFixed(places).replace(/\.?0+$/, "");
  }
  function plain(n) { return fmt(Number(n) / 1e6, 6); }
  function sleeves([a,b,c,d,e,f]) {
    const start = positiveInt(a, t("起始针数", "Initial stitches", "開始目数", "Anfangsmaschenzahl"));
    const target = positiveInt(b, t("目标针数", "Target stitches", "目標目数", "Zielmaschenzahl"));
    const total = positiveInt(c, t("总行数", "Total rows", "総段数", "Reihenzahl"));
    const step = positiveInt(d.trim() || "2", t("每次变化的针数", "Stitches per change", "増減目数", "Maschen je Änderung"));
    const side = e.trim() || "全部";
    check(["全部", "奇数", "偶数"].includes(side), t("可调整的行请填“全部”、“奇数”或“偶数”。", "Choose all, odd or even rows.", "すべて、奇数段、偶数段から選んでください。", "Alle, ungerade oder gerade Reihen wählen."));
    const skip = new Set(f.trim() ? list(f, t("保留行", "Rows to skip", "増減を避ける段", "Auszulassende Reihen")).map(s => positiveInt(s, t("保留行号", "Skipped row", "増減を避ける段番号", "Auszulassende Reihe"), total)) : []);
    const count = Math.abs(target - start) / step;
    check(Number.isInteger(count), t("总针数差不能被每次变化的针数整除，请调整目标针数或每次变化量。", "The stitch difference must divide evenly by the change per row. Adjust the target or step.", "目数の差が増減目数で割り切れません。目標か増減目数を変えてください。", "Die Maschendifferenz muss durch die Änderung je Reihe teilbar sein. Ziel oder Schritt anpassen."));
    const slots = [];
    for (let i = 1; i <= total; i++) {
      if (!skip.has(i) && (side === "全部" || i % 2 === (side === "奇数" ? 1 : 0))) slots.push(i);
    }
    check(count <= slots.length, t(`需要调整 ${count} 行，可用行只有 ${slots.length} 行。请增加总行数或减少限制。`, `You need ${count} shaping rows but only ${slots.length} are available. Add rows or relax the limits.`, `増減には${count}段必要ですが、使えるのは${slots.length}段です。段数を増やすか制限を減らしてください。`, `Benötigt werden ${count} Reihen, verfügbar sind ${slots.length}. Mehr Reihen vorsehen oder Einschränkungen lockern.`));
    const rows = [];
    const delta = target > start ? step : -step;
    const action = delta > 0 ? t(`加 ${step} 针`, `increase ${step} sts`, `${step}目増やす`, `${step} M zunehmen`) : t(`减 ${step} 针`, `decrease ${step} sts`, `${step}目減らす`, `${step} M abnehmen`);
    let j = 0;
    for (let k = 1; k <= count; k++) {
      const last = slots.length - count + k - 1;
      const distance = i => Math.abs(slots[i] * count - k * total);
      while (j < last && distance(j + 1) <= distance(j)) j++;
      rows.push([slots[j++], action, start + delta * k]);
    }
    return {
      summary: count ? t(`共织 ${total} 行，在下表的 ${count} 行各${action}，其余行照常织。最后有 ${target} 针。`, `Work ${total} rows. On the ${count} rows listed below, ${action}. Work other rows normally. Finish with ${target} sts.`, `全${total}段のうち、表の${count}段でそれぞれ${action}。他の段は通常どおり編み、最後は${target}目です。`, `${total} Reihen stricken. In den ${count} aufgeführten Reihen jeweils ${action}. Die übrigen Reihen normal stricken. Am Ende sind es ${target} M.`) : t(`共织 ${total} 行，无需加减针。最后有 ${target} 针。`, `Work ${total} rows without shaping. Finish with ${target} sts.`, `全${total}段を増減なしで編み、最後は${target}目です。`, `${total} Reihen ohne Zu- oder Abnahmen stricken. Am Ende sind es ${target} M.`),
      columns: [t("第几行", "Row", "段", "Reihe"), t("操作", "Action", "操作", "Aktion"), t("织完后针数", "Stitches after row", "編み終わりの目数", "Maschen danach")], rows
    };
  }

  function eighths(s, name) {
    const fraction = /^(\d{1,6})\/([1248])$/.exec(s.trim());
    if (fraction) return Number(fraction[1]) * 8 / Number(fraction[2]);
    const n = fixed(s, name, "zero", 6, 3);
    check(n % 125000n === 0n, t(`${name}请填 1/8 英寸的整数倍，例如 2.125。`, `${name} must be a multiple of 1/8 inch, e.g. 2.125.`, `${name}は1/8インチ刻みで入力してください。例 2.125`, `${name} in Schritten von 1/8 Zoll eingeben, etwa 2.125.`));
    return Number(n / 125000n);
  }
  function binding([a,b,c,d]) {
    const perimeter = eighths(a,t("周长", "Perimeter", "周囲", "Umfang"));
    const width = eighths(b,t("布条宽度", "Strip width", "テープ幅", "Streifenbreite"));
    const extra = eighths(c.trim() || "0",t("余量", "Extra length", "予備の長さ", "Zugabe"));
    check(width && perimeter, t("请填写大于零的周长和布条宽度。", "Perimeter and strip width must both be positive.", "周囲とテープ幅には正の数を入力してください。", "Umfang und Streifenbreite müssen positiv sein."));
    const caps = [];
    for (const item of list(d,t("布料长度", "Fabric lengths", "布の長さ", "Stofflängen"))) {
      const pair = /^(?:(\d+)[xX×*])?(.+)$/.exec(item);
      const count = positiveInt(pair[1] || "1", t("花色数量", "Print count", "柄の数", "Anzahl der Stoffe"), 5000);
      check(count + caps.length <= 5000, t("一次最多计算 5000 种花色。", "Use up to 5000 prints per calculation.", "柄は一度に5000種類までです。", "Höchstens 5000 Stoffe pro Berechnung."));
      const length = eighths(pair[2], t(`第 ${caps.length+1} 块布料长度`, `Length of strip ${caps.length+1}`, `${caps.length+1}枚目の長さ`, `Länge von Streifen ${caps.length+1}`));
      check(length >= width * 2, t(`第 ${caps.length+1} 块布料过短。为两端留出斜接空间，至少需要 ${width/4} 英寸。`, `Strip ${caps.length+1} needs at least ${width/4} inches for diagonal joins at both ends.`, `${caps.length+1}枚目は両端を斜めにつなぐため、最低${width/4}インチ必要です。`, `Streifen ${caps.length+1} benötigt für beide diagonalen Nähte mindestens ${width/4} Zoll.`));
      for (let i = 0; i < count; i++) caps.push(length);
    }
    const loss = width * (caps.length - 1);
    const needed = perimeter + extra + loss;
    const shortage = needed - caps.reduce((sum, n) => sum + n, 0);
    check(shortage <= 0, t(`现有布料还差 ${shortage/8} 英寸。请换用更长的布料。`, `You are short by ${shortage/8} inches. Use longer strips.`, `${shortage/8}インチ不足しています。長い布を使ってください。`, `Es fehlen ${shortage/8} Zoll. Längere Streifen verwenden.`));
    const cuts = [];
    const full = Math.max(needed, 2 * width * caps.length);
    let left = full;
    caps.map((_,i) => i).sort((i,j) => caps[i]-caps[j]).forEach((i,n) => {
      cuts[i] = Math.min(caps[i], Math.floor(left / (caps.length - n)));
      left -= cuts[i];
    });
    return {
      summary: t(`共裁 ${full/8} 英寸，斜接损耗 ${loss/8} 英寸，接好后长 ${(full-loss)/8} 英寸。含余量需 ${(perimeter+extra)/8} 英寸。收尾前请先试围。`, `Cut ${full/8} in total. Diagonal joins use ${loss/8} in, leaving ${(full-loss)/8} in. You need ${(perimeter+extra)/8} in including extra. Check the fit before closing.`, `合計${full/8}インチ裁ち、斜めのつなぎに${loss/8}インチ使うと、長さは${(full-loss)/8}インチです。予備込みで${(perimeter+extra)/8}インチ必要です。最後につなぐ前に合わせてください。`, `Insgesamt ${full/8} Zoll zuschneiden. Nach ${loss/8} Zoll Nahtverlust bleiben ${(full-loss)/8} Zoll. Mit Zugabe werden ${(perimeter+extra)/8} Zoll benötigt. Vor dem Schließen anlegen.`),
      columns: [t("第几块", "Strip", "布番号", "Streifen"), t("现有长度（英寸）", "Available (in)", "手持ちの長さ（インチ）", "Vorrat (Zoll)"), t("裁剪长度（英寸）", "Cut length (in)", "裁断長（インチ）", "Zuschnitt (Zoll)")],
      rows: cuts.map((cut,i) => [i+1,caps[i]/8,cut/8])
    };
  }

  function gauge([a,b,c,d,e,f,g]) {
    const read = (s,name,mode) => fixed(s,name,mode,5,4);
    const body = read(a,t("身体围度", "Body circumference", "体の周囲寸法", "Körperumfang"));
    const pattern = read(b,t("图解针密", "Pattern gauge", "指定ゲージ", "Maschenzahl laut Anleitung"));
    const low = read(c,t("最小松量", "Minimum ease", "最小のゆとり", "Minimale Mehrweite"),"signed");
    const high = read(d,t("最大松量", "Maximum ease", "最大のゆとり", "Maximale Mehrweite"),"signed");
    const sizes = list(e,t("成衣围度", "Finished circumference", "仕上がり寸法", "Fertiger Umfang")).map(s => read(s,t("成衣围度", "Finished circumference", "仕上がり寸法", "Fertiger Umfang")));
    const gauges = list(f,t("样片针密", "Swatch gauge", "試し編みのゲージ", "Maschenzahl der Probe")).map(s => read(s,t("样片针密", "Swatch gauge", "試し編みのゲージ", "Maschenzahl der Probe")));
    const error = read(g.trim() || "0",t("测量误差", "Uncertainty", "測定誤差", "Messunsicherheit"),"zero");
    check(low <= high, t("最小松量不能大于最大松量，请交换两个数。", "Minimum ease exceeds maximum ease. Swap the values.", "最小のゆとりが最大値を超えています。値を入れ替えてください。", "Die minimale Mehrweite ist größer als die maximale. Werte tauschen."));
    check(sizes.length * gauges.length <= 10000, t("尺码与样片组合超过 10000 组，请分批比较。", "Compare at most 10000 combinations at a time.", "一度に比較できるのは10000通りまでです。", "Höchstens 10000 Kombinationen gleichzeitig vergleichen."));
    let fits = 0;
    const rows = [];
    for (const swatch of gauges) {
      check(swatch > error, t("测量误差应小于每个样片的针密，请核对输入。", "Uncertainty must be smaller than every swatch gauge.", "誤差はすべての試し編みの目数より小さくしてください。", "Die Messunsicherheit muss kleiner als jede Maschenzahl sein."));
      for (const size of sizes) {
        const n = size * pattern;
        const minDen = swatch + error, maxDen = swatch - error;
        const floor = body + low, ceiling = body + high;
        let status;
        if (n >= floor * minDen && n <= ceiling * maxDen) {
          status = t("符合", "Fits", "範囲内", "Passt");
          fits++;
        } else if (n < floor * maxDen) status = t("偏紧", "Too tight", "きつめ", "Zu eng");
        else if (n > ceiling * minDen) status = t("偏松", "Too loose", "ゆるめ", "Zu weit");
        else status = t("临界", "Borderline", "境界", "Grenzfall");
        const ratio = (den, subtract) => fmt(Number(n - den * subtract) / Number(den * scale),4);
        rows.push([plain(size),plain(swatch),ratio(swatch,0n),ratio(swatch,body),
          ratio(minDen,body),ratio(maxDen,body),status]);
      }
    }
    return {
      summary: t(`${rows.length} 组中有 ${fits} 组在误差范围内都符合目标松量。临界表示只有部分范围符合。请另查肩宽和行密。`, `${fits} of ${rows.length} combinations meet the target ease across the full uncertainty range. Borderline means a partial match. Check shoulder width and row gauge separately.`, `${rows.length}通りのうち${fits}通りが測定誤差を含めて希望のゆとりに収まります。境界は一部のみ合う場合です。肩幅と段数ゲージは別に確認してください。`, `${fits} von ${rows.length} Kombinationen erfüllen die gewünschte Mehrweite im gesamten Messbereich. Grenzfälle passen nur teilweise. Schulterbreite und Reihendichte gesondert prüfen.`),
      columns: [t("图解围度", "Pattern size", "指定寸法", "Anleitungsmaß"),t("样片针密", "Swatch gauge", "試し編みのゲージ", "Maschenzahl der Probe"),t("预计围度", "Expected size", "予測寸法", "Erwarteter Umfang"),t("松量", "Ease", "ゆとり", "Mehrweite"),t("最小松量", "Minimum ease", "最小のゆとり", "Minimale Mehrweite"),t("最大松量", "Maximum ease", "最大のゆとり", "Maximale Mehrweite"),t("判断", "Result", "判定", "Ergebnis")], rows
    };
  }

  function warp([a,b,c,d,e,f,g,h]) {
    const read = (s,n) => fixed(s.trim() || "0",n,"zero",9);
    const length = fixed(a,t("可用经线长度", "Warp length", "経糸の長さ", "Kettlänge"),"positive",9);
    const size = fixed(b,t("成品长度", "Finished length", "仕上がり丈", "Fertiglänge"),"positive",9);
    const waste = read(c,t("总损耗", "Total waste", "ロスの合計", "Gesamtverlust")), gap = read(d,t("间隔", "Gap", "間隔", "Abstand")), hem = read(e,t("折边", "Hem", "折り返し", "Saum"));
    const shrink = read(f,t("缩水率", "Shrinkage", "縮み率", "Einlaufen")), takeup = read(g,t("织缩加量", "Take-up", "織り込み分", "Einwebung"));
    const goal = h.trim() ? BigInt(positiveInt(h,t("目标件数", "Target quantity", "希望枚数", "Stückzahl"),1000000000)) : null;
    check(shrink < 100n * scale, t("缩水率必须小于 100，请按百分数填写。", "Enter shrinkage as a percentage below 100.", "縮み率は100未満の百分率で入力してください。", "Einlaufen in Prozent unter 100 eingeben."));
    check(waste <= length, t("总损耗超过经线长度，请核对单位和预留量。", "Waste exceeds the warp length. Check units and allowances.", "ロスが経糸より長くなっています。単位と予備の長さを確認してください。", "Der Verlust übersteigt die Kettlänge. Einheiten und Zugaben prüfen."));
    const den = 100n * scale - shrink, num = 100n * scale + takeup;
    const piece = (size + 2n * hem) * num;
    const usable = (length - waste) * den;
    const space = gap * den;
    const count = (usable + space) / (piece + space);
    const spare = usable - count * piece - (count ? count-1n : 0n) * space;
    const short = piece + (count ? space : 0n) - spare;
    function format(n,d,up = false) {
      const divisor = d * 1000n;
      const ticks = (n + (up ? divisor - 1n : 0n)) / divisor;
      return String(ticks / 1000n) + "." + String(ticks % 1000n).padStart(3,"0");
    }
    const rows = [[t("剩余经线", "Spare warp", "余る経糸", "Übrige Kette"),format(spare,den)],[t("再织一件还差", "Extra warp for one more", "もう1枚に足りない分", "Fehlende Kette für ein weiteres Stück"),format(short,den,true)]];
    if (goal) {
      const available = usable - (goal - 1n) * space - 2n * hem * num * goal;
      rows.push([t(`织 ${goal} 件时每件最长`, `Maximum length each for ${goal} pieces`, `${goal}枚織る場合の最大丈`, `Maximale Länge je Stück bei ${goal} Stück`), format(available > 0n ? available : 0n, num * goal)]);
    }
    return {
      summary: t(`按每件长 ${plain(size)} 计算，最多织 ${count} 件。长度沿用你的输入单位，按每根经线计算。`, `At length ${plain(size)}, you can weave up to ${count} pieces. Lengths use your input unit and refer to each warp end.`, `1枚の丈が${plain(size)}なら最大${count}枚織れます。長さは入力と同じ単位で経糸1本あたりの値です。`, `Bei einer Länge von ${plain(size)} sind bis zu ${count} Stück möglich. Alle Längen gelten je Kettfaden in der eingegebenen Einheit.`),
      columns: [t("项目", "Item", "項目", "Posten"),t("长度", "Length", "長さ", "Länge")], rows
    };
  }

  function hoop([a,b,c,d,e,f,g,h,i]) {
    const w = BigInt(positiveInt(a,t("图案宽度", "Chart width", "図案の幅", "Motivbreite"),999999));
    const height = BigInt(positiveInt(b,t("图案高度", "Chart height", "図案の高さ", "Motivhöhe"),999999));
    const count = fixed(c,t("布目", "Stitches per inch", "1インチあたりの目数", "Stiche pro Zoll"));
    const hoops = [...new Set(list(d,t("绣绷内径", "Hoop diameter", "枠の内径", "Innendurchmesser")).map(s => fixed(s,t("绣绷内径", "Hoop diameter", "枠の内径", "Innendurchmesser"))))].sort((a,b) => a < b ? -1 : 1);
    const fw = fixed(e,t("布宽", "Fabric width", "布幅", "Stoffbreite")), fh = fixed(f,t("布高", "Fabric height", "布の高さ", "Stoffhöhe"));
    const gap = fixed(g,t("留白", "Clearance", "余白", "Abstand"),"zero"), grip = fixed(h,t("夹布余量", "Grip allowance", "つかみしろ", "Überstand"),"zero");
    const unit = i.trim().toLowerCase();
    check(["英寸","厘米","in","cm"].includes(unit), t("长度单位请填“厘米”或“英寸”。", "Choose centimeters or inches.", "cm またはインチを選んでください。", "cm oder Zoll wählen."));
    const metric = unit === "厘米" || unit === "cm";
    const label = metric ? t("厘米","cm","cm","cm") : t("英寸","in","インチ","Zoll");
    const diagonal = (w*w + height*height) * (metric ? 254n : 100n)**2n * scale**4n;
    let best;
    const rows = hoops.map(diameter => {
      const opening = diameter - 2n * gap;
      const cut = diameter + 2n * grip;
      const issues = [];
      if (opening <= 0n || (opening * count * 100n)**2n < diagonal) issues.push(t("图案四角离边太近", "Corners too close to rim", "四隅の余白不足", "Ecken zu nah am Rand"));
      if (fw < cut || fh < cut) issues.push(t("布料不够大", "Fabric too small", "布が小さすぎます", "Stoff zu klein"));
      if (!issues.length && !best) best = diameter;
      return [plain(diameter), plain(cut), issues.join(t("、",", ","、",", ")) || t("合适", "Fits", "適合", "Passt")];
    });
    return {
      summary: best ? t(`最小合适的绣绷内径是 ${plain(best)} ${label}。`, `The smallest suitable hoop has an inside diameter of ${plain(best)} ${label}.`, `使える最小の枠の内径は${plain(best)} ${label}です。`, `Der kleinste passende Rahmen hat einen Innendurchmesser von ${plain(best)} ${label}.`) : t("没有同时满足图案留白和夹布余量的绣绷。请按下表检查。", "No hoop meets both clearance and fabric requirements. Check the table below.", "余白とつかみしろの両方を満たす枠がありません。表をご確認ください。", "Kein Rahmen erfüllt beide Anforderungen an Abstand und Stoff. Siehe Tabelle."),
      columns: [t(`内径（${label}）`, `Diameter (${label})`, `内径（${label}）`, `Innendurchmesser (${label})`),t(`所需方布边长（${label}）`, `Square side needed (${label})`, `必要な正方形の一辺（${label}）`, `Seitenlänge des Stoffquadrats (${label})`),t("判断", "Result", "判定", "Ergebnis")], rows
    };
  }

  globalThis.craft = {
    1: {run:sleeves, fields:[
      [t(`起始针数`, `Initial stitches`, `開始目数`, `Maschen zu Beginn`), "60",
        t(`开始调整袖子时的针数。`, `Stitches at the start of sleeve shaping.`, `袖の増減を始める時の目数です。`, `Maschenzahl vor der Ärmelschrägung.`)],
      [t(`目标针数`, `Target stitches`, `目標目数`, `Zielmaschenzahl`), "54",
        t(`织到袖口前要留下的针数。`, `Stitches just before the cuff.`, `袖口のゴム編みに入る直前の目数です。`, `Maschenzahl vor dem Bündchen.`)],
      [t(`总行数`, `Total rows`, `総段数`, `Reihen insgesamt`), "8",
        t(`从第 1 行起算，不含袖口罗纹。`, `Start at row 1. Leave out cuff ribbing.`, `1段目から数え、袖口のゴム編みは除きます。`, `Ab Reihe 1 zählen. Bündchen auslassen.`)],
      [t(`每次变化针数（可选）`, `Stitches per change (optional)`, `1回の増減目数（任意）`, `Maschen je Änderung (optional)`), "2",
        t(`默认 2。两侧各减 1 针，合计填 2。`, `Defaults to 2. One decrease on each side counts as 2.`, `初期値は2です。両端で1目ずつ減らす場合は2と入力します。`, `Standardwert 2. Je eine Abnahme auf beiden Seiten zählt als 2.`)],
      [t(`可调整的行（可选）`, `Allowed rows (optional)`, `増減できる段（任意）`, `Mögliche Reihen (optional)`), "全部",
        t(`填全部、奇数或偶数。圈织一般选全部。`, `Choose all, odd or even rows. In the round, usually use all.`, `すべて、奇数段、偶数段から選択。輪編みでは通常すべてを選びます。`, `Alle, ungerade oder gerade Reihen wählen. Bei Runden meist alle.`)],
      [t(`保留行号（可选）`, `Rows to skip (optional)`, `増減を避ける段（任意）`, `Auszulassende Reihen (optional)`), "",
        t(`要避开的花样行，用空格分隔，例如 2 5。`, `Separate protected pattern rows with spaces, e.g. 2 5.`, `模様を崩したくない段を空白で区切ります。例 2 5`, `Musterreihen ohne Änderungen mit Leerzeichen trennen, etwa 2 5.`)]
    ]},
    2: {run:binding, fields:[
      [t(`被面周长（英寸）`, `Quilt perimeter (in)`, `キルトの周囲（インチ）`, `Quiltumfang (Zoll)`), "320",
        t(`长加宽，再乘以 2。`, `Add length and width, then double the sum.`, `縦と横の長さを足して2倍します。`, `Länge und Breite addieren und die Summe verdoppeln.`)],
      [t(`布条宽度（英寸）`, `Strip width (in)`, `テープ幅（インチ）`, `Streifenbreite (Zoll)`), "2",
        t(`折叠前的裁剪宽度。按 1/8 英寸递增。`, `Width before folding, in increments of 1/8 inch.`, `折る前の幅を1/8インチ刻みで入力します。`, `Breite vor dem Falten in Schritten von 1/8 Zoll. Dezimalpunkt oder Komma verwenden.`)],
      [t(`额外余量（英寸，可选）`, `Extra length (in, optional)`, `予備の長さ（インチ、任意）`, `Zugabe (Zoll, optional)`), "12",
        t(`为转角、修剪和最后收口预留的总长度，留空按 0。`, `Total for corners, trimming and closing the binding. Blank means 0.`, `角、切りそろえ、最後のつなぎに使う合計です。空欄は0です。`, `Gesamtzugabe für Ecken, Zuschnitt und Abschluss. Leer bedeutet 0.`)],
      [t(`每种花色可用长度（英寸）`, `Available length per print (in)`, `柄ごとの長さ（インチ）`, `Verfügbare Länge pro Stoff (Zoll)`), "6 47x10",
        t(`每种花色裁一条。6 47x10 表示一条 6 英寸，另有 47 条各 10 英寸。`, `Cut one strip per print. 6 47x10 means one 6-inch strip and 47 strips of 10 inches each.`, `各柄から1本ずつ裁ちます。6 47x10 は6インチが1本、10インチが47本です。`, `Je Stoff einen Streifen schneiden. 6 47x10 bedeutet einmal 6 Zoll und 47-mal 10 Zoll.`)]
    ]},
    3: {run:gauge, fields:[
      [t(`身体围度`, `Body circumference`, `体の周囲寸法`, `Körperumfang`), "90",
        t(`例如实际胸围。围度和松量统一用厘米或英寸。`, `For example, chest circumference. Use cm or inches throughout.`, `胸囲など。周囲寸法とゆとりは同じ単位で入力します。`, `Zum Beispiel Brustumfang. Durchgehend cm oder Zoll verwenden.`)],
      [t(`图解针密`, `Pattern gauge`, `指定ゲージ`, `Maschenzahl laut Anleitung`), "20",
        t(`图解要求的针数，例如每 10 厘米 20 针就填 20。`, `For 20 stitches per 10 cm, enter 20.`, `10 cm あたり20目なら20と入力します。`, `Bei 20 Maschen auf 10 cm die Zahl 20 eingeben.`)],
      [t(`最小松量`, `Minimum ease`, `最小のゆとり`, `Minimale Mehrweite`), "5",
        t(`成衣围度减身体围度。想贴身可填负数。`, `Garment minus body circumference. Use a negative value for a snug fit.`, `仕上がり寸法から体の寸法を引いた値です。ぴったり着る場合は負の値も使えます。`, `Kleidungsumfang minus Körperumfang. Für engen Sitz sind negative Werte möglich.`)],
      [t(`最大松量`, `Maximum ease`, `最大のゆとり`, `Maximale Mehrweite`), "10",
        t(`可接受的最大围度差。`, `Largest acceptable difference in circumference.`, `許容できる最大の寸法差です。`, `Größter gewünschter Unterschied im Umfang.`)],
      [t(`各尺码成衣围度`, `Finished sizes`, `各サイズの仕上がり寸法`, `Fertigmaße je Größe`), "90 98",
        t(`按图解列出整圈尺寸，用空格分隔。`, `List full circumferences from the pattern, separated by spaces.`, `編み図の各サイズの一周分の寸法を空白で区切ります。`, `Volle Umfänge laut Anleitung mit Leerzeichen trennen.`)],
      [t(`各样片针密`, `Swatch gauges`, `各試し編みのゲージ`, `Maschenzahlen der Proben`), "18 20",
        t(`洗后晾干，按与图解相同的长度数针，用空格分隔。`, `Count stitches after washing and drying, over the same span as the pattern. Separate counts with spaces.`, `洗って乾かし、指定と同じ長さで目を数えます。各値を空白で区切ります。`, `Nach dem Waschen und Trocknen über dieselbe Breite wie in der Anleitung zählen. Werte mit Leerzeichen trennen.`)],
      [t(`测量误差（可选）`, `Measurement uncertainty (optional)`, `測定誤差（任意）`, `Messunsicherheit (optional)`), "0.25",
        t(`针数上下可能相差多少，留空按 0。`, `How many stitches the count could vary either way. Blank means 0.`, `目数の上下のずれを入力します。空欄は0です。`, `Mögliche Abweichung der Maschenzahl in beide Richtungen. Leer bedeutet 0. Dezimalpunkt oder Komma verwenden.`)]
    ]},
    8: {run:warp, fields:[
      [t(`每根可用经线长度`, `Available length per warp end`, `経糸1本あたりの長さ`, `Länge je Kettfaden`), "144",
        t(`所有长度统一使用同一种单位，例如英寸。`, `Use one unit for every length, e.g. inches.`, `長さはすべて同じ単位で入力します。`, `Alle Längen in derselben Einheit eingeben, etwa in cm.`)],
      [t(`每件成品长度`, `Finished length per piece`, `1枚の仕上がり丈`, `Fertiglänge je Stück`), "25",
        t(`不含折边的完成尺寸。`, `Excludes hem allowances.`, `裾の折り返し分を除きます。`, `Ohne Saumzugaben.`)],
      [t(`总损耗（可选）`, `Total waste (optional)`, `ロスの合計（任意）`, `Gesamter Verlust (optional)`), "24",
        t(`上机、打样和两端流苏预留总长，留空按 0。`, `Reserve for loom setup, samples and outer fringes. Blank means 0.`, `機掛け、試し織り、両端の房に使う長さです。空欄は0です。`, `Für Webstuhl, Proben und äußere Fransen reservierte Länge. Leer bedeutet 0.`)],
      [t(`相邻两件间隔（可选）`, `Gap between pieces (optional)`, `作品の間隔（任意）`, `Abstand zwischen Stücken (optional)`), "2",
        t(`两件之间预留的经线长度，留空按 0。`, `Warp between two neighboring pieces. Blank means 0.`, `隣り合う2枚の間に残す経糸の長さです。空欄は0です。`, `Freie Kette zwischen zwei Stücken. Leer bedeutet 0.`)],
      [t(`每端折边（可选）`, `Hem per end (optional)`, `片端の折り返し（任意）`, `Saum je Ende (optional)`), "1",
        t(`每件单端所需的成品布长度，留空按 0。`, `Finished fabric for one hem per end. Blank means 0.`, `片端に必要な仕上がり後の布の長さです。空欄は0です。`, `Länge des fertigen Gewebes für einen Saum. Leer bedeutet 0.`)],
      [t(`缩水率（%，可选）`, `Shrinkage (%, optional)`, `縮み率（%、任意）`, `Einlaufen (%, optional)`), "0",
        t(`从机上布长到整理后缩短的百分比，例如 10。`, `Percent lost from loom to finished cloth, e.g. 10.`, `織機上の長さから仕上げ後に縮む割合です。例 10`, `Prozentualer Längenverlust vom Webstuhl bis zum fertigen Stoff, etwa 10.`)],
      [t(`织缩加量（%，可选）`, `Warp take-up (%, optional)`, `織り込み分（%、任意）`, `Einwebung (%, optional)`), "0",
        t(`经线比机上布长多用的百分比，例如 5。`, `Extra warp over the fabric length on the loom, e.g. 5 percent.`, `織機上の布丈に対して余分に必要な経糸の割合です。例 5`, `Mehrverbrauch der Kette gegenüber der Gewebelänge am Webstuhl, etwa 5 Prozent.`)],
      [t(`目标件数（可选）`, `Target quantity (optional)`, `希望枚数（任意）`, `Gewünschte Stückzahl (optional)`), "5",
        t(`填入后会反算每件最多可织多长。`, `Also calculate the longest possible pieces at this quantity.`, `この枚数で織れる1枚あたりの最大丈も計算します。`, `Berechnet zusätzlich die maximale Länge je Stück für diese Anzahl.`)]
    ]},
    9: {run:hoop, fields:[
      [t(`图案宽度（针）`, `Chart width (stitches)`, `図案の幅（目）`, `Motivbreite (Stiche)`), "42",
        t(`图纸上横向的针数。`, `Count horizontally across the design.`, `図案の横の目数です。`, `Stiche in waagerechter Richtung zählen.`)],
      [t(`图案高度（针）`, `Chart height (stitches)`, `図案の高さ（目）`, `Motivhöhe (Stiche)`), "56",
        t(`图纸上纵向的针数。`, `Count vertically down the design.`, `図案の縦の目数です。`, `Stiche in senkrechter Richtung zählen.`)],
      [t(`每英寸实际针数`, `Stitches per inch`, `1インチあたりの目数`, `Stiche pro Zoll`), "14",
        t(`即使长度用厘米，也按每英寸算。28 目跨两格绣一针填 14。`, `Always use stitches per inch, even in cm mode. For 28-count over two, enter 14.`, `cm 指定でも1インチあたりで数えます。28カウントで2本取りの幅を1目とする場合は14です。`, `Auch bei cm pro Zoll zählen. Bei 28 Fäden pro Zoll über je zwei Fäden 14 eingeben.`)],
      [t(`候选绣绷内径`, `Hoop diameters`, `候補の刺繍枠の内径`, `Innendurchmesser der Rahmen`), "5 6 7",
        t(`量内圈直径，用空格分隔。`, `Measure inside each hoop and separate values with spaces.`, `内側の直径を測り、空白で区切ります。`, `Innen messen und die Werte mit Leerzeichen trennen.`)],
      [t(`布宽`, `Fabric width`, `布幅`, `Stoffbreite`), "8",
        t(`可用布料的宽度。`, `Usable width of your fabric.`, `使える布の幅です。`, `Nutzbare Breite des Stoffes.`)],
      [t(`布高`, `Fabric height`, `布の高さ`, `Stoffhöhe`), "9",
        t(`可用布料的高度。`, `Usable height of your fabric.`, `使える布の高さです。`, `Nutzbare Höhe des Stoffes.`)],
      [t(`图案到边缘的留白`, `Clearance to rim`, `枠までの余白`, `Abstand zum Rand`), "0.5",
        t(`图案四角到绣绷内缘至少留多少。`, `Minimum distance from each corner to the inner rim.`, `図案の四隅から枠の内側までに必要な最小の余白です。`, `Mindestabstand zwischen jeder Ecke und dem Innenrand.`)],
      [t(`每侧夹布余量`, `Grip per side`, `片側のつかみしろ`, `Überstand je Seite`), "1",
        t(`绣绷外每侧额外留多少布。`, `Extra fabric beyond each side of the hoop.`, `枠の外に片側ずつ残す布の長さです。`, `Zusätzlicher Stoff außerhalb des Rahmens auf jeder Seite.`)],
      [t(`长度单位`, `Length unit`, `長さの単位`, `Längeneinheit`), "英寸",
        t(`填英寸或厘米。布料、绣绷和余量须用同一单位。`, `Use inches or centimeters consistently for hoops, fabric and margins.`, `枠、布、余白には同じ単位を使います。`, `Rahmen, Stoff und Abstände einheitlich in Zoll oder cm messen.`)]
    ]}
  };
})();
