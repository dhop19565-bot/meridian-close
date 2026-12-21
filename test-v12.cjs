
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
const xml=txt=>({getElementsByTagNameNS(ns,k){
 const re=new RegExp('<'+k+'(?=[ />])([^>]*?)(?:/>|>([\\s\\S]*?)</'+k+'>)','g');
 return [...txt.matchAll(re)].map(m=>({...xml(m[2]||''),getAttribute(n){return new RegExp('(?:^| )'+n+'="([^"]+)"').exec(m[1])?.[1]??null},textContent:m[2]}))
}});
Object.assign(ctx,{File,xml,DecompressionStream});
async function check12(){
 sample10();$('#glConfirm').checked=true;confirm10();handle11('glTab','4');
 const t=tie12(data11),bank=t.find(r=>r.a==='1000');
 assert.equal(bank.opening,15925000);assert.equal(bank.closing,18425000);assert.equal(bank.gap,0);
 assert.equal(t.find(r=>r.a==='6200').opening,null);
 const i=data11.rows.findIndex(r=>r.j==='AP-203');journal11(i);assert(panel.innerHTML.includes('Assign investigation'));
 assign12(i);assert.throws(()=>make12(i,0,0,'Check','2027-01-07'));
 const row=make12(i,0,1,'Inspect invoice','2027-01-07');
 assert.throws(()=>make12(i,0,1,'Inspect invoice','2027-01-07'));
 assert.equal(row.case12.original.length,2);
 task(row.id);assert(panel.innerHTML.includes('Open current voucher'));
 handle12('glSource',String(row.id));assert(panel.innerHTML.includes('Open investigation'));
 saveEvidence(month(),row,0,null,null,'Matched to file');
 act(month(),row,0,'submit');act(month(),row,1,'approve');
 assert(!roll(month(),'2027-01').tasks.find(t=>t.case12));
 tab11(5);assert($('#shell').innerHTML.includes('Inspect invoice'));
 const report=await workbook(await report12().arrayBuffer(),xml);assert.equal(report.sheets[0].name,'Accounts');
 assert.equal((await report.cell(0,'L'+(5+t.indexOf(bank)))).value,0);
 assert.equal((await report.cell(1,'G5')).value,400000);
 const grid=grid10(demo10(db)),map=suggest10(grid.header);
 grid.rows.find(r=>r[map.j]==='AP-203')[map.text]='Revised description';
 const groups=stage10(db,grid,map,0);
 apply10(db,{groups,w:db,period:db.period,actor:db.actor,rev:1,name:'Revised'});
 assert.equal(row.phase,1);assert.equal(row.proof,'');assert.equal(row.case12.original[0].text,'Roof repairs');
 assert(row.case12.changed);
 assert.throws(()=>act(month(),row,0,'submit'));
 assert.equal(db.gl10.imports.length,2);
 console.log('GL investigation assignment, trace, sign-off reset, rollover, trial balance and Excel report passed.')
}
vm.runInContext('('+(check12).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
