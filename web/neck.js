(()=>{
 const t=T;
 const fields=[
  [t("前片最后一行","Last panel row","前身頃の最終段","Letzte Vorderteilreihe"),"100",t("从第 1 行起算，奇数行是正面。","Count from 1. Odd rows are right side.","1段目から数え、奇数段が表です。","Ab 1 zählen. Ungerade Reihen sind Hinreihen.")],
  [t("领深（行）","Neck depth (rows)","襟の深さ（段）","Ausschnitttiefe (Reihen)"),"30",t("从分领到最后一行，共织几行？","Include the first split row and the last row.","分けた段から最終段までを含めます。","Erste geteilte und letzte Reihe mitzählen.")],
  [t("每侧减几针？","Stitches to remove per side","片側の減らし目数","Abnahmen je Seite"),"29",t("只填一侧，不计已留出的中心针。","One side only. Exclude any reserved center stitch.","片側のみ。休めた中央の目は除いてください。","Nur eine Seite. Stillgelegte Mittelmasche auslassen.")]
 ];
 function run(input){
  const [end,depth,n]=input.map(x=>Number(x));
  if(input.some(x=>!/^\d{1,5}$/.test(x))||depth<2||depth>end||end>10000||n<1||n>depth)
   throw Error(t("请填整数。领深至少 2 行且不能超过前片总行数（最多 10000）。每侧减针数在 1 和领深行数之间。","Use whole numbers. Depth must be 2 to the last row (max 10000). Per-side reduction must be 1 to depth.","整数で入力。深さは2段から最終段（最大10000）まで、片側の減目は1から深さの段数までです。","Ganze Zahlen eingeben. Tiefe 2 bis zur letzten Reihe (max. 10000), Abnahmen pro Seite 1 bis zur Tiefe."));
  const start=end-depth+1,odd=Math.ceil(end/2)-Math.floor(start/2),rows=[];
  const delta=(i,k)=>Math.round((i+1)*n/k)-Math.round(i*n/k);
  for(let i=0;i<depth;i++)rows.push([start+i,delta(i,depth),(start+i)%2?delta(Math.floor(i/2),odd):0]);
  return {summary:t("开始分领的行号","First split row","分け始める段","Erste geteilte Reihe")+" · "+start+" — "+
    t("两列方案只选一种。数字是每侧要减的针数，0 表示不减。","Choose one plan. Numbers are decreases per edge. Zero means knit without decreasing.","片方の案だけ選択。数字は片側の減目数、0 は減目なしです。","Nur einen Plan wählen. Zahlen sind Abnahmen je Seite. Bei 0 ohne Abnahme stricken."),
    columns:[t("行号","Row","段","Reihe"),t("方案 A 正反面","A · Both faces","A · 表と裏","A · Hin und zurück"),t("方案 B 仅正面","B · Right side only","B · 表のみ","B · Nur Hinreihen")],rows}
 }
 globalThis.craft={...globalThis.craft,5:{fields,run}}
})();
