(()=>{
'use strict';
const tools={...globalThis.audio,...globalThis.craft,...globalThis.dataTools};
const groups=['音频整理','手工计算','文件检查'];
const items=[
 [11,0,'把章节笔记转成音频标签','粘贴时间和标题，生成 Audacity 能导入的 TXT 文件。','生成标签','M3 10v4m4-9v14m5-16v18m5-15v12m4-8v4'],
 [12,0,'给录音校对分工','按文字量把标签分给多人，生成带时间的可打印校对表。','生成校对表','M9 5H5v16h14V5h-4M9 3h6v4H9zM8 12l2 2 5-4M9 18h6'],
 [21,2,'检查表格有没有错列','比较两份 CSV 表头，找出漏掉、新增或调换顺序的列。','比较表头','M3 4h18v16H3zM3 9h18M9 9v11m6-11v11M3 14h18'],
 [1,1,'毛衣袖子哪几行要收针？','输入起始和目标针数，列出每次加减针的行号。','生成逐行清单','M8 3l-6 5 3 5 2-1v9h10v-9l2 1 3-5-6-5c-1 4-7 4-8 0ZM7 18h10'],
 [9,1,'绣绷选多大？','对照十字绣图案和手头的布料，找出能装下的最小绣绷。','找合适的绣绷','M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 4V2h6v2M8 9l8 8m-8 0 8-8'],
 [2,1,'拼布包边要裁多长？','填入被面周长和余布长度，算出每种花色要裁多少。','生成裁剪清单','M3 3h18v18H3zM12 3v18M3 12h18M3 3l9 9 9-9M3 21l9-9 9 9'],
 [13,0,'从 CUE 提取曲目时间','选择一张专辑的曲目表，生成每首歌的起点标签。','提取曲目','M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 9l12-2'],
 [25,2,'检查家谱迁移遗漏','对比 GEDCOM 导出文件，检查中间名和自定义字段。','检查家谱','M9 2h6v5H9zM12 7v5M5 16v-4h14v4M2 16h6v6H2zM16 16h6v6h-6z'],
 [3,1,'毛衣织出来会合身吗？','用洗后样片的针密比较不同尺码，看看穿起来有多宽松。','比较尺码','M3 7h18v10H3zM7 7v5m5-5v3m5-3v5'],
 [8,1,'这些经线能织几件？','扣除损耗和折边，估算能织几件毛巾或围巾。','计算件数','M5 3v18m7-18v18m7-18v18M2 6h20M2 12h20M2 18h20']
];
const $=s=>document.querySelector(s),app=$('#app'),share=$('#share');
const icon=(d,size=26)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const symbol=([,g,,,,d])=>'<span class="symbol cat'+g+'">'+icon(d,29)+'</span>';
const el=(tag,text,cls)=>{let e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
let timer,objectURL,category=-1,query='';
const drafts={};
function notify(s){let t=$('#toast');clearTimeout(timer);t.textContent=s;t.hidden=false;timer=setTimeout(()=>t.hidden=true,3000)}
async function copy(s){try{await navigator.clipboard.writeText(s);notify('已复制，可以粘贴了')}catch{prompt('请选中后复制',s)}}
function home(){
 app.innerHTML='<div class="hero"><div><h1>今天想解决什么问题？</h1><p>选一个工具，先看示例，再换成自己的数据。</p></div><div class="search">'+icon('M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',22)+'<input type="search" placeholder="搜工具，比如「音频」" aria-label="搜索工具"></div></div><div id="tabs" class="actions"></div><div class="cards"></div>';
 const input=$('input');input.value=query;
 function show(){
  const list=$('.cards');list.replaceChildren();
  for(const it of items){
   const [id,g,name,desc]=it;
   if((category!==-1&&category!==g)||!(name+desc+groups[g]).toLowerCase().includes(query.trim().toLowerCase()))continue;
   let link=el('a','','card');link.href='#'+id;
   link.innerHTML='<div class="row">'+symbol(it)+'<small>'+groups[g]+'</small></div><h2>'+name+'</h2><p>'+desc+'</p><span class="open">打开工具</span>';
   list.append(link)
  }
  if(!list.children.length){let reset=el('button','没找到，显示全部工具');reset.onclick=()=>{category=-1;query='';home()};list.append(reset)}
 }
 input.oninput=()=>{query=input.value;show()};
 ['全部',...groups].forEach((name,i)=>{
  let b=el('button',name);b.setAttribute('aria-pressed',category===i-1);
  b.onclick=()=>{category=i-1;for(let t of $('#tabs').children)t.setAttribute('aria-pressed',t===b);show()};$('#tabs').append(b)
 });
 show()
}
function detail(it){
 const [id,,name,desc,action]=it,tool=tools[id],demo=tool.fields.map(f=>f[1]);
 let state=drafts[id]??={values:demo.slice(),sample:true,dirty:false};
 app.innerHTML='<a class="link" id="back" href="#home">全部工具</a><div class="intro row">'+symbol(it)+'<div><h1>'+name+'</h1><p>'+desc+'</p></div></div><div class="work"><form class="panel"><div class="row"><h2>填写资料</h2><button type="button" class="plain" id="demo">载入示例</button></div><div class="notice" id="mode"></div><div id="fields"></div><button class="run primary">'+action+'</button></form><section class="panel" id="result" tabindex="-1" aria-live="polite"></section></div>';
 const result=$('#result'),mode=$('#mode'),inputs=[],picks=[];
 function status(){
  mode.replaceChildren();
  if(state.sample){mode.append('正在展示示例。');const start=el('button','清空并开始填写','plain');start.type='button';start.onclick=()=>{blank();inputs[0].focus()};mode.append(start)}
  else{mode.hidden=true}
 }
 function invalidate(){
  state.sample=false;state.dirty=true;status();
  result.replaceChildren(el('h2','查看结果'),el('p','填好后点击「'+action+'」。'))
 }
 function blank(){
  inputs.forEach((v,i)=>{v.value=state.values[i]=v.tagName==='SELECT'?demo[i]:id===12&&i===1?'1':''});
  picks.forEach(b=>b.textContent='选择本机文件');invalidate()
 }
 function error(s){result.replaceChildren(el('h2','还需要检查一下'),el('p',s,'answer error'));result.focus()}
 $('#demo').onclick=()=>{if(state.sample||!state.values.some(Boolean)||confirm('用示例替换当前输入？')){delete drafts[id];detail(it)}};
 tool.fields.forEach(([label,example,hint,type],i)=>{
  let wrap=el('div','','field'),title=el('label',label),help=el('small',hint);
  const options=example==='全部'?['全部','奇数','偶数']:example==='英寸'?['英寸','厘米']:null;
  let v=document.createElement(options?'select':type==='text'?'textarea':'input');
  if(options)options.forEach(x=>v.add(new Option(x,x)));
  v.id=title.htmlFor='entry'+i;help.id='hint'+i;v.setAttribute('aria-describedby',help.id);v.spellcheck=false;
  v.value=state.values[i];v.placeholder=example?'例如 '+example:'可留空';inputs.push(v);
  wrap.append(title,help);
  if(type==='text'){
   let picker=el('button','选择本机文件','pick'),file=document.createElement('input');
   file.type='file';file.hidden=true;file.accept=({11:'.txt,.csv,.tsv',12:'.txt',13:'.cue',21:'.csv,.tsv,.txt',25:'.ged,.txt'})[id];
   picker.type='button';picker.onclick=()=>file.click();picks.push(picker);
   async function read(f){
    if(!f)return;
    if(f.size>5000000)return error('文件超过 5 MB。请剪取需要的内容后粘贴。');
    try{
     const raw=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
     if(!wrap.isConnected)return;
     if(state.sample)blank();
     v.value=state.values[i]=raw;invalidate();picker.textContent='已选 '+f.name+' · 更换'
    }catch{error('无法读取文件。请另存为 UTF-8 文本，或直接粘贴文字。')}
   }
   file.onchange=()=>{read(file.files[0]);file.value=''};
   wrap.ondragover=e=>e.preventDefault();wrap.ondrop=e=>{e.preventDefault();read(e.dataTransfer.files[0])};
   wrap.append(picker,file);
   v.addEventListener('focus',()=>{if(state.sample)v.select()});
   v.addEventListener('input',()=>{if(state.sample){let content=v.value;blank();v.value=content}picker.textContent='选择本机文件'})
  }
  v.oninput=()=>{state.values[i]=v.value;invalidate()};
  wrap.append(v);$('#fields').append(wrap)
 });
 function render(){
  if(objectURL)URL.revokeObjectURL(objectURL);
  try{
   const r=tool.run(state.values.slice());
   state.dirty=false;
   result.replaceChildren(el('h2',state.sample?'示例结果':'你的结果'),el('p',r.summary,'answer'));
   const box=el('div','','preview'),table=document.createElement('table'),head=table.createTHead().insertRow();
   r.columns.forEach(c=>head.append(el('th',c)));
   const body=table.createTBody();
   if(r.columns.length>2)table.className='stack';
   for(const row of r.rows.slice(0,300)){let tr=body.insertRow();row.forEach((c,i)=>{const td=el('td',String(c));td.dataset.label=r.columns[i];tr.append(td)})}
   box.append(table);result.append(box);
   if(r.rows.length>300)result.append(el('p','预览前 300 行，下载可获取全部结果。'));
   const plain=[r.summary,r.columns.join('　'),...r.rows.map(row=>row.join('　'))].join('\n');
   const a=el('a',id===12?'下载可打印校对表':r.download?'下载标签文件':'保存结果','share primary');
   objectURL=URL.createObjectURL(new Blob([r.download??plain],{type:id===12?'text/html;charset=utf-8':'text/plain;charset=utf-8'}));
   a.download=r.filename??name.replace('？','')+'.txt';a.href=objectURL;
   let buttons=el('div','','actions'),c=el('button','复制文字');c.onclick=()=>copy(id===12?plain:r.download??plain);
   buttons.append(a,c);result.append(buttons);
   if(id===11||id===13){
    let next=el('button','用这些标签生成校对表','plain');
    next.onclick=()=>{if(drafts[12]&&!drafts[12].sample&&!confirm('替换校对表中的内容？'))return;drafts[12]={sample:state.sample,dirty:false,values:[r.download,'1']};location.hash='12'};
    result.append(next)
   }
   if(id===12){let link=el('a','只有时间和标题？先生成标签','link');link.href='#11';result.append(document.createElement('br'),link)}
  }catch(e){error(e.message)}
 }
 $('form').onsubmit=e=>{e.preventDefault();render();result.focus();result.scrollIntoView({block:'nearest'})};
 status();if(!state.dirty)render();else invalidate()
}
function route(){
 const it=items.find(x=>'#'+x[0]===location.hash);
 document.title=(it?it[2]+' · ':'')+'随手工具箱';
 share.innerHTML=icon('M9 8l3-3a5 5 0 0 1 7 7l-3 3M8 9l-3 3a5 5 0 0 0 7 7l3-3M8 16l8-8',20)+(it?'分享这个工具':'分享工具箱');
 share.onclick=()=>copy('https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/'+(it?'#'+it[0]:''));
 if(it)detail(it);else home();scrollTo(0,0)
}
window.addEventListener('hashchange',route);route();
})();
