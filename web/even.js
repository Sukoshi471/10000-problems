(()=>{
 const t=T;
 const fields=[
  [t("这一行共有几针？","Stitches before this row","編む前の目数","Maschen vor der Reihe"),"11",t("把两侧边针也算进去。","Include both edges.","両端の目も含めます。","Beide Ränder mitzählen.")],
  [t("这一行要减几针？","How many stitches to remove?","何目減らしますか？","Wie viele Maschen abnehmen?"),"3",t("从 11 针减到 8 针就填 3。","For 11 down to 8 enter 3.","11目から8目なら3。","Von 11 auf 8 ergibt 3.")],
  [t("每边各保留几针？","Protected stitches per edge","片側につき残す目数","Geschützte Maschen je Rand"),"1",t("留空表示不保留。两边各留一针就填 1。","Leave blank for none. Enter 1 to protect one at each end.","なしなら空欄。両端で各1目なら1。","Leer lassen für keine. Für je eine Randmasche 1 eingeben.")]
 ];
 function run([total,remove,edge=""]){
  const [n,d,e]=[total,remove,edge].map(Number);
  if(![total,remove,edge||"0"].every(x=>/^\d{1,5}$/.test(x))||n<2||d<1)
   throw Error(t("请填整数，总针数至少 2，减针数至少 1。","Enter whole numbers. Start with at least 2 stitches and remove at least 1.","整数で、元の目数は2以上、減らす目数は1以上にしてください。","Ganze Zahlen eingeben. Mindestens 2 Maschen und 1 Abnahme."));
  const free=n-2*e-2*d;
  if(free<0)throw Error(t("每减一针要用两针。请减少减针数或每边保留的针数。","Each decrease needs two stitches. Reduce the decreases or edge allowance.","1目減らすには2目が必要です。減目数か端の目数を減らしてください。","Jede Abnahme benötigt zwei Maschen. Weniger Abnahmen oder Randmaschen wählen."));
  const rows=[];
  let used=0;
  for(let i=0;i<d;i++){
   const before=e+2*i+Math.round((2*i+1)*free/(2*d));
   rows.push([i+1,before-used,(before+1)+" + "+(before+2),n-before-2]);
   used=before+2;
  }
  return {summary:t("先按原花样织，再把标出的两针并成一针。最后照常织完剩下的针数","Work the plain count in pattern, then decrease the indicated pair to one. Finish in pattern with","指定数を模様通りに編み、次の2目を1目にします。最後に模様通りに編む目数","Zuerst wie vorgesehen stricken, dann das angegebene Paar zusammenstricken. Zum Schluss normal stricken")+" "+(n-used)+" · "+t("完成后总针数","Final stitch count","完成後の目数","Maschen danach")+" "+(n-d),
   columns:[t("步骤","Step","手順","Schritt"),t("先照常织几针","Work first","先に編む目数","Zuerst stricken"),t("再并针（原针号）","Then join (original positions)","次にまとめる目（元の番号）","Dann zusammen (ursprüngliche Nummern)"),t("还没织的针数","Unworked","未編みの目数","Noch unbearbeitet")],rows};
 }
 globalThis.craft={...globalThis.craft,6:{fields,run}};
})();
