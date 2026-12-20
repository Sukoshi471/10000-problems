(()=>{
 const t=T;
 const backing=t("底布","Backing","裏布","Rückseitenstoff");
 const batting=t("铺棉","Batting","キルト芯","Volumenvlies");
 const edge=t("每边多留多少？","Extra per side","各辺の余白","Zugabe je Seite");
 const fields=[
  [t("被面有多宽？","Quilt top width","キルトトップの幅","Breite des Quilttops"),"120",t("量左右两边的距离。","Measure left to right.","左右の長さを測ります。","Von links nach rechts messen.")],
  [t("被面有多长？","Quilt top length","キルトトップの長さ","Länge des Quilttops"),"150",t("从上量到下，所有数字用同一单位。","Measure top to bottom. Use one unit throughout.","上下を測り、単位はすべて統一します。","Von oben nach unten messen. Überall dieselbe Einheit verwenden.")],
  [backing+" · "+edge,"10",t("左右各留 10 就填 10。先向压线店确认。","For 10 on each side enter 10. Check with your quilter.","左右に各10なら10と入力。加工店に確認してください。","Bei 10 je Seite nur 10 eingeben. Beim Quiltservice nachfragen.")],
  [batting+" · "+edge,"5",t("四边各留 5 就填 5。","For 5 on all four sides enter 5.","四辺に各5なら5と入力。","Bei 5 an jeder Kante nur 5 eingeben.")]
 ];
 function run(input){
  const [w,h,b,v]=fields.map(([label],i)=>{
   const x=String(input[i]).trim().replace(",",".");
   if(!/^\d{1,6}(\.\d{1,3})?$/.test(x)||(i<2&&+x===0))
    throw Error(label+" · "+t("请填数字，最多六位整数和三位小数。被面尺寸要大于零。","Use up to six digits and three decimals. Top dimensions must exceed zero.","整数6桁、小数3桁以内で入力。トップの寸法は0より大きくしてください。","Bis zu sechs Vor- und drei Nachkommastellen. Maße des Tops müssen positiv sein."));
   return Math.round(+x*1000);
  });
  const fmt=n=>(n/1000).toLocaleString(t("zh-CN","en","ja","de"),{useGrouping:false});
  const cut=(name,x)=>[name,fmt(w+2*x),fmt(h+2*x)];
  return {summary:t("按下表各裁一整片。单位和输入相同，已包含四边留量。","Cut one piece of each in your input unit. All four margins are included.","入力と同じ単位で各1枚裁ちます。四辺の余白込みです。","Je ein Stück in der eingegebenen Einheit zuschneiden. Alle vier Zugaben sind enthalten."),
   columns:[t("材料","Material","素材","Material"),t("裁多宽","Cut width","裁ち幅","Zuschnittbreite"),t("裁多长","Cut length","裁ち丈","Zuschnittlänge")],
   rows:[cut(backing,b),cut(batting,v)]};
 }
 globalThis.craft={...globalThis.craft,7:{fields,run}};
})();
