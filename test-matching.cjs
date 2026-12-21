// Matching between any two sources. Run: node test-matching.cjs build/Meridian_Close_V35.html

const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},insertAdjacentHTML(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,File,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
async function checkMatching(){
 const p=db.period,L=(d,ref,text,v)=>({d,ref,text,v}),run=(a,b,rule={days:3,tolerance:0})=>{const o=[keyed41(a),keyed41(b)];return suggest41(o,rule).map(g=>g.why+' '+g.keys.map(k=>k.length).join(':')+(g.diff?' '+g.diff:''))};
 const D='2026-12-10';
 // Each rule, and what must not match
 assert.deepEqual(run([L(D,'INV-1','',100),L(D,'INV-1','',50)],[L('2026-11-01','inv-1','',150)]),['Same reference 2:1']);
 assert.deepEqual(run([L(D,'INV-1','',100),L(D,'INV-1','',50)],[L(D,'INV-1','',100)]),['Same reference and amount 1:1']);
 assert.deepEqual(run([L(D,'PAY9','Settles INV-2',70)],[L('2026-10-01','INV-2','',70)]),['Reference in the description 1:1']);
 assert.deepEqual(run([L(D,'','a',70)],[L('2026-12-13','','b',70)]),['Same amount within 3 days 1:1']);
 assert.deepEqual(run([L(D,'','a',70)],[L('2026-12-14','','b',70)]),[],'outside the window');
 assert.deepEqual(run([L(D,'','a',70),L(D,'','c',70)],[L(D,'','b',70)]),[],'two candidates');
 assert.deepEqual(run([L(D,'','a',70)],[L(D,'','b',70)],{days:null,tolerance:0}),[]);
 assert.deepEqual(run([L(D,'X1','',1000)],[L(D,'X1','',998)]),[]);assert.deepEqual(run([L(D,'X1','',1000)],[L(D,'X1','',998)],{days:3,tolerance:2}),['Same reference, within tolerance 1:1 2']);
 // Speed on a full-size file
 const big=k=>keyed41(Array.from({length:10000},(_,i)=>L(D,'R'+i,k,i+1))),t0=Date.now();assert.equal(suggest41([big('a'),big('b')],{days:3,tolerance:0}).length,10000);assert(Date.now()-t0<3000);
 // A GL account against a file, through the screens
 const e=0,gl=(a,ref,v,d=D)=>({e,p,d,a,j:'V'+ref,ref,text:'Supplier bill',v});
 db.gl10={data:{[e+'/'+p]:{id:'x1',e,p,rows:[gl('2000','B1',-10000),gl('2000','B2',-5000),gl('2000','B3',-700),gl('6000','B1',10000)]}},notes:{}};remember39();
 panel.innerHTML='';await handle15('deskX41New');const say=(id,v)=>{$('#'+id).value=v};
 say('set41','Payables');say('company41','0');say('account410','2000');say('kind410','gl');say('kind411','file');say('days41','3');say('tolerance41','0.00');$('#flip410').checked=false;$('#flip411').checked=true;
 await assert.rejects(handle15('deskX41Save'),/Choose a file/);
 panel.open=true;await file41(1,new File(['Invoice,Posting date,Description,Amount\nB1,10/12/2026,Acme <x>,100.00\nB2,2026-12-10,Beta,"50.00"\nB9,2026-12-11,Late,12.00\n'],'ap.csv'));
 for(const c of Object.keys(labels41))say('col411'+c,String(draft41.files[1].map[c]));assert.equal(draft41.files[1].map.ref,0);
 await handle15('deskX41Save');const s=sets41()[0];let r=recon41(db,s);assert.deepEqual([r.lines[0].length,r.lines[1].length],[3,3]);assert(panel.innerHTML.includes('Accept 2 suggested matches'));assert(panel.innerHTML.includes('B9 · Late'));
 await handle15('deskX41Auto',s.id);r=recon41(db,s);assert.deepEqual(r.open.map(o=>o.map(l=>l.ref)),[['B3'],['B9']]);assert.equal(r.left[0]-r.left[1],r.total[0]-r.total[1]);
 // By hand: a difference needs a reason
 const keys=r.open.map(o=>o.map(l=>l.key));assert.throws(()=>link41(db,s,keys,0),/differs by £5.00/);link41(db,s,keys,0,'Price dispute');r=recon41(db,s);assert.equal(r.accepted,500);assert.equal(r.open.flat().length,0);
 await handle15('deskX41Undo',s.id+'|'+s.groups.at(-1).id);
 // A refreshed ledger keeps matches whose lines are still there
 db.gl10.data[e+'/'+p]={id:'x2',e,p,rows:[gl('2000','B2',-5000),gl('2000','B1',-9900),gl('2000','B3',-700)]};r=recon41(db,s);assert.deepEqual([r.groups.length,r.lost.length,r.open[0].length,r.open[1].length],[1,1,2,2]);
 open41(s);assert(panel.innerHTML.includes('1 match no longer applies'));await handle15('deskX41Clear',s.id);assert.equal(s.groups.length,1);
 assert.equal(csv41(s).length,7);assert(body41().includes('Payables'));
 // Next month: sources repeat and open lines come forward
 persist();action('next');assert.equal(due41().length,1);await handle15('deskX41Repeat');const n=sets41()[0];r=recon41(db,n);
 assert.deepEqual(r.open.map(o=>o.map(l=>l.ref+' '+l.from)),[['B1 '+p,'B3 '+p],['B1 '+p,'B9 '+p]]);assert.equal(due41().length,0);
 n.sides[1].rows=[['2027-01-04','B3','',700]];r=recon41(db,n);assert.deepEqual(suggest41(r.open,n.rule).map(g=>g.why),['Same reference']);
 // Two years of months stay quick
 const y={match41:[],gl10:{data:{}}};for(let i=0,q='2025-01';i<24;i++,q=nextPeriod(q))y.match41.push({...n,p:q,groups:[]});const t1=Date.now();recon41(y,y.match41.at(-1));assert(Date.now()-t1<500);
 // Part of the locked month
 const w=structuredClone(db),a=monthSeal(w,p);w.match41[0].groups=[];assert.notEqual(monthSeal(w,p),a);
 for(const [v,re] of [['x','not a date']])assert.throws(()=>rows41([['Date','Amount'],[v,'1']],{date:0,amount:1,ref:-1,text:-1,debit:-1,credit:-1}),new RegExp(re));
 assert.deepEqual(rows41([['Date','Dr','Cr'],[D,'5.00',''],[D,'','2.00']],{date:0,amount:-1,ref:-1,text:-1,debit:1,credit:2}).map(r=>r[3]),[500,-200]);
 console.log('Matching: rules, ambiguity, speed, file import, differences, refreshed ledger, carry-forward and lock passed.')
}
vm.runInContext('('+checkMatching.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
