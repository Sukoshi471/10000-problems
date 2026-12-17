(()=>{
 const t=T;
 const fields=[
  [t("图解要求挑几针？","Pattern pickup count","指定の拾い目数","Maschen laut Anleitung"),"75",t("看袖子开始处的说明。","Check the start of the sleeve instructions.","袖の編み始めを確認します。","Am Ärmelanfang nachsehen.")],
  [t("实际挑了几针？","Actual pickup count","実際の拾い目数","Tatsächlich aufgefasste Maschen"),"65",t("数一圈，填针上的总数。","Count the full round on your needles.","1周分の目を数えます。","Alle Maschen der Runde zählen.")],
  [t("减针后要剩几针？","Target after decreases","減らし目後の目標","Ziel nach den Abnahmen"),"70",t("填图解下一阶段的总针数。","Use the total at the next checkpoint.","次の段階の合計を入力します。","Gesamtzahl am nächsten Kontrollpunkt.")]
 ];
 function run(input){
  const [p,a,g]=input.map(Number);
  if(input.length!==3||input.some(x=>!/^\d{1,6}$/.test(x)||+x<1||+x>100000))
   throw Error(t("三项都请填 1 到 100000 的整数。","Enter three whole numbers from 1 to 100000.","各欄に1から100000までの整数を入力してください。","Drei ganze Zahlen von 1 bis 100000 eingeben."));
  if(g>p)throw Error(t("目标高于图解起针数，请选减针阶段。","Choose a decrease stage with a target no higher than the pattern pickup.","目標が指定目数以下の区間を選んでください。","Das Ziel darf die Vorgabe am Anfang nicht überschreiten."));
  if(p-g>=a)throw Error(t("照图解减针会没有剩余针，请核对针数。","No stitches would remain. Check the three counts.","目が残りません。目数を確認してください。","Keine Maschen übrig. Bitte Angaben prüfen."));
  const diff=g-a;
  const msg=diff>0?t("即使不减针，仍然少","Even skipping decreases, you are short by","減らさなくても不足する目数","Auch ohne Abnahmen fehlen"):
   diff<0?t("从实际针数到目标，需净减","Net decrease needed from actual count","実際の目数から減らす目数","Nötige Abnahmen ab Istwert"):
   t("不减针刚好达到目标。","Skipping decreases matches the target.","減らさず目標に一致します。","Ohne Abnahmen stimmt die Zahl.");
  return {summary:msg+(diff?' '+Math.abs(diff):'')+' · '+t("改图解前核对袖窿深度、行密和花样。","Check armhole depth, row gauge and repeats before changing the pattern.","変更前に袖ぐりの深さ、段ゲージ、模様を確認してください。","Vor Änderungen Armlochtiefe, Reihenprobe und Muster prüfen."),
   columns:[t("做法","Plan","方法","Plan"),t("剩余针数","Stitches left","残り目数","Maschen übrig"),t("比目标多或少","Above / below target","目標との差","Abweichung")],
   rows:[[t("按原计划减","Planned decreases","指定の減目","Geplante Abnahmen")+' '+(p-g),a-p+g,a-p],
         [t("不减针","Skip decreases","減らさない","Keine Abnahmen"),a,a-g]]}
 }
 globalThis.craft={...globalThis.craft,4:{fields,run}}
})();
