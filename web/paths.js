(()=>{
 const t=T;
 const fields=[
  [t("家谱文件","Family tree","家系図","Stammbaum"),"0 HEAD\n0 @M1@ OBJE\n1 FILE D:\\Æ\\A.jpg\n0 @M2@ OBJE\n1 FILE D:\\Æ\\B.jpg\n0 @M3@ OBJE\n1 FILE old/C.png\n0 TRLR",t("选择家谱软件导出的 UTF-8 .ged 文件。","Select a UTF-8 .ged export.","UTF-8 の .ged を選択してください。","UTF-8-Export (.ged) auswählen."),"text"],
  [t("现在的照片和附件","Current photos and attachments","現在の写真と添付ファイル","Aktuelle Fotos und Anhänge"),"A.jpg\nC.png\nC.png",t("一次选中全部附件，只取文件名。也可以每行粘贴一个文件名。","Select all attachments together. Only names are used. Or paste one filename per line.","まとめて選択。名前のみ使用します。1行1ファイル名で貼り付けも可能です。","Alle zusammen auswählen. Nur Namen werden verwendet. Alternativ je Zeile einen Dateinamen einfügen."),"text"]
 ];
 function run([ged,names]){
  const counts=new Map(),items=[];
  const parts=s=>s.split(/[\\/]/).pop();
  for(const line of names.split(/\r\n?|\n/)){
   const name=parts(line);
   if(name.trim())counts.set(name,(counts.get(name)||0)+1);
  }
  if(!counts.size)throw Error(t("请选择附件或填写文件名。","Choose attachments or enter filenames.","添付ファイルを選ぶか名前を入力してください。","Anhänge auswählen oder Dateinamen eingeben."));
  const statuses=[t("未选到","Not selected","選択なし","Nicht ausgewählt"),t("同名候选","One candidate","候補1件","Ein Kandidat"),t("多个同名","Ambiguous","同名が複数","Mehrdeutig")];
  let depth=-1,media=-1;
  ged.replace(/^\uFEFF/,"").split(/\r\n?|\n/).forEach((line,i)=>{
   if(!line.trim())return;
   const m=/^(\d{1,2}) +(?:@[^@\s]+@ +)?([A-Za-z0-9_]+)(?: +(.*))?$/.exec(line);
   if(!m||+m[1]>depth+1)throw Error(t("检查 GEDCOM 行号 ","Check GEDCOM line ","GEDCOMの行を確認：","GEDCOM prüfen in Zeile ")+(i+1));
   depth=+m[1];
   if(depth<=media)media=-1;
   if(m[2]==="OBJE")media=depth;
   if(media<0||depth!==media+1||m[2]!=="FILE")return;
   const path=(m[3]||"").trim(),name=parts(path);
   if(!name||/^[a-z][a-z0-9+.-]+:/i.test(path))return;
   const n=counts.get(name)||0;
   items.push([path.slice(0,-name.length)||".",name,i+1,n,statuses[Math.min(n,2)]]);
  });
  if(!items.length)throw Error(t("找不到本机附件路径。请导出含 OBJE 和 FILE 的家谱。","No local paths. Export a tree with OBJE and FILE.","ローカルパスなし。OBJE と FILE を含めて出力してください。","Keine lokalen Pfade. Mit OBJE und FILE exportieren."));
  items.sort((a,b)=>a[0].localeCompare(b[0])||a[2]-b[2]);
  return {summary:statuses[0]+" "+items.filter(x=>!x[3]).length+" · "+statuses[2]+" "+items.filter(x=>x[3]>1).length+" · "+t("只比本机文件名，区分大小写。同名不代表同一文件。报告含原路径。","Local names only, case-sensitive. A name match does not prove identity. Report includes old paths.","ローカル名を大文字小文字も区別して比較。同名でも別の可能性があります。元のパスを含みます。","Nur lokale Namen, Großschreibung beachten. Gleiche Namen beweisen keine Identität. Bericht enthält alte Pfade."),
   columns:[t("原目录","Old folder","元のフォルダー","Alter Ordner"),t("文件名","Filename","ファイル名","Dateiname"),t("行号","Line","行","Zeile"),t("同名数量","Matches","件数","Treffer"),t("结果","Result","結果","Ergebnis")],rows:items};
 }
 globalThis.dataTools={...globalThis.dataTools,27:{fields,run,accept:[null,"*/*"]}};
})();
