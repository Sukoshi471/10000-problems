(()=>{
 const t=T,defaults="GPSLatitude GPSLongitude GPSPosition GPSAltitude SerialNumber BodySerialNumber LensSerialNumber OwnerName CameraOwnerName";
 const fields=[
  [t("ExifTool 报告","ExifTool report","ExifTool レポート","ExifTool-Bericht"),'[{"SourceFile":"a.jpg","GPS:GPSLatitude":12},{"SourceFile":"b.jpg","Artist":"Example"}]',
   t("选择 UTF-8 JSON 报告，无需照片。生成报告可用","Choose UTF-8 JSON, no photos. Generate with","写真ではなく UTF-8 JSON を選択。作成例","UTF-8-JSON auswählen, keine Fotos. Erstellen mit")+" exiftool -j -G1 -a ./exports","text"],
  [t("自定义检查字段","Custom tags","確認するタグ","Eigene Tags"),defaults,
   t("用空格分隔，留空检查以下字段","Separate with spaces. Blank uses","空白区切り。空欄時は次のタグ","Mit Leerzeichen trennen. Standard")+" · "+defaults]
 ];
 function run([input,list]){
  const rules=new Set((list.trim()||defaults).toLowerCase().split(/[\s,，]+/));
  if([...rules].some(k=>!/^[\w-]+(?::[\w-]+)*$/.test(k)))throw Error(t("字段名请用空格分隔，例如 GPSLatitude City。","Separate tags with spaces, e.g. GPSLatitude City.","タグは空白で区切ります。例 GPSLatitude City","Tags mit Leerzeichen trennen, z. B. GPSLatitude City."));
  const bad=t("请选择 ExifTool 生成的完整 JSON 报告。","Choose a complete ExifTool JSON report.","ExifTool の完全な JSON を選択してください。","Vollständigen ExifTool-JSON-Bericht wählen.");
  let data;
  try{data=JSON.parse(input.replace(/^\uFEFF/,''))}catch{throw Error(bad)}
  if(!Array.isArray(data)||!data.length)throw Error(bad);
  let count=0;
  const rows=data.map((r,i)=>{
   if(typeof r?.SourceFile!=='string'||!r.SourceFile||Object.keys(r).length<2)throw Error(bad+' #'+(i+1));
   const hits=Object.keys(r).filter(k=>{
    const key=k.toLowerCase(),tag=key.split(':').pop();
    if(tag==='warning'||tag==='error')throw Error(t("请先检查报告中的警告或错误","Check report warnings or errors first","先に警告やエラーを確認してください","Zuerst Warnungen und Fehler prüfen")+' #'+(i+1));
    return rules.has(tag)||rules.has(key)
   });
   if(hits.length)count++;
   return [i+1,hits.length,hits.join(', ')||'—']
  });
  return {summary:t("含指定字段的记录","Records with matches","該当レコード","Treffer in Datensätzen")+' · '+count+' / '+rows.length+' · '+
   t("只查报告顶层字段。未命中不代表没有隐私信息。","Top-level keys only. No match does not guarantee privacy.","最上位のキーのみ。該当なしでも個人情報が残る場合があります。","Nur oberste Ebene. Auch ohne Treffer können private Daten enthalten sein."),
   columns:[t("记录序号","Record","番号","Nr."),t("命中数","Count","件数","Anzahl"),t("字段名","Tag names","タグ名","Tag-Namen")],rows}
 }
 globalThis.dataTools={...globalThis.dataTools,19:{fields,run}}
})();
