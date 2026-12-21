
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
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);

function tests6(){
 const initial=encodeBook(book);
 action('contrast6');assert(contrast6);assert.equal(localStorage.getItem('meridian-contrast'),'more');
 action('contrast6');assert(!contrast6);
 action('nav:7');assert($('#shell').innerHTML.includes('Workflow canvas'));
 action('sc6Start');assert(panel.innerHTML.includes('Configure'));
 const r=board6.r,limit=r.flow.yes.yes;
 assert.equal(nodes6(r.flow).length,10);
 assert($('#stage6').innerHTML.includes('Amount (£) is above £5,000'));
 const geo=layout6(r);
 for(const u of geo.cards)for(const v of geo.cards)if(u!==v)assert(Math.abs(u.x-v.x)>240||Math.abs(u.y-v.y)>84);
 action('sc6Node:'+limit.id);field6('f6Val0','7000');assert.equal(limit.where[0].value,'7000');
 action('sc6Undo');assert.equal(board6.r.flow.yes.yes.where[0].value,'5000');action('sc6Redo');action('sc6Undo');
 action('sc6Insert:'+limit.id+'|no');action('sc6Put:task');assert.equal(find6().n.kind,'task');
 action('sc6Remove');assert.equal(find6().n.no.kind,'end');
 action('sc6Test');action('sc6Case:equal');assert(board6.report.includes('No actions'));
 action('sc6Case:current');assert(board6.report.includes('Outside scope'));
 action('sc6Case:over');assert(board6.report.includes('Waiting for review'));assert(board6.report.includes('Dr 1200'));
 field6('f6Answer','return');action('sc6Trace');assert(board6.report.includes('Resolve returned journal'));
 field6('f6Answer','approve');action('sc6Trace');assert(board6.report.includes('Draft approved'));
 assert.equal(encodeBook(book),initial);
 action('sc6Pause');assert(!studio().rules[0].enabled);assert(studio().rules[0].flow);
 const rid=studio().rules[0].id;studio().rules.slice(1).forEach(v=>v.enabled=false);
 action('sc6Load:'+rid);action('sc6Activate');assert(!studio().rules[0].enabled);action('sc6Confirm');assert(studio().rules[0].enabled);
 assert.equal(studio().rules[0].version,2);
 action('scDemo');const s=studio(),l=s.runs[0];assert(l.waiting);assert.equal(l.status,'In review');
 action('scDemo');assert.equal(s.runs.length,1);
 action('scTab:4');assert($('#shell').innerHTML.includes('1 awaiting'));
 action('sc6Review:'+l.id);assert(panel.innerHTML.includes('Credit 5300'));
 assert.throws(()=>decide6(db,l.id,true,'OK'));
 const t=month().tasks.find(t=>t.entity===0&&t.code===1200);
 db.actor=l.journal.reviewer;assert.throws(()=>decide6(db,l.id,true,'OK'),/Confirm the matching/);
 db.actor=t.owner;action('sc6ReviewEvidence:'+l.id);
 const k=t.pp.items.findIndex(v=>v.uid===l.journal.uid);
 assert(k>=0);assert.equal(t.pp.items[k].status,'pending');
 action('ppConfirm:'+k);assert.equal(t.pp.items[k].status,'accepted');
 db.actor=l.journal.reviewer;action('sc6Review:'+l.id);assert(panel.innerHTML.includes('Approve draft'));
 $('#decision6').value='Checked to support';action('sc6ReviewDecide:'+l.id);assert.equal(l.status,'Approved');assert.equal(l.decision.reason,'Checked to support');
 assert.throws(()=>decide6(db,l.id,false,'New decision'));
 t.pp.items[k].net++;assert(evidence6(db,l));assert.throws(()=>action('sc6ReviewExport:'+l.id));t.pp.items[k].net--;
 const event=fromLine(db,['Ancoats Estates',db.period,'P-2','New insurer','INV-42','V2','5300','6200','Insurance cover from 01/12/2026 to 31/01/2027'],'fixture');
 acceptExpense(db,event);
 const returned=s.runs[0];assert.equal(returned.journal.value,310000);
 const frozen=decodeBook(encodeBook(book)).spaces[0];
 frozen.studio.rules[0].flow.yes.yes.yes.yes.no=end6('Changed');
 assert.throws(()=>decide6(frozen,returned.id,false,''));
 decide6(frozen,returned.id,false,'Clarify costs');
 assert.equal(frozen.studio.runs[0].status,'Returned');
 assert(frozen.months[db.period].tasks.at(-1).name.includes('Resolve returned journal'));
 const unsafe=template6(db);unsafe.flow.yes=unsafe.flow.yes.yes.yes.yes;assert.throws(()=>validate6(db,unsafe));
 const converted=flowFrom6(s.rules[1]);validate6(db,converted);assert.equal(converted.id,s.rules[1].id);
 action('scNLExample:0');action('scNLBuild');$('#rev5').value='1';action('scNLCanvas');assert.equal(board6.r.flow.yes.where.length,3);
 action('sc6Exit');action('sc6Blank');assert.throws(()=>action('sc6Pause'));
 action('sc6Add:if');action('sc6Add:task');action('sc6Edge:no');field6('f6Title','Low amount · {invoice}');action('sc6Pause');
 assert.equal(studio().rules[0].flow.yes.no.action.title,'Low amount · {invoice}');
 console.log('Canvas routes, simulation, undo, save, activation, manual confirmation, balanced draft, reviewer, frozen returns and evidence mismatch passed.')
}
vm.runInContext('('+tests6.toString()+')()',ctx);
function luminance(h){
 return h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((l,c,i)=>l+c*[.2126,.7152,.0722][i],0)
}
const pairs=['142138 ffffff','41516b f6f8fc','41516b eeeaff','394a64 eaedf4','402ba6 e9e5ff','e6edff 151c34','ffffff 413b77','ffffff 374266','ffffff 4734b5','ffffff 38278c','495770 eef1f6','536079 ffffff','154887 e9f1ff','463098 eeeaff','09563d ddf5eb','733b02 fff0d7','98223a ffe8e8','693704 fff1d2','425270 ffffff','3f4e69 ffffff','054d38 d9f6e9','84263c ffe8ed','312383 ffffff','09563d ffffff','38268b eae6ff','125040 d9f2ea','76380b ffe7d2','194580 dfeaff','772854 f5e0ee','811029 ffe9ed','0b182c f0f3f8','ffffff 060d1c','ffffff 251184','24157e ffffff','233553 ffffff','7b0d24 ffe9ed'];
const ratios=pairs.map(pair=>{
 const colors=pair.split(' ');
 for(const c of colors)if(c!=='ffffff')assert(html.includes('#'+c),c);
 const [a,b]=colors.map(luminance).sort((x,y)=>x-y);
 return (b+.05)/(a+.05)
});
assert(Math.min(...ratios)>=4.5);
console.log('Contrast checked for '+pairs.length+' palette pairs, minimum '+Math.min(...ratios).toFixed(2)+' to 1.');


