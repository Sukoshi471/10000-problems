(()=>{
 const t=T;
 const sample="0 HEAD\n0 @I1@ INDI\n1 BIRT\n2 DATE 1900\n2 PLAC York\n1 BIRT\n2 DATE 1900\n2 PLAC York\n0 TRLR";
 const fields=[[t("家谱文件","Family tree","家系図","Stammbaum"),sample,t("选择 UTF-8 的 .ged 文件。按行号回到原文件核对。","Choose a UTF-8 .ged file. Review the indicated lines in the original.","UTF-8 の .ged を選び、元ファイルの該当行を確認します。","UTF-8-Datei (.ged) wählen und die angegebenen Zeilen im Original prüfen."),"text"]];
 function run([input]){
  const groups=new Map();
  let person=0,event=null,depth=-1,seen=false;
  function finish(){
   if(!event||!(event.DATE||event.PLAC))return;
   const key=JSON.stringify([person,event.tag,event.DATE,event.PLAC]);
   if(!groups.has(key))groups.set(key,{person,tag:event.tag,lines:[]});
   groups.get(key).lines.push(event.line);
  }
  input.replace(/^\uFEFF/,'').split(/\r\n?|\n/).forEach((s,i)=>{
   if(!s.trim())return;
   const m=/^(\d{1,2}) +(?:@[^@\s]+@ +)?([A-Za-z0-9_]+)(?: +(.*))?$/.exec(s);
   if(!m||+m[1]>depth+1)throw Error(t("检查家谱格式，行号 ","Check GEDCOM at line ","GEDCOMの行を確認：","GEDCOM prüfen in Zeile ")+(i+1));
   depth=+m[1];
   const tag=m[2],value=(m[3]||"").trim();
   if(depth<2){finish();event=null}
   if(depth===0){person=tag==="INDI"?i+1:0;if(person)seen=true}
   if(person&&depth===1&&/^(BIRT|DEAT|BURI|CHR|BAPM|RESI|CREM)$/.test(tag))event={tag,line:i+1};
   if(event&&depth===2&&(tag==="DATE"||tag==="PLAC"))event[tag]=value;
  });
  finish();
  if(!seen)throw Error(t("请选择含个人记录的 GEDCOM 文件。","Choose a GEDCOM file with individual records.","個人レコードを含むGEDCOMを選択してください。","GEDCOM mit Personeneinträgen wählen."));
  const rows=Array.from(groups.values()).filter(g=>g.lines.length>1).map(g=>[g.person,g.tag,g.lines.join(", ")]);
  return {summary:(rows.length?t("可能重复的事件组","Possible duplicate groups","重複候補の組数","Mögliche Duplikatgruppen")+" "+rows.length:t("未找到相同事件。","No matching events found.","一致する出来事はありません。","Keine Treffer."))+" · "+t("同一人、同类事件、日期和地点相同，至少有一项资料。请先核对来源。","Same person, type, date and place, with a date or place present. Check sources first.","同一人物・種類で日付と場所が一致し、少なくとも一方に記載があります。出典を確認してください。","Gleiche Person, Art, Datum und Ort. Datum oder Ort muss vorliegen. Quellen prüfen."),
   columns:[t("个人行号","Person line","個人の行","Personenzeile"),t("事件代码","Event code","種類","Ereigniscode"),t("事件行号","Event lines","該当行","Ereigniszeilen")],rows};
 }
 globalThis.dataTools={...globalThis.dataTools,24:{fields,run}};
})();
