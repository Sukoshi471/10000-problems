const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
const base=path.join(__dirname,'../share-site/dist');
for(const id of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,19,20,21,23,24,25,27]){
 const source=fs.readFileSync(path.join(base,id?'tools/'+id:'','index.html'),'utf8')
    .split('<script>')[1].split('</script>')[0];
 new vm.Script(source);
 const logic=source.split("const $=s=>document.querySelector")[0];
 for(const lang of ['zh','tw','en','ja','de']){
  test('Offline '+(id||'catalog')+' '+lang,()=>{
   const sandbox={location:{search:'?lang='+lang},URLSearchParams};
   vm.runInNewContext(logic+';installTools();globalThis.all={...globalThis.audio,...globalThis.craft,...globalThis.dataTools};globalThis.brand=w("brand");',sandbox);
   const keys=Object.keys(sandbox.all);
   assert.equal(keys.length,id?1:22);
   if(id)assert.equal(keys[0],String(id));
   if(lang==='tw')assert.equal(sandbox.brand,'隨手工具箱');
   for(const [key,tool] of Object.entries(sandbox.all)){
    const r=tool.run(tool.fields.map(f=>f[1]));
    if(key==="27"){
     assert.equal(String(r.rows.map(row=>row[3])),"1,0,2");
     const s="0 HEAD\n1 FILE tree.ged\n0 @I@ INDI\n1 OBJE\n2 FILE Å/猫.jpg\n2 FILE https://test/x";
     assert.equal(JSON.stringify(tool.run([s,"猫.JPG"]).rows.map(row=>row.slice(0,4))),'[["Å/","猫.jpg",5,0]]');
     assert.throws(()=>tool.run(["0 HEAD\n1 FILE a","a"]));
     assert.throws(()=>tool.run([s,""]));
    }
    if(key==="6"){
     assert.equal(JSON.stringify(r.rows),'[[1,2,"3 + 4",7],[2,1,"6 + 7",4],[3,1,"9 + 10",1]]');
     assert.equal(tool.run(["9","3",""]).rows[2][2],"8 + 9");
     assert.equal(tool.run(["2","1"]).rows[0][1],0);
     for(const bad of [["5","3"],["9","0"],["8","3","2"],["8","1.5"]])assert.throws(()=>tool.run(bad));
    }
    if(key==="14"){
     assert.equal(tool.run([r.plain]).plain,r.plain);
     assert.equal(tool.run(["100:00:00 B\n1:05 故事 A"]).plain,"00:01:05 故事 A\n100:00:00 B");
     for(const bad of ["","1:60 X","00:00","0:01 A\n00:00:01 B"])assert.throws(()=>tool.run([bad]));
    }
    if(key==="24"){
     assert.equal(JSON.stringify(r.rows),'[[2,"BIRT","3, 6"]]');
     assert.equal(tool.run([tool.fields[0][1].replace("York","London")]).rows.length,0);
     assert.throws(()=>tool.run(["0 HEAD"]));
    }
    if(key==="15"){
     assert.equal(r.rows[1][1],2);
     assert.notEqual(r.rows[0][5],r.rows[1][5]);
     const header=new Uint8Array(42);
     header.set([102,76,97,67,128,0,0,34]);
     header.set([11,184,11,116,0,0,0,0],18);
     assert.equal(tool.parse(header,"原曲").split("\t").join(","),"原曲,6,48000,24,17179869184");
     assert.throws(()=>tool.parse(header.slice(0,30),"short"));
     assert.throws(()=>tool.parse(new Uint8Array(42),"bad"));
    }
    if(key==="10"){
     const args=["3","10","5"];
     assert.equal(tool.run(args,2).check,true);
     assert.equal(tool.run(args,10).check,true);
     assert.equal(String(tool.run(args,8).rows[0]),"2,3,5");
     assert.equal(tool.run(["2","2","2"],3).check,true);
     assert.throws(()=>tool.run(["3","10","2"]));
     assert.throws(()=>tool.run(["5","2","3"]));
     sandbox.el=()=>({items:[],append(...items){this.items.push(...items)}});
     sandbox.btn=(label,click)=>click;
     const state={},result={append(bar){this.bar=bar},focus(){}};
     const draw=()=>tool.controls(result,state,draw,tool.run(args,state.step,state.stopped));
     draw();result.bar.items[0]();result.bar.items[0]();result.bar.items[0]();
     assert.equal(state.stopped,true);
     result.bar.items[0]();result.bar.items[1]();
     assert.equal(state.step,3);
     result.bar.items[1]();assert.equal(state.step,2);
    }
    if(key==="7"){
     assert.equal(r.rows.map(row=>row.slice(1).join("x")).join("/"),"140x170/130x160");
     assert.equal(tool.run(["1,5","2","0","0.25"]).rows[0][1],lang==="de"?"1,5":"1.5");
     for(const x of ["","-2","0","NaN"])assert.throws(()=>tool.run([x,"2","0","1"]));
    }
    if(key==="20"){
     assert.equal(r.rows[0][2],"A.NEF");
     assert.equal(r.rows[1][2],"—");
     assert.notEqual(r.rows[1][4],r.rows[2][4]);
     assert.equal(tool.run(["a/x.jpg","b/x.nef"]).rows[0][2],"—");
     assert.equal(tool.run(["x.jpg\nx.jpeg","x.nef"]).rows[0][2],"—");
     assert.throws(()=>tool.run(["x.jpg\t6","x.nef"]));
    }
    if(key==="19"){
     assert.equal(r.rows[0][2],"GPS:GPSLatitude");
     assert.equal(r.rows[1][1],0);
     assert.doesNotMatch(JSON.stringify(r),/a\.jpg|Example/);
     assert.throws(()=>tool.run(["not json",""]));
     assert.throws(()=>tool.run(['[{"SourceFile":"x","Warning":"private"}]',""]));
     assert.equal(tool.run(['[{"SourceFile":"x","IPTC:City":"private"}]',"city"]).rows[0][1],1);
    }
    if(key==="4"){
     assert.equal(r.rows[0][1],60);
     assert.equal(r.rows[1][2],-5);
     assert.equal(tool.run(["75","66","66"]).rows[1][2],0);
     assert.throws(()=>tool.run(["9","2","7"]));
    }
    if(key==="5"){
     assert.equal(r.rows[0][0],71);
     for(const col of [1,2])assert.equal(r.rows.reduce((sum,row)=>sum+row[col],0),29);
     assert.throws(()=>tool.run(["8","3","5"]));
     assert.deepEqual(Array.from(tool.run(["5","4","4"]).rows,row=>row[2]),[0,2,0,2]);
    }
    if(key==="23")assert.equal(JSON.stringify(r.rows),'[[4,2,"5, 6"]]');
    assert.ok(r.summary && r.columns.length && Array.isArray(r.rows));
    if(['en','de'].includes(lang))assert.doesNotMatch(JSON.stringify([r,tool.fields.map(f=>[f[0],f[2]])]),/[\u4e00-\u9fff]/);
   }
  })
 }
}
