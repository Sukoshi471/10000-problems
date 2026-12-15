/* Five offline craft calculators. Numbers in the public result are ordinary
   numbers or text. Exact comparisons use integer millionths internally. */
(function () {
  "use strict";
  const scale = 1000000n;
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  function positiveInt(value, name, max = 100000) {
    const s = value.trim();
    check(/^\d+$/.test(s) && Number(s) > 0 && Number(s) <= max,
      name + "请填 1 到 " + max + " 之间的整数。");
    return Number(s);
  }
  function fixed(value, name, mode = "positive", digits = 6, places = 6) {
    const s = value.trim();
    const parts = s.replace(/^-/, "").split(".");
    check(s.length <= digits + places + 2 && /^-?\d*\.?\d+$/.test(s) && parts[0].length <= digits && (parts[1] || "").length <= places,
      name + "请填数字，整数最多 " + digits + " 位，小数最多 " + places + " 位，请勿加单位。");
    const n = BigInt(parts[0]) * scale + BigInt((parts[1] || "").padEnd(6, "0"));
    const signed = s.startsWith("-") ? -n : n;
    if (mode === "positive") check(signed > 0n, name + "必须大于零。");
    if (mode === "zero") check(signed >= 0n, name + "不能小于零。");
    return signed;
  }
  function list(value, name) {
    const parts = value.trim().split(/[\s,，、;；]+/);
    check(parts.every(Boolean) && parts.length <= 10000, name + "请填 1 至 10000 个数，用空格分隔。");
    return parts;
  }
  function fmt(n, places) {
    return Number(n).toFixed(places).replace(/\.?0+$/, "");
  }
  function plain(n) { return fmt(Number(n) / 1e6, 6); }
  function sleeves([a,b,c,d,e,f]) {
    const start = positiveInt(a, "起始针数");
    const target = positiveInt(b, "目标针数");
    const total = positiveInt(c, "总行数");
    const step = positiveInt(d.trim() || "2", "每次变化的针数");
    const side = e.trim() || "全部";
    check(["全部", "奇数", "偶数"].includes(side), "可调整的行请填“全部”、“奇数”或“偶数”。");
    const skip = new Set(f.trim() ? list(f, "保留行").map(s => positiveInt(s, "保留行号", total)) : []);
    const count = Math.abs(target - start) / step;
    check(Number.isInteger(count), "总针数差不能被每次变化的针数整除，请调整目标针数或每次变化量。");
    const slots = [];
    for (let i = 1; i <= total; i++) {
      if (!skip.has(i) && (side === "全部" || i % 2 === (side === "奇数" ? 1 : 0))) slots.push(i);
    }
    check(count <= slots.length, "需要调整 " + count + " 行，可用行只有 " + slots.length + " 行。请增加总行数或减少限制。");
    const rows = [];
    const delta = target > start ? step : -step;
    const action = (delta > 0 ? "加 " : "减 ") + step + " 针";
    let j = 0;
    for (let k = 1; k <= count; k++) {
      const last = slots.length - count + k - 1;
      const distance = i => Math.abs(slots[i] * count - k * total);
      while (j < last && distance(j + 1) <= distance(j)) j++;
      rows.push([slots[j++], action, start + delta * k]);
    }
    return {
      summary: "共织 " + total + " 行，" + (count ? "在下表的 " + count + " 行各" + action + "，其余行照常织。" : "无需加减针。") + "最后有 " + target + " 针。",
      columns: ["第几行", "操作", "织完后针数"], rows
    };
  }

  function eighths(s, name) {
    const fraction = /^(\d{1,6})\/([1248])$/.exec(s.trim());
    if (fraction) return Number(fraction[1]) * 8 / Number(fraction[2]);
    const n = fixed(s, name, "zero", 6, 3);
    check(n % 125000n === 0n, name + "请填 1/8 英寸的整数倍，例如 2.125。");
    return Number(n / 125000n);
  }
  function binding([a,b,c,d]) {
    const perimeter = eighths(a,"周长");
    const width = eighths(b,"布条宽度");
    const extra = eighths(c.trim() || "0","余量");
    check(width && perimeter, "请填写大于零的周长和布条宽度。");
    const caps = [];
    for (const item of list(d,"布料长度")) {
      const pair = /^(?:(\d+)[xX×*])?(.+)$/.exec(item);
      const count = positiveInt(pair[1] || "1", "花色数量", 5000);
      check(count + caps.length <= 5000, "一次最多计算 5000 种花色。");
      const length = eighths(pair[2], "第 " + (caps.length+1) + " 块布料长度");
      check(length >= width * 2, "第 " + (caps.length+1) + " 块布料过短。为两端留出斜接空间，至少需要 " + width/4 + " 英寸。");
      for (let i = 0; i < count; i++) caps.push(length);
    }
    const loss = width * (caps.length - 1);
    const needed = perimeter + extra + loss;
    const shortage = needed - caps.reduce((sum, n) => sum + n, 0);
    check(shortage <= 0, "现有布料还差 " + shortage/8 + " 英寸。请换用更长的布料。");
    const cuts = [];
    const full = Math.max(needed, 2 * width * caps.length);
    let left = full;
    caps.map((_,i) => i).sort((i,j) => caps[i]-caps[j]).forEach((i,n) => {
      cuts[i] = Math.min(caps[i], Math.floor(left / (caps.length - n)));
      left -= cuts[i];
    });
    return {
      summary: "共裁 " + full/8 + " 英寸，斜接损耗 " + loss/8 + " 英寸，接好后长 " + (full-loss)/8 + " 英寸。含余量需 " + (perimeter+extra)/8 + " 英寸。收尾前请先试围。",
      columns: ["第几块", "现有长度（英寸）", "裁剪长度（英寸）"],
      rows: cuts.map((cut,i) => [i+1,caps[i]/8,cut/8])
    };
  }

  function gauge([a,b,c,d,e,f,g]) {
    const read = (s,name,mode) => fixed(s,name,mode,5,4);
    const body = read(a,"身体围度");
    const pattern = read(b,"图解针密");
    const low = read(c,"最小松量","signed");
    const high = read(d,"最大松量","signed");
    const sizes = list(e,"成衣围度").map(s => read(s,"成衣围度"));
    const gauges = list(f,"样片针密").map(s => read(s,"样片针密"));
    const error = read(g.trim() || "0","测量误差","zero");
    check(low <= high, "最小松量不能大于最大松量，请交换两个数。");
    check(sizes.length * gauges.length <= 10000, "尺码与样片组合超过 10000 组，请分批比较。");
    let fits = 0;
    const rows = [];
    for (const swatch of gauges) {
      check(swatch > error, "测量误差应小于每个样片的针密，请核对输入。");
      for (const size of sizes) {
        const n = size * pattern;
        const minDen = swatch + error, maxDen = swatch - error;
        const floor = body + low, ceiling = body + high;
        let status;
        if (n >= floor * minDen && n <= ceiling * maxDen) {
          status = "符合";
          fits++;
        } else if (n < floor * maxDen) status = "偏紧";
        else if (n > ceiling * minDen) status = "偏松";
        else status = "临界";
        const ratio = (den, subtract) => fmt(Number(n - den * subtract) / Number(den * scale),4);
        rows.push([plain(size),plain(swatch),ratio(swatch,0n),ratio(swatch,body),
          ratio(minDen,body),ratio(maxDen,body),status]);
      }
    }
    return {
      summary: rows.length + " 组中有 " + fits + " 组在误差范围内都符合目标松量。临界表示只有部分范围符合。请另查肩宽和行密。",
      columns: ["图解围度","样片针密","预计围度","松量","最小松量","最大松量","判断"], rows
    };
  }

  function warp([a,b,c,d,e,f,g,h]) {
    const read = (s,n) => fixed(s.trim() || "0",n,"zero",9);
    const length = fixed(a,"可用经线长度","positive",9);
    const size = fixed(b,"成品长度","positive",9);
    const waste = read(c,"总损耗"), gap = read(d,"间隔"), hem = read(e,"折边");
    const shrink = read(f,"缩水率"), takeup = read(g,"织缩加量");
    const goal = h.trim() ? BigInt(positiveInt(h,"目标件数",1000000000)) : null;
    check(shrink < 100n * scale, "缩水率必须小于 100，请按百分数填写。");
    check(waste <= length, "总损耗超过经线长度，请核对单位和预留量。");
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
    const rows = [["剩余经线",format(spare,den)],["再织一件还差",format(short,den,true)]];
    if (goal) {
      const available = usable - (goal - 1n) * space - 2n * hem * num * goal;
      rows.push(["织 " + goal + " 件时每件最长", format(available > 0n ? available : 0n, num * goal)]);
    }
    return {
      summary: "按每件长 " + plain(size) + " 计算，最多织 " + count + " 件。长度沿用你的输入单位，按每根经线计算。",
      columns: ["项目","长度"], rows
    };
  }

  function hoop([a,b,c,d,e,f,g,h,i]) {
    const w = BigInt(positiveInt(a,"图案宽度",999999));
    const height = BigInt(positiveInt(b,"图案高度",999999));
    const count = fixed(c,"布目");
    const hoops = [...new Set(list(d,"绣绷内径").map(s => fixed(s,"绣绷内径")))].sort((a,b) => a < b ? -1 : 1);
    const fw = fixed(e,"布宽"), fh = fixed(f,"布高");
    const gap = fixed(g,"留白","zero"), grip = fixed(h,"夹布余量","zero");
    const unit = i.trim().toLowerCase();
    check(["英寸","厘米","in","cm"].includes(unit), "长度单位请填“厘米”或“英寸”。");
    const metric = unit === "厘米" || unit === "cm";
    const label = metric ? "厘米" : "英寸";
    const diagonal = (w*w + height*height) * (metric ? 254n : 100n)**2n * scale**4n;
    let best;
    const rows = hoops.map(diameter => {
      const opening = diameter - 2n * gap;
      const cut = diameter + 2n * grip;
      const issues = [];
      if (opening <= 0n || (opening * count * 100n)**2n < diagonal) issues.push("图案四角离边太近");
      if (fw < cut || fh < cut) issues.push("布料不够大");
      if (!issues.length && !best) best = diameter;
      return [plain(diameter), plain(cut), issues.join("、") || "合适"];
    });
    return {
      summary: best ? "最小合适的绣绷内径是 " + plain(best) + " " + label + "。" : "没有同时满足图案留白和夹布余量的绣绷。请按下表检查。",
      columns: ["内径（" + label + "）","所需方布边长（" + label + "）","判断"], rows
    };
  }

  globalThis.craft = {
    1: {run:sleeves, fields:[
      ["起始针数","60","开始调整袖子时的针数。"],
      ["目标针数","54","织到袖口前要留下的针数。"],
      ["总行数","8","从第 1 行起算，不含袖口罗纹。"],
      ["每次变化针数（可选）","2","默认 2。两侧各减 1 针，合计填 2。"],
      ["可调整的行（可选）","全部","填全部、奇数或偶数。圈织一般选全部。"],
      ["保留行号（可选）","","要避开的花样行，用空格分隔，例如 2 5。"]
    ]},
    2: {run:binding, fields:[
      ["被面周长（英寸）","320","长加宽，再乘以 2。"],
      ["布条宽度（英寸）","2","折叠前的裁剪宽度。按 1/8 英寸递增。"],
      ["额外余量（英寸，可选）","12","为转角、修剪和最后收口预留的总长度，留空按 0。"],
      ["每种花色可用长度（英寸）","6 47x10","每种花色裁一条。6 47x10 表示一条 6 英寸，另有 47 条各 10 英寸。"]
    ]},
    3: {run:gauge, fields:[
      ["身体围度","90","例如实际胸围。围度和松量统一用厘米或英寸。"],
      ["图解针密","20","图解要求的针数，例如每 10 厘米 20 针就填 20。"],
      ["最小松量","5","成衣围度减身体围度。想贴身可填负数。"],
      ["最大松量","10","可接受的最大围度差。"],
      ["各尺码成衣围度","90 98","按图解列出整圈尺寸，用空格分隔。"],
      ["各样片针密","18 20","洗后晾干，按与图解相同的长度数针，用空格分隔。"],
      ["测量误差（可选）","0.25","针数上下可能相差多少，留空按 0。"]
    ]},
    8: {run:warp, fields:[
      ["每根可用经线长度","144","所有长度统一使用同一种单位，例如英寸。"],
      ["每件成品长度","25","不含折边的完成尺寸。"],
      ["总损耗（可选）","24","上机、打样和两端流苏预留总长，留空按 0。"],
      ["相邻两件间隔（可选）","2","两件之间预留的经线长度，留空按 0。"],
      ["每端折边（可选）","1","每件单端所需的成品布长度，留空按 0。"],
      ["缩水率（%，可选）","0","从机上布长到整理后缩短的百分比，例如 10。"],
      ["织缩加量（%，可选）","0","经线比机上布长多用的百分比，例如 5。"],
      ["目标件数（可选）","5","填入后会反算每件最多可织多长。"]
    ]},
    9: {run:hoop, fields:[
      ["图案宽度（针）","42","图纸上横向的针数。"],
      ["图案高度（针）","56","图纸上纵向的针数。"],
      ["每英寸实际针数","14","即使长度用厘米，也按每英寸算。28 目跨两格绣一针填 14。"],
      ["候选绣绷内径","5 6 7","量内圈直径，用空格分隔。"],
      ["布宽","8","可用布料的宽度。"],
      ["布高","9","可用布料的高度。"],
      ["图案到边缘的留白","0.5","图案四角到绣绷内缘至少留多少。"],
      ["每侧夹布余量","1","绣绷外每侧额外留多少布。"],
      ["长度单位","英寸","填英寸或厘米。布料、绣绷和余量须用同一单位。"]
    ]}
  };
})();

