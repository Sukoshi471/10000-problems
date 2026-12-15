(()=>{
 const t=T;
 const sample="0 HEAD\n0 @I1@ INDI\n1 RESI\n2 SOUR @S1@\n3 OBJE @M1@\n3 OBJE @M1@\n2 SOUR @S2@\n3 OBJE @M1@\n0 TRLR";
 function run([input]){
  const stack=[],groups=new Map();
  let count=0,links=0;
  for(const raw of input.replace(/^\uFEFF/,'').split(/\r\n?|\n/)){
   count++;
   if(!raw.trim())continue;
   const m=/^(\d{1,2}) +(?:@[^@\s]+@ +)?([A-Za-z0-9_]+)(?: +(.*))?$/.exec(raw);
   if(!m||+m[1]>stack.length)throw Error(t("检查 GEDCOM 格式和层级，行号 ","Check GEDCOM syntax and nesting at line ","形式と階層を確認してください。行番号 ","GEDCOM-Format und Ebene prüfen, Zeile ")+count);
   const level=+m[1],tag=m[2].toUpperCase(),value=(m[3]||'').trim();
   stack.length=level;
   if(level&&tag==='OBJE'&&/^@[^@\s]+@$/.test(value)){
    links++;
    const parent=stack[level-1],key=parent+':'+value;
    if(!groups.has(key))groups.set(key,{parent,lines:[]});
    groups.get(key).lines.push(count)
   }
   stack.push(count)
  }
  if(!links)throw Error(t("没有可检查的 OBJE 指针。请导出含媒体链接的家谱。","No OBJE pointers found. Export your tree with media links.","OBJE 参照がありません。メディア参照を含めて書き出してください。","Keine OBJE-Verweise gefunden. Mit Medienverweisen exportieren."));
  const rows=[];
  for(const {parent,lines} of groups.values())if(lines.length>1)rows.push([parent,lines.length,lines.join(', ')]);
  return {
   summary:t("检查链接数 / 待核对组数","Links checked / groups to review","確認した参照数 / 要確認グループ数","Geprüfte Verweise / auffällige Gruppen")+' · '+links+' / '+rows.length+'. '+
    t("只检查同一父项内的相同指针。请按行号核对，不要直接删除。","Only identical pointers under one parent are flagged. Inspect the lines before making changes.","同じ親の下の同一参照だけを検出します。変更前に該当行をご確認ください。","Nur gleiche Verweise im selben übergeordneten Eintrag werden markiert. Vor Änderungen die Zeilen prüfen."),
   columns:[t("父项行号","Parent line","親の行","Übergeordnete Zeile"),t("次数","Occurrences","回数","Anzahl"),t("附件行号","Link lines","参照行","Verweiszeilen")],rows
  }
 }
 globalThis.dataTools={...globalThis.dataTools,23:{fields:[[t("家谱文件","Family tree","家系図","Stammbaum"),sample,t("选择导出的 UTF-8 .ged 文件，无需照片。","Choose an exported UTF-8 .ged file. No photos needed.","UTF-8 の .ged ファイルを選択。写真は不要です。","Exportierte UTF-8-Datei (.ged) auswählen. Fotos sind nicht nötig."),"text"]],run}}
})();