async function worker6(){
 const {cycle,database,saveReport}=require('./worker.cjs');
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'meridian6-'));
 const setup=vm.runInContext(`(()=>{const copy=structuredClone(db);copy.studio.rules=[{...template6(copy),enabled:true}];return exportSetup4(copy)})()`,ctx);
 assert.equal(setup.format,'meridian-studio-v8');
 fs.writeFileSync(path.join(dir,'setup.json'),JSON.stringify(setup));
 let local=database(dir);
 try{
  await cycle(local,dir,{},{});fs.copyFileSync(path.join(__dirname,'sample-expenses.csv'),path.join(dir,'incoming','sample.csv'));
  assert.equal((await cycle(local,dir,{},{})).added,3);
  local.close();local=database(dir);
  assert.equal((await cycle(local,dir,{},{})).skipped,3);
  const w=core.decodeBook(local.read().data).spaces[0];
  assert.equal(w.studio.runs.filter(l=>l.status==='Stopped').length,2);
  const pending=w.studio.runs.filter(l=>l.waiting);assert.equal(pending.length,1);assert.equal(pending[0].journal.value,1400000);
  saveReport(local,dir,{status:'test'});assert(fs.readFileSync(path.join(dir,'report.html'),'utf8').includes('1 awaiting journal review'));
  console.log('SQLite setup, CSV intake, branches, duplicate protection and review persistence passed.')
 }finally{local.close();fs.rmSync(dir,{recursive:true,force:true})}
}
worker6().catch(e=>{console.error(e);process.exitCode=1})

