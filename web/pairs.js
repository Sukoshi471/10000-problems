(()=>{
 const t=T;
 const raw="arw cr2 cr3 crw dng nef nrw orf pef raf rw2 srw raw rwl 3fr iiq".split(" ");
 const fields=[
  [t("选中的 JPEG","Selected JPEGs","選んだ JPEG","Ausgewählte JPEGs"),"A.JPG\t4\nB.JPG\nC.JPG",
   t("可多选。仅读取文件名，请每次处理一个拍摄目录。","Select multiple files. Names only, one shoot at a time.","複数選択可。名前だけを使用し、撮影フォルダーごとに処理します。","Mehrfachauswahl möglich. Nur Namen, je ein Aufnahmeordner."),"text"],
  [t("同一批的全部 RAW","All RAWs from that shoot","同じ撮影の全 RAW","Alle RAWs dieser Aufnahme"),"A.NEF\t3\nB.NEF\nB.DNG",
   t("也可两栏各粘贴一份清单，每行一个文件名。评分可用 Tab 键隔开，填 0 至 5。","Or paste one name per line in both boxes. Add a tab and 0–5 for optional ratings.","両欄に1行1ファイル名で貼り付け可。評価はタブの後に0～5で入力。","Oder je ein Name pro Zeile in beide Felder. Optional Tab und Bewertung 0–5 ergänzen."),"text"]
 ];
 function parse(input,ext){
  const map=new Map(),items=[];
  input.replace(/^\uFEFF/,'').split(/\r\n?|\n/).forEach((line,i)=>{
   if(!line.trim())return;
   const parts=line.split('\t'),name=parts[0].replace(/\\/g,'/'),dot=name.lastIndexOf('.');
   if(dot<=name.lastIndexOf('/')+1||!ext.includes(name.slice(dot+1).toLowerCase())||parts.length>2||parts.length===2&&!/^[0-5]$/.test(parts[1]))
    throw Error((ext===raw?'RAW':'JPEG')+' #'+(i+1)+' · '+t("检查扩展名和评分。","Check extension and rating.","拡張子と評価を確認してください。","Endung und Bewertung prüfen."));
   const key=name.slice(0,dot),item={name,key,stars:parts[1]??''};
   if(!map.has(key))map.set(key,[]);
   map.get(key).push(item);items.push(item)
  });
  if(!items.length)throw Error(t("请填写两份清单。","Fill both lists.","両方の一覧を入力してください。","Beide Listen ausfüllen."));
  return {map,items}
 }
 function run([a,b]){
  const picks=parse(a,['jpg','jpeg']),all=parse(b,raw);
  let count=0;
  const rows=picks.items.map(({name,key,stars})=>{
   const hits=all.map.get(key)||[];
   let status,match;
   if(hits.length>1||picks.map.get(key).length>1)status=t("重名，需核对","Ambiguous","重複あり","Mehrdeutig");
   else if(!hits.length)status=t("没有找到","Missing","見つかりません","Fehlt");
   else{
    count++;match=hits[0];
    status=stars&&match.stars?(stars===match.stars?t("评分相同","Same rating","評価一致","Gleiche Bewertung"):t("评分不同","Different rating","評価不一致","Andere Bewertung")):t("已配对","Paired","対応あり","Zugeordnet")
   }
   return [name,stars||'—',match?.name||'—',match?.stars||'—',status]
  });
  return {summary:t("唯一配对","Unique pairs","一意のペア","Eindeutige Paare")+' · '+count+' / '+rows.length+' · '+t("只核对清单，不会同步 Lightroom。","List check only. No Lightroom sync.","一覧の確認のみ。Lightroom との同期はありません。","Nur Listenprüfung. Keine Lightroom-Synchronisierung."),
   columns:['JPEG','JPEG ★','RAW','RAW ★',t("结果","Result","結果","Ergebnis")],rows}
 }
 globalThis.dataTools={...globalThis.dataTools,20:{fields,run,accept:['.jpg,.jpeg',raw.map(e=>'.'+e).join(',')]}}
})();
