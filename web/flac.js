(()=>{
 const t=T;
 const fields=[
  [t("原始整张专辑","Original album","元のアルバム","Originalalbum"),"Album.flac\t6\t48000\t24\t960000",t("选一个 FLAC 文件。只读取前 42 字节。","Choose one FLAC. Only the first 42 bytes are read.","FLACを1つ選択。先頭42バイトのみ読みます。","Eine FLAC-Datei wählen. Nur die ersten 42 Bytes werden gelesen."),"text"],
  [t("分轨后的全部歌曲","All exported tracks","分割後の全曲","Alle exportierten Titel"),"01.flac\t6\t48000\t24\t480000\n02.flac\t2\t48000\t24\t480000",t("一次选中全部 FLAC 歌曲，不要选原文件。","Select all FLAC tracks together. Exclude the original.","元ファイルを除き、分割したFLACをまとめて選択。","Alle FLAC-Titel zusammen auswählen, ohne Original."),"text"]
 ];
 const invalid=t("请选择带有标准文件头的 FLAC。","Choose a native FLAC with a standard header.","標準ヘッダーのFLACを選んでください。","FLAC mit Standardheader wählen.");
 function parse(bytes,name){
  if(bytes.length!==42||bytes.slice(0,4).join()!=="102,76,97,67"||(bytes[4]&127)||bytes[5]||bytes[6]||bytes[7]!==34||/[\r\n\t]/.test(name))throw Error(name+" · "+invalid);
  const rate=bytes[18]*4096+bytes[19]*16+(bytes[20]>>4);
  const ch=((bytes[20]>>1)&7)+1,bits=((bytes[20]&1)*16+(bytes[21]>>4))+1;
  const count=bytes.slice(22,26).reduce((n,b)=>n*256+b,bytes[21]&15);
  if(!rate||bits<4)throw Error(name+" · "+invalid);
  return [name,ch,rate,bits,count].join("\t");
 }
 async function readFiles(files,i){
  if((!i&&files.length!==1)||files.length>500)throw Error(t("原文件选一个，歌曲最多选 500 首。","Choose one original and up to 500 tracks.","元ファイル1つと最大500曲を選択。","Ein Original und bis zu 500 Titel wählen."));
  return (await Promise.all(Array.from(files,async f=>parse(new Uint8Array(await f.slice(0,42).arrayBuffer()),f.name)))).join("\n");
 }
 function run([original,tracks]){
  const decode=s=>{const [name,...v]=s.split("\t");if(!name||v.length!==4||v.some(x=>!/^\d+$/.test(x)))throw Error(invalid);return [name,...v.map(Number)]};
  const [,ch,hz,bits,total]=decode(original);
  const list=tracks.split("\n").map(decode);
  const diff=list.reduce((sum,r)=>sum+r[4],0)-total;
  const mismatch=t("不同","Changed","相違","Abweichung"),same=t("一致","Match","一致","Gleich");
  const rows=list.map(([name,c,h,b,n])=>[name,c,h,b,n||"?",c===ch&&h===hz&&b===bits?same:mismatch]);
  const delta=!total||list.some(r=>!r[4]||r[2]!==hz)?"?":diff;
  return {summary:t("原声道数","Original channels","元のチャンネル数","Originalkanäle")+" "+ch+" · "+t("总采样数差值","Sample count difference","総サンプル数の差","Differenz der Sampleanzahl")+" "+delta+" · "+t("仅比声道数、采样率和位深。? 表示无法比较。不验证声道顺序或内容。","Match covers channels, rate and depth. ? means unavailable. Order and audio are unverified.","判定はチャンネル数、周波数、ビット深度のみ。? は比較不可。順序と音声は未確認。","Vergleich nur für Kanalzahl, Rate und Bittiefe. ? bedeutet unbekannt. Reihenfolge und Inhalt ungeprüft."),
   columns:[t("歌曲","Track","曲","Titel"),t("声道","Channels","チャンネル","Kanäle"),"Hz","bit",t("采样数","Samples","サンプル数","Samples"),t("格式","Format","形式","Format")],rows};
 }
 globalThis.audio={...globalThis.audio,15:{fields,run,readFiles,parse}};
})();
