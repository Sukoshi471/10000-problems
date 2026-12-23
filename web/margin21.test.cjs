const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const run=read('margin21.js');
const languages=['zh','tw','en','ja','de'];
for(const lang of languages){
 const el=(tag,text='',cls='')=>({tag,textContent:text,style:{},className:cls,children:[],append(...els){this.children.push(...els)},setAttribute(){},addEventListener(type,f){this[type]=f}});
 const root=el('main');
 vm.runInNewContext(run+'\nmarginExample(root,lang)',{el,root,lang});
 const details=root.children[0], [summary,grid,output,hint,cta]=details.children;
 assert.equal(details.tag,'details');assert.equal(details.id,'margin-example');
 assert.equal(details.open,undefined);assert.equal(grid.children.length,3);
 const vals=grid.children.map(l=>l.children[0]), value=()=>output.textContent.replaceAll(',','.');
 assert.ok(value().includes('29.14%')&&value().includes('$184.24')&&value().includes('$15.24'),value());
 const link=cta.children[0];
 assert.equal(link.rel,'noopener noreferrer');assert.equal(link.referrerPolicy,'no-referrer');
 const url=new URL(link.href);
 assert.equal(url.origin+url.pathname,'https://zibuduo.gumroad.com/l/margin-desk');
 assert.deepEqual([...url.searchParams.keys()],['utm_source','utm_medium','utm_campaign']);
 function change(i,v){vals[i].value=String(v);vals[i].input()}
 change(0,100);change(1,65);assert.ok(value().includes('35.00%')&&value().includes('$100.00')&&value().includes('$0.00'));
 change(1,'65,01');assert.ok(value().includes('$100.02'));change(2,0);assert.ok(value().includes('$65.01'));
 for(const [i,v] of [[2,'-1'],[2,100],[2,'99.1'],[2,''],[2,'abc'],[2,'35.05'],[1,-12],[1,'0.011'],[0,'0'],[0,'not valid']]){
  change(2,35);change(1,65);change(0,100);change(i,v);assert.equal(output.className,'answer error');
 }
 assert.equal(link.href,url.toString());
 assert.equal(url.search,'?utm_source=project10000&utm_medium=referral&utm_campaign=header_watch_21');
 console.log(lang,summary.textContent,'OK');
}

const dist='../share-site/dist/';
for(const dir of fs.readdirSync(path.join(__dirname,dist,'tools'))){
 const page=read(dist+'tools/'+dir+'/index.html');
 assert.equal(page.split('zibuduo.gumroad.com').length,dir==='21'?2:1);
}
assert.equal(read(dist+'index.html').split('zibuduo.gumroad.com').length,2);
assert.ok(!read('../工具箱.html').includes('zibuduo.gumroad.com'));
