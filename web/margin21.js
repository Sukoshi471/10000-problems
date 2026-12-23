// Mount only below Header Watch. No uploads, requests or access to header data.
function marginExample(root,lang) {
 const strings={
  zh:['供应商调价了？免费试算一件商品的毛利','当前售价','新进价','目标毛利率','当前毛利率','达到目标的最低售价','还需上调','只计算输入的单件成本。请另行核对运费、税费等支出。','用两份 CSV 批量核对货号及价格','英文版 · 一次性 39 美元','售价需大于零，进价不能为负，两者最多两位小数。毛利率请输入 0 至 99，最多一位小数。'],
  tw:['供應商調價了？免費試算一件商品的毛利','目前售價','新進價','目標毛利率','目前毛利率','達到目標的最低售價','還需調高','只計算輸入的單件成本。請另外核對運費、稅費等支出。','用兩份 CSV 批次核對貨號及價格','英文版 · 一次付費 39 美元','售價須大於零，進價不能為負，兩者最多兩位小數。毛利率請輸入 0 至 99，最多一位小數。'],
  en:['Supplier costs changed? Check one item’s margin for free','Selling price','New unit cost','Target margin','Current margin','Minimum price for target','Increase needed','Only the cost entered is included. Check shipping, taxes and fees separately.','Compare two CSVs by SKU in bulk','English · US$39 once','Use a positive price and a nonnegative cost, each with up to two decimals. Enter 0 to 99 for margin with up to one decimal.'],
  ja:['仕入れ値が変わったら、1商品の粗利率を無料で試算','販売価格','新しい仕入れ単価','目標粗利率','現在の粗利率','目標を満たす最低価格','必要な値上げ額','入力した単価のみで計算します。送料、税金、手数料は別途ご確認ください。','2つのCSVをSKU別に一括照合','英語版・買い切り39米ドル','販売価格は正の数、原価は0以上で、小数点以下2桁まで入力してください。粗利率は0〜99で小数点以下1桁までです。'],
  de:['Neue Einkaufspreise? Die Marge für einen Artikel kostenlos prüfen','Verkaufspreis','Neuer Einkaufspreis','Zielmarge','Aktuelle Marge','Mindestpreis für das Ziel','Nötige Erhöhung','Nur die eingegebenen Kosten zählen. Versand, Steuern und Gebühren separat prüfen.','Zwei CSV-Dateien nach SKU abgleichen','Englisch · einmalig 39 US-Dollar','Preis über null und Kosten ab null mit maximal zwei Nachkommastellen eingeben. Die Marge liegt zwischen 0 und 99 mit maximal einer Nachkommastelle.']
 };
 const s=strings[lang]||strings.en;
 const box=el('details','','panel');box.id='margin-example';
 box.append(el('summary',s[0]));
 const grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:0 15px';
 const args=['169.00','119.75','35'].map((v,i)=>{
  const label=el('label',s[i+1]+(i===2?' (%)':' (USD)'),'field');
  const input=el('input');input.type='text';input.inputMode='decimal';input.autocomplete='off';
  input.value=lang==='de'?v.replace('.',','):v;input.maxLength=14;
  label.append(input);grid.append(label);return input;
 });
 const output=el('p','','answer');output.style.marginTop='14px';output.setAttribute('aria-live','polite');
 const format=(n)=>n.toLocaleString(lang==='tw'?'zh-TW':lang,{maximumFractionDigits:2,minimumFractionDigits:2});
 function calc(){
  const vals=args.map(i=>i.value.trim().replace(',','.'));
  const [p,c,t]=vals.map((v,i)=>Math.round(Number(v)*(i===2?10:100)));
  if(!vals.slice(0,2).every(v=>/^\d{1,9}(\.\d{1,2})?$/.test(v))||!p||!/^\d{1,2}(\.\d)?$/.test(vals[2])||t>990){
   output.className='answer error';output.textContent=s[10];return;
  }
  const floor=Math.floor((c*1000+999-t)/(1000-t));
  output.className='answer';
  output.textContent=[s[4]+' '+format(100*(p-c)/p)+'%',s[5]+' $'+format(floor/100),s[6]+' $'+format(Math.max(0,floor-p)/100)].join('  ·  ');
 }
 args.forEach(i=>i.addEventListener('input',calc));calc();
 const more=el('p',s[8]+' · ');more.style.marginTop='10px';
 const link=el('a','Margin Desk · '+s[9]+' ↗','link');
 link.href='https://zibuduo.gumroad.com/l/margin-desk?utm_source=project10000&utm_medium=referral&utm_campaign=header_watch_21';
 link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
 more.append(link);box.append(grid,output,el('small',s[7]),more);root.append(box);
}
