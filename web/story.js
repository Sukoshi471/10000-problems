(()=>{
 const t=T;
 const chapter=t("故事","Story","お話","Geschichte");
 const fields=[[t("书签清单","Bookmarks","しおり一覧","Lesezeichen"),"00:00:00 "+chapter+" 1\n00:12:08 "+chapter+" 2",
 t("用上方按钮添加，或打开之前保存的 TXT。每行一个时间和标题。","Use the button above or open a saved TXT. One time and title per line.","上のボタンで追加するか、保存済みのTXTを開きます。1行に時刻とタイトルを入力。","Oben hinzufügen oder gespeicherte TXT öffnen. Pro Zeile eine Zeit und ein Titel."),"text"]];
 const stamp=n=>[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,"0")).join(":");
 const seconds=s=>s.split(":").reduce((n,x)=>n*60+Number(x),0);
 function run([text]){
  const rows=[],seen=new Set();
  text.split(/\r\n?|\n/).forEach((line,i)=>{
   if(!line.trim())return;
   const m=/^((?:\d{1,4}:)?[0-5]?\d:[0-5]\d)\s+(.+)$/.exec(line.trim());
   if(!m)throw Error(t("请按 00:12:08 故事名 填写，行号 ","Use 00:12:08 Title on line ","時刻と題名を 00:12:08 題名 の形式で入力。行 ","Format 00:12:08 Titel verwenden in Zeile ")+(i+1));
   const n=seconds(m[1]);
   if(seen.has(n))throw Error(t("时间重复，请修改行号 ","Duplicate time. Edit line ","時刻が重複しています。行 ","Doppelte Zeit in Zeile ")+(i+1));
   seen.add(n);rows.push([stamp(n),m[2]]);
  });
  if(!rows.length)throw Error(t("请先添加书签。","Add a bookmark first.","しおりを追加してください。","Zuerst ein Lesezeichen setzen."));
  rows.sort((a,b)=>seconds(a[0])-seconds(b[0]));
  return {rows,columns:[t("跳转时间","Jump to","移動先","Springen zu"),t("标题","Title","タイトル","Titel")],
   summary:t("点时间跳转。关闭前保存清单，下次打开同一音频和清单。","Tap a time to jump. Save before closing. Reopen the same audio and list next time.","時刻で移動。閉じる前に保存し、次回は同じ音声と一覧を開きます。","Zeit zum Springen antippen. Vor dem Schließen speichern. Später dieselbe Audiodatei und Liste öffnen."),
   plain:rows.map(r=>r.join(" ")).join("\n"),filename:"bookmarks.txt"};
 }
 function mount(fields,area,state){
  const panel=el("div","","field"),audio=el("audio"),file=el("input");
  audio.controls=true;audio.style.width="100%";file.type="file";file.accept="audio/*";file.hidden=true;
  const choose=t("选择本机有声书","Choose local audiobook","音声ファイルを選ぶ","Lokales Hörbuch wählen");
  const pick=btn(choose,()=>file.click(),"pick");
  const mark=btn(t("在这里加书签","Bookmark here","ここにしおりを追加","Hier markieren"),()=>{
   if(!audio.readyState)return notify(choose);
   const time=stamp(Math.floor(audio.currentTime));
   const old=state.sample?"":area.value.trim();
   if(old&&runSafe(old,time))return;
   area.value=(old?old+"\n":"")+time+" "+chapter+" "+(old?old.split("\n").length+1:1);
   area.dispatchEvent(new Event("input"));
  },"share primary");
  function runSafe(old,time){
   try{if(!run([old]).rows.some(r=>r[0]===time))return false}
   catch(e){notify(e.message);return true}
   notify(t("这里已有书签。","Already bookmarked.","登録済みです。","Bereits markiert."));return true;
  }
  function clear(){
   audio.pause();
   if(audio.src)URL.revokeObjectURL(audio.src);
   audio.removeAttribute("src");audio.load();
  }
  file.onchange=()=>{
   const f=file.files[0];if(!f)return;
   clear();pick.textContent=f.name;audio.src=URL.createObjectURL(f);file.value="";
  };
  audio.onerror=()=>{if(audio.isConnected&&audio.src)notify(t("无法播放，请试用 MP3。","Cannot play. Try MP3.","再生できません。MP3をお試しください。","Wiedergabe nicht möglich. MP3 versuchen."))};
  panel.append(pick,file,audio,mark);fields.prepend(panel);
  return {clear,jump(time){
   if(!audio.readyState)return notify(choose);
   const n=seconds(time);
   if(n>=audio.duration)return notify(t("超出时长，请核对音频。","Past the end. Check the audio file.","音声の長さを超えています。","Zeit liegt hinter dem Dateiende."));
   audio.currentTime=n;audio.play().catch(()=>notify(choose));
  }};
 }
 globalThis.audio={...globalThis.audio,14:{fields,run,mount}};
})();
