(()=>{
 const t=T;
 const fields=[
  [t("从第几行开始重复？","First row to repeat","繰り返しの最初の段","Erste Reihe im Rapport"),"3",t("例：重复第 3 到 10 行，填 3。","For rows 3–10 enter 3.","3～10段なら3。","Bei Reihen 3–10 hier 3 eingeben.")],
  [t("重复到第几行？","Last row to repeat","繰り返しの最後の段","Letzte Reihe im Rapport"),"10",t("同一个例子填 10。","In this example enter 10.","この例では10。","Im Beispiel 10 eingeben.")],
  [t("织完哪一行要停下检查？","Check after which row?","何段目の後に確認しますか？","Nach welcher Reihe prüfen?"),"5",t("例如第 5 行后数剩余针数，填 5。","Enter 5 to count stitches after row 5.","5段目の後に目数を数えるなら5。","Zum Zählen nach Reihe 5 hier 5 eingeben.")]
 ];
 function run(input,n=0,stopped=false){
  const [a,b,c]=input.map(Number);
  if(input.length!==3||input.some(x=>!/^[1-9]\d{0,3}$/.test(x))||a>b||c<a||c>b)
   throw Error(t("请填 1 到 9999 的行号。起点不能晚于终点，检查行要在这段内。","Use rows 1–9999. The check row must fall between the first and last rows, inclusive.","1～9999の段番号を入力し、開始段から終了段の間に確認段を指定してください。","Reihen von 1 bis 9999 eingeben. Die Prüfreihe muss im Rapport liegen."));
  const size=b-a+1,row=a+n%size,round=1+Math.floor(n/size);
  const check=row===c;
  const status=stopped?t("已在检查行停下","Stopped at checkpoint","確認段で停止","An der Prüfreihe gestoppt"):
   check?t("织完这行先检查图解条件，再决定是否继续。","After this row check your pattern before continuing.","この段を編んだら、続ける前に条件を確認してください。","Nach dieser Reihe die Bedingung in der Anleitung prüfen."):
   t("织完这行再前进。","Advance after knitting this row.","この段を編んでから進みます。","Erst nach dieser Reihe weitergehen.");
  const cols=[t("第几次重复","Repeat","繰り返し回数","Durchgang"),t("图解行号","Pattern row","編み図の段","Reihe"),t("检查行","Check row","確認段","Prüfreihe")];
  return {summary:cols[1]+" "+row+" · "+status,columns:cols,rows:[[round,row,c]],check};
 }
 function controls(result,state,refresh,r){
  const bar=el("div","","actions");
  const update=(step,stop=false)=>{
   state.step=(state.step||0)+step;state.stopped=stop;
   refresh(false);result.focus({preventScroll:true});
  };
  if(!state.stopped){
   if(r.check)bar.append(btn(t("条件已满足，停下","Condition met · stop","条件達成・停止","Bedingung erfüllt · Stopp"),()=>update(0,true),"share primary"));
   bar.append(btn(r.check?t("检查后继续","Checked · continue","確認して続ける","Geprüft · weiter"):t("织完了，下一行","Done · next row","編めた・次の段へ","Fertig · nächste Reihe"),()=>update(1),r.check?"plain":"share primary"));
  }
  if(state.step||state.stopped)bar.append(btn(t("撤销上一步","Undo","元に戻す","Rückgängig"),()=>update(state.stopped?0:-1)));
  result.append(bar,el("p",t("修改行号或刷新页面会重新开始。","Editing row numbers or reloading restarts the count.","段番号の変更や再読み込みで最初に戻ります。","Änderungen der Reihennummern oder Neuladen starten die Zählung neu.")));
 }
 globalThis.craft={...globalThis.craft,10:{fields,run,controls}};
})();
