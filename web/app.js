const $=s=>document.querySelector(s),app=$('#app'),share=$('#share'),language=$('#language');
const icon=(d,size=26)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const symbol=([,g,,,,d])=>'<span class="symbol cat'+g+'">'+icon(d,29)+'</span>';
const el=(tag,text='',cls)=>{let e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,fn,cls='plain')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
let timer,auto,objectURL,category=-1,query='',tools,items,groups;
const drafts={};
function notify(s){let t=$('#toast');clearTimeout(timer);t.textContent=s;t.hidden=false;timer=setTimeout(()=>t.hidden=true,3000)}
async function copy(s){try{await navigator.clipboard.writeText(s);notify(w('copied'))}catch{prompt(w('copyAsk'),s)}}
function normalize(s){return s.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu,'').replace(/[-_]/g,' ')}
function home(){
 player?.clear();player=null;
 app.innerHTML='<div class="hero"><div><h1>'+w('heading')+'</h1><p>'+w('lead')+'</p></div><div class="search">'+icon('M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',22)+'<input type="search"></div></div><div id="tabs" class="actions"></div><div class="cards"></div>';
 const input=$('input');input.value=query;input.placeholder=w('search');input.setAttribute('aria-label',w('search'));
 function show(){
  const list=$('.cards');list.replaceChildren();
  for(const it of items){
   const [id,g,name,desc]=it;
   const cn=cards.find(c=>c[0]===id).slice(2,5).join(' ');
   const terms=normalize([cn,trad(cn),...entries[id],...words[['audio','craft','data'][g]],groups[g],tools[id].fields.map(f=>f[0]).join(' ')].join(' '));
   const matches=normalize(query).trim().split(/\s+/).every(k=>/^#?\d+$/.test(k)?Number(k.replace('#',''))===id:terms.includes(k));
   if((category!==-1&&category!==g)||!matches)continue;
   const link=el('a','','card');link.href='#'+id;
   link.innerHTML='<div class="row">'+symbol(it)+'<small>'+groups[g]+' · '+String(id).padStart(5,'0')+'</small></div><h2>'+name+'</h2><p>'+desc+'</p><span class="open">'+w('open')+'</span>';
   list.append(link)
  }
  if(!list.children.length)list.append(btn(w('none'),()=>{category=-1;query='';home()}))
 }
 input.oninput=()=>{query=input.value;show()};
 [w('all'),...groups].forEach((name,i)=>{
  let b=btn(name,()=>{category=i-1;for(let t of $('#tabs').children)t.setAttribute('aria-pressed',t===b);show()},'');
  b.setAttribute('aria-pressed',category===i-1);$('#tabs').append(b)
 });
 show()
}
let player;
function detail(it){
 player?.clear();player=null;
 const [id,,name,desc,action]=it,tool=tools[id],demo=tool.fields.map(f=>f[1]);
 const defaults=demo.map((v,i)=>({1:{3:'2',4:'全部'},9:{8:'英寸'},12:{1:'1'}}[id]?.[i]??''));
 const optional={1:[3,4,5],2:[2],3:[6],6:[2],8:[2,3,4,5,6,7],19:[1],25:[1]}[id]||[];
 const state=drafts[id]??={values:defaults.slice(),sample:false,dirty:true,grid:id===11};
 const url=baseURL+'?lang='+L;
 app.innerHTML='<div class="row subnav"><a class="link" href="'+(single?url:'#home')+'">'+w('back')+'</a><a id="offline" class="link" href="'+baseURL+'downloads/'+id+'.zip">'+w('offline')+'</a></div><div class="intro row">'+symbol(it)+'<div><h1>'+name+'</h1><p>'+desc+'</p></div></div><div class="work"><form class="panel"><div class="row"><h2>'+w('inputs')+'</h2></div><div id="fields"></div><button class="run primary">'+action+'</button></form><section class="panel" id="result" tabindex="-1" aria-live="polite"></section></div>';
 $('#offline').title=w('downloadHelp');
 const result=$('#result'),form=$('form'),fields=$('#fields'),more=el('details'),controls=[];
 more.append(el('summary',w('extra')));
 const reset=btn(state.sample?w('start'):w('example'),()=>{
  if(!state.sample&&state.values.some((x,i)=>x!==defaults[i])&&!confirm(w('replace')))return;
  if(state.sample)delete drafts[id];
  else drafts[id]={values:demo.slice(),sample:true,dirty:false,grid:id===11};
  clearTimeout(auto);detail(it)
 });
 $('form .row').append(reset);
 function error(s){result.replaceChildren(el('h2',w('error')),el('p',s,'answer error'))}
 function change(i,value){
  if(tool.controls){state.step=0;state.stopped=false}
  state.values[i]=value;state.sample=false;state.dirty=true;reset.textContent=w('example');
  clearTimeout(auto);result.replaceChildren(el('h2',w('result')),el('p',w('wait')));
  auto=setTimeout(()=>{if(form.isConnected)render(false)},350)
 }
 const rowFields={1:[5],2:[3],3:[4,5],9:[3],11:[0]};
 function repeat(i,wrap,label){
  const area=el('div'),notes=id===11,stock=id===2;
  const heads=notes?[w('time'),w('title')]:stock?[w('count'),w('length')]:[label];
  if(notes||stock)wrap.append(el('small',heads.join('　/　')));
  const rows=state.rows??={};
  const raw=state.values[i];
  if(!rows[i])rows[i]=notes?raw.split('\n').map(line=>line.split(/^(\S+)\s+(?:[-–—]\s+)?/).slice(1)).map(a=>a.length?a:['','']):
    raw.split(/\s+/).map(s=>stock?(s.includes('x')?s.split('x'):['1',s]):[s]);
  function sync(){
   const values=rows[i].map(r=>r.map(s=>s.trim()));
   change(i,values.map(r=>notes?r[0]+' - '+r[1]:stock?r[0]+'x'+r[1]:r[0]).join(notes?'\n':' '));
  }
  function paint(){
   area.replaceChildren();
   rows[i].forEach((line,j)=>{
    let row=el('div','','repeat');
    heads.forEach((h,k)=>{
     let x=el('input');x.value=line[k];x.setAttribute('aria-label',h+' '+(j+1));x.placeholder=notes?(k?w('title'):'00:00'):stock?(k?w('length'):w('count')):demo[i].split(' ')[0];
     if(!notes)x.inputMode='decimal';
     x.oninput=()=>{line[k]=x.value;sync()};row.append(x)
    });
    if(rows[i].length>1){let del=btn('−',()=>{rows[i].splice(j,1);paint();sync()});del.setAttribute('aria-label',w('remove')+' '+(j+1));row.append(del)}
    area.append(row)
   });controls[i]=area.querySelector('input')
  }
  paint();wrap.append(area,btn('＋ '+w('add'),()=>{rows[i].push(stock?['1','']:notes?['','']:['']);paint();sync();area.lastChild.firstChild.focus()}))
 }
 const order=id===9?[8,0,1,2,3,4,5,6,7]:demo.map((_,i)=>i);
 for(const i of order){
  const [label,example,hint,type]=tool.fields[i];
  const wrap=el('div','','field'),title=el('label',label),help=el('small',hint);
  (optional.includes(i)?more:fields).append(wrap);
  wrap.append(title);
  if(id===11){
   const mode=btn(state.grid?w('paste'):w('rows'),()=>{
    if(!state.sample&&state.values[0].trim()&&!confirm(T('切换会清空章节，继续吗？','Clear chapters and switch?','章を消去して切り替えますか？','Kapitel löschen und wechseln?')))return;
    state.grid=!state.grid;state.rows={};state.values[0]=state.sample?demo[0]:'';state.dirty=!state.sample;clearTimeout(auto);detail(it)
   });wrap.append(mode)
  }
  if(rowFields[id]?.includes(i)&&(id!==11||state.grid)){
   if(id===11)help.textContent=T('时间用分和秒，例如 01:30 表示 1 分 30 秒。','Use minutes and seconds. 01:30 means 1 minute 30 seconds.','分と秒で入力。01:30 は1分30秒です。','Minuten und Sekunden eingeben. 01:30 entspricht 1 Minute 30 Sekunden.');
   else if(id===2)help.textContent=T('相同长度填一行。每种花色裁一条。','Group equal lengths. Cut one strip per print.','同じ長さはまとめて入力。柄ごとに1本です。','Gleiche Längen zusammenfassen. Ein Streifen je Muster.');
   else help.textContent=w('rowhint');
   wrap.append(help);repeat(i,wrap,label);continue
  }
  const choices=id===1&&i===4?[
   ['全部',T('全部','All','すべて','Alle')],['奇数',T('奇数行','Odd rows','奇数段','Ungerade Reihen')],['偶数',T('偶数行','Even rows','偶数段','Gerade Reihen')]]:
   id===9&&i===8?[['英寸',T('英寸','Inches','インチ','Zoll')],['厘米',T('厘米','Centimeters','センチ','Zentimeter')]]:null;
  const v=el(choices?'select':type==='text'?'textarea':'input');controls[i]=v;
  if(choices)choices.forEach(([value,text])=>v.add(new Option(text,value)));
  v.id=title.htmlFor='entry'+i;help.id='hint'+i;v.setAttribute('aria-describedby',help.id);
  v.value=state.values[i];v.placeholder=example||w('optional');v.spellcheck=false;
  if(id!==19&&type!=='text'&&!choices)v.inputMode='decimal';
  wrap.append(help);
  if(type==='text'){
   const file=el('input'),picker=btn(w('file'),()=>file.click(),'pick');
   file.type='file';file.hidden=true;file.accept=({11:'.txt,.csv,.tsv',12:'.txt',13:'.cue',14:'.txt',19:'.json,.txt',21:'.csv,.tsv,.txt',23:'.ged,.txt',24:'.ged,.txt',25:'.ged,.txt',27:'.ged,.txt'})[id];
   if(tool.accept?.[i]){file.multiple=true;file.accept=tool.accept[i]}
   let pending=0;
   const namesOnly=data=>data.split('\n').map(line=>line.split('\t')[0]).join('\n');
   if(tool.readFiles){file.accept='.flac';file.multiple=i>0;v.readOnly=true;v.placeholder=label;v.value=namesOnly(v.value)}
   async function receive(files){
    if(!files.length)return;
    if(tool.readFiles){
     const token=++pending;
     if(state.sample)tool.fields.forEach((_,j)=>{state.values[j]='';controls[j].value=''});
     v.value='';change(i,'');clearTimeout(auto);
     try{
      const data=await tool.readFiles(files,i);
      if(token!==pending||!wrap.isConnected)return;
      v.value=namesOnly(data);change(i,data);
     }catch(e){
      if(token===pending&&wrap.isConnected)error(e instanceof DOMException?w('file')+' · FLAC':e.message);
     }
     return
    }
    if(!tool.accept?.[i])return read(files[0]);
    const names=Array.from(files,f=>f.name);
    if(names.some(s=>/[\r\n\t]/.test(s)))return error(T('文件名含换行或制表符。','Name contains a tab or newline.','名前にタブか改行があります。','Name enthält Tab oder Zeilenumbruch.'));
    v.value=names.join('\n');v.dispatchEvent(new Event('input'))
   }
   async function read(f){
    if(!f)return;
    if(f.size>5000000)return error(w('size'));
    try{
     const raw=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
     if(!wrap.isConnected)return;
     v.value=raw;v.dispatchEvent(new Event('input'));picker.textContent=f.name+' · '+w('change')
    }catch{error(w('encoding'))}
   }
   file.onchange=()=>{receive(file.files);file.value=''};
   wrap.ondragover=e=>e.preventDefault();wrap.ondrop=e=>{e.preventDefault();receive(e.dataTransfer.files)};
   wrap.append(picker,file);
   v.onfocus=()=>{if(state.sample)v.select()};
   v.addEventListener('input',()=>{picker.textContent=w('file');
    if(state.sample)tool.fields.forEach((f,j)=>{if(i!==j&&f[3]==='text'){state.values[j]='';controls[j].value=''}})
   })
  }
  v.oninput=()=>change(i,v.value);wrap.append(v)
 }
 if(optional.length){more.open=state.sample||optional.some(i=>state.values[i]!==defaults[i]);fields.append(more)}
 player=tool.mount?.(fields,controls[0],state);
 function render(explicit){
  if(objectURL)URL.revokeObjectURL(objectURL);
  const missing=order.find(i=>!optional.includes(i)&&(!state.values[i].trim()||state.rows?.[i]?.some(r=>r.some(x=>!x.trim()))));
  if(missing!==undefined){
   const note=w('empty')+' · '+tool.fields[missing][0];
   result.replaceChildren(el('h2',w('result')),el('p',explicit?note:w('wait'),explicit?'answer error':''));
   if(explicit){controls[missing].focus();notify(note)}
   return false
  }
  try{
   const values=state.values.map((v,i)=>(id===19||tool.fields[i][3]==='text')?v:v.normalize('NFKC').replace(/,/g,'.').trim());
   const r=tool.controls?tool.run(values,state.step,state.stopped):tool.run(values);state.dirty=false;
   if(id===11||id===13){
    const clock=value=>{
     const [s,frac]=value.split('.');
     const h=Math.floor(s/3600),m=Math.floor(s/60)%60;
     const pad=n=>String(n).padStart(2,'0');
     const tail=frac.replace(/0+$/,'');
     return (h?h+':':'')+pad(m)+':'+pad(s%60)+(tail?(L==='de'?',':'.')+tail:'')
    };
    const points=r.rows.every(row=>row[0]===row[1]);
    r.columns=points?[w('time'),w('title')]:[T('开始','Start','開始','Start'),T('结束','End','終了','Ende'),w('title')];
    r.rows=r.rows.map(([a,b,t])=>points?[clock(a),t]:[clock(a),clock(b),t])
   }
   if(id<10&&L==='de'){
    const decimal=s=>String(s).replace(/(\d)\.(?=\d)/g,'$1,');
    r.summary=decimal(r.summary);r.rows=r.rows.map(row=>row.map(decimal))
   }
   result.replaceChildren(el('h2',state.sample?w('preview'):w('your')),el('p',r.summary,'answer'));
   tool.controls?.(result,state,render,r);
   const box=el('div','','preview'),table=el('table'),head=table.createTHead().insertRow();
   r.columns.forEach(c=>head.append(el('th',c)));
   const body=table.createTBody();
   if(r.columns.length>2)table.className='stack';
   for(const row of r.rows.slice(0,300)){let tr=body.insertRow();row.forEach((c,i)=>{const td=el('td',String(c));if(player&&i===0)td.replaceChildren(btn(c,()=>player.jump(c)));td.dataset.label=r.columns[i];tr.append(td)})}
   box.append(table);if(r.rows.length)result.append(box);
   if(r.rows.length>300)result.append(el('p',w('limit')));
   const plain=r.plain??[r.summary,r.columns.join('  '),...r.rows.map(row=>row.join('  '))].join('\n');
   const a=el('a',w(id===12?'sheet':r.download?'labels':'save'),'share primary');
   objectURL=URL.createObjectURL(new Blob([r.download??plain],{type:id===12?'text/html;charset=utf-8':'text/plain;charset=utf-8'}));
   a.download=r.filename??name.replace(/[?？]/g,'')+'.txt';a.href=objectURL;
   let buttons=el('div','','actions');buttons.append(a,btn(w('copy'),()=>copy(id===12?plain:r.download??plain),''));
   result.append(buttons);
   if(!single&&(id===11||id===13)){
    result.append(btn(w('next'),()=>{if(drafts[12]&&!drafts[12].sample&&!confirm(w('replace')))return;drafts[12]={sample:false,dirty:false,values:[r.download,'1']};location.hash='12'}))
   }
  }catch(e){error(e.message)}
  return true
 }
 form.onsubmit=e=>{e.preventDefault();clearTimeout(auto);if(render(true)){result.focus();result.scrollIntoView({block:'nearest'})}};
 render(false);
 if(id===12){let link=el('a',w('notes'),'link');link.href=(single?url:'')+'#11';fields.prepend(link)}
}
function route(){
 clearTimeout(auto);
 const it=items.find(x=>single?x[0]===single:'#'+x[0]===location.hash);
 document.title=(it?it[2]+' · ':'')+w('brand');
 share.innerHTML=icon('M9 8l3-3a5 5 0 0 1 7 7l-3 3M8 9l-3 3a5 5 0 0 0 7 7l3-3M8 16l8-8',20)+w('share');
 share.onclick=()=>copy(baseURL+'?lang='+L+(it?'#'+it[0]:''));
 if(it)detail(it);else home();scrollTo(0,0)
}
function localize(){
 installTools();
 tools={...globalThis.audio,...globalThis.craft,...globalThis.dataTools};
 groups=['audio','craft','data'].map(w);
 items=cards.map(([id,g,n,d,a,path])=>{
  const translated=T([n,d,a].join('|'),...entries[id].slice(0,3)).split('|');
  return [id,g,...translated,path]
 });
 document.documentElement.lang=localeCodes[L];language.value=L;language.setAttribute('aria-label',w('lang'));
 $('.brand').lastChild.textContent=w('brand');$('.brand').href=single?baseURL+'?lang='+L:'#home';
 $('footer span').textContent=w('private');$('footer a').textContent=w('project');
 for(let key in drafts)if(drafts[key].sample){
  drafts[key]={sample:true,values:tools[key].fields.map(f=>f[1]),grid:drafts[key].grid}
 }
 route()
}
for(const [k,label] of Object.entries(locales))language.add(new Option(label,k));
language.onchange=()=>{
 globalThis.L=language.value;
 try{localStorage.setItem('tool-lang',L)}catch{}
 if(location.protocol.startsWith('http'))history.replaceState(null,'','?lang='+L+location.hash);
 localize()
};
window.addEventListener('hashchange',route);localize();
