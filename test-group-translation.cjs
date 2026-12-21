// Group trial balance and translation. Run: node test-group-translation.cjs build/Meridian_Close_V35.html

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
async function checkGroup(){
 const p=db.period,q=nextPeriod(p),go=(a,x)=>handle15('desk'+a,x),set=(id,v)=>{$('#'+id).value=v},csv=(name,rows)=>new File(['Account,Name,Balance\n'+rows.map(r=>r.join(',')).join('\n')+'\nTotal,,0\n'],name);
 set('pl48','4,5,6,7');set('eq48','4,3');await assert.rejects(go('X48SaveTypes'),/no overlap/);set('eq48','3');await go('X48SaveTypes');assert.deepEqual(['4000','3100','1000'].map(kind48),['pl','equity','balance']);
 const load=async(e,ccy,rows)=>{await go('X48New');panel.open=true;set('company48',String(e));set('ccy48',ccy);$('#tbfile48').files=[csv('tb'+e+'.csv',rows)];await go('X48Import');return tb48().find(r=>r.e===e)};
 await assert.rejects(load(0,'GBP',[['1000','Cash','10.00'],['3000','Capital','-9.00']]),/out by 1.00/);
 await load(0,'GBP',[['1000','Cash','500.00'],['1900','Loan to group','100.00'],['3000','Capital','-400.00'],['4000','Sales','-200.00']]);
 // EUR books: net assets 1,300 at 0.84, result 300 at 0.86, capital 1,000 recorded at £800
 const eur=[['1000','Cash','1400.00'],['2900','Loan from group','-100.00'],['3000','Capital','-1000.00'],['4000','Sales','-500.00'],['7000','Rent','200.00']];
 let r=await load(1,'eur',eur);assert.equal(r.ccy,'EUR');let t=translate48(r);assert.equal(t.needs.length,3);assert(!group48().ready);assert.deepEqual(group48().waiting,[entities[1]]);
 db.rates46={[p]:{EUR:{r:840000,source:'Test'}}};set('avg48','0.86');set('source48','');set('equity480','');await assert.rejects(go('X48Save',r.uid),/came from/);
 set('source48','Average for the year');set('equity480','-800.00');await go('X48Save',r.uid);t=translate48(r);assert(t.done);
 assert.deepEqual(t.lines.map(l=>l.g),[117600,-8400,-80000,-43000,17200]);assert.equal(t.reserve,-3400);assert.equal(sum9(t.lines.map(l=>l.g))+t.reserve,0);
 // Independent check: 1,300 × 0.84 − 800 − 300 × 0.86 = 34 of exchange gain
 assert.equal(1300*84-80000-300*86,3400);
 for(const e of entities.keys())if(e>1)await load(e,'GBP',[['1000','Cash','1.00'],['3000','Capital','-1.00']]);
 set('elimName48','Group loan');set('elim48','2900,84,\n1900,,100');await assert.rejects(go('X48SaveElim',''),/out of balance/);set('elim48','2900,84,\nTranslation,16,\n1900,,100');await go('X48SaveElim','');
 const d=group48(),of=a=>d.rows.find(x=>x.a===a);assert(d.ready);assert.equal(of('2900').group,0);assert.equal(of('1900').group,0);assert.equal(of('Translation reserve').group,-3400);assert.equal(sum9(d.rows.map(x=>x.group)),0);assert.equal(d.result,20000+25800);
 assert(body48().includes('Translation reserve'));open48(r);assert(panel.innerHTML.includes('What is left'));
 const files=[];fileOut=(n,data)=>files.push([n,data]);await go('X48Export');assert(files[0][0].startsWith('Group-trial-balance')&&files[0][1].size>1000);
 // The month seal covers it
 const s0=monthSeal(db,p),w=structuredClone(db);w.elim48[0].lines[0].v=1;assert.notEqual(monthSeal(w,p),s0);
 // Next month equity carries over while its balance is unchanged, and the reserve movement is the month's
 persist();action('next');db.rates46[q]={EUR:{r:850000,source:'Test'}};r=await load(1,'EUR',eur);r.avg=860000;t=translate48(r);assert(t.done);assert(t.lines[2].carried);assert.equal(t.moved,-1300);
 await go('X48Save',r.uid).catch(()=>{});r=await load(1,'EUR',eur.map(x=>x[0]==='3000'?['3000','Capital','-1100.00']:x[0]==='1000'?['1000','Cash','1500.00']:x));r.avg=860000;assert(translate48(r).needs.includes('the sterling recorded for 3000'));
 console.log('Group trial balance: import, translation, reserve, eliminations, carry-forward and lock passed.')
}
vm.runInContext('('+checkGroup.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
