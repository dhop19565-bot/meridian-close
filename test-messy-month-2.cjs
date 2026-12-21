'use strict';
// A second messy month end, in two fictional worlds, checked against its answer key, then the bank rec agent working on it through the worker.
// Run: node test-messy-month-2.cjs build/Meridian_Close_V35.html [seed]
// The least each check must find is set for the default seed. Other seeds miss a few more: docs/messy-month.md has the rates.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {core,database,createHandler,hashPassword}=require('./worker.cjs'),{engine,runBank}=require('./agents.cjs'),{write,PERIODS}=require('./tools/make-messy-month-2.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8'),seed=+process.argv[3]||5;
const store={},nodes={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},insertAdjacentHTML(){},classList:{remove(){},contains(){return false}},innerHTML:''};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,File,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(){}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
ctx.PERIODS=PERIODS;
async function checkMonth(world,read,KEY){
 const CODES=KEY.codes,p=KEY.period,w=createSpace('Second group '+world,p,CODES.map(c=>KEY.companies[c][0]).join('\n'),'Ada Finch\nBen Marsh\nCara Holt',true);book.spaces.push(w);bindSpace(book.spaces.length-1);entity=-1;db.actor=0;
 db.d365opts={dimensions:['BusinessUnit','Department','CostCenter','Intercompany'],icDimension:'Intercompany',icAccounts:{}};db.ic18=['131000','211000'];
 for(const m of PERIODS)for(const [e,c] of CODES.entries()){
  const x=await d365Input10(read('GL-'+c+'-'+m+'.csv'));assert.equal(x.d365.ok,true,c+m);const grid=grid10(x.input,maxGL10),groups=stage10(db,grid,suggest10(grid.header),-1,new Map([[c.toLowerCase(),e]]));
  apply10(db,{groups,w:db,actor:0,period:p,rev:db.gl10?.rev||0,name:c});db.gl10.d365codes={...db.gl10.d365codes,[c.toLowerCase()]:e}
 }
 const E=c=>CODES.indexOf(c),of=t=>KEY.answers.filter(a=>a.type===t),found=(t,least,test)=>{const a=of(t),miss=a.filter(x=>!test(x));assert(a.length-miss.length>=least,world+' '+t+' found '+(a.length-miss.length)+' of '+a.length+', missed '+JSON.stringify(miss[0]));return a.length-miss.length};
 // Ledger checks
 const d=summarize11(Object.values(db.gl10.data),p,2500000),has=(e,v,k)=>d.rows.some(r=>r.e===e&&r.j===v&&d.flags.get(r).includes(k)),marked=k=>d.flagged.filter(r=>d.flags.get(r).includes(k));
 found('entered-last-month',4,a=>has(E(a.company),a.vouchers[1],'again'));found('duplicate-digits-swapped',4,a=>a.vouchers.every(v=>has(E(a.company),v,'near')));found('two-companies',2,a=>has(E(a.company),a.vouchers[0],'cross')&&has(E(a.other),a.vouchers[1],'cross'));
 found('wrong-account',4,a=>marked('moved').some(r=>r.e===E(a.company)&&r.a===a.account&&r.v===a.average));found('asset-in-repairs',5,a=>marked('asset').some(r=>r.e===E(a.company)&&r.ref===a.doc));
 const real=new Set(['entered-last-month','duplicate-digits-swapped','two-companies'].flatMap(t=>of(t).flatMap(a=>a.vouchers)));
 for(const k of ['dup','twin','again','near','cross'])for(const r of marked(k))assert(real.has(r.j),world+' false '+k+' '+r.text);
 assert.equal(marked('moved').length,of('wrong-account').length);for(const r of marked('asset'))assert(of('asset-in-repairs').some(a=>a.doc===r.ref),'false asset '+r.text);
 // Suggested journals. A stopped contract with nothing in the text to say so looks the same as a late bill, so it is suggested too.
 const list=CODES.flatMap((_,e)=>candidates16(db,e,p)),acc=list.filter(r=>r.kind==='Accrual'),near=a=>r=>r.e===E(a.company)&&r.expense===a.account&&String(r.led).endsWith(a.dim)&&Math.abs(r.value-a.average)<=a.average*.15;
 const planted=[['missing-accrual',4],['missing-accrual-varying',4],['missing-accrual-reworded',4],['missing-week',3]];for(const [t,n] of planted)found(t,n,a=>acc.some(near(a)));
 for(const a of of('ended-contract').filter(a=>a.said))assert(!acc.some(near(a)),'the last bill said it was final');
 const wanted=KEY.answers.filter(a=>/^(missing|ended)/.test(a.type));assert(acc.filter(r=>!wanted.some(a=>near(a)(r))).length<=1,'few other suggestions');
 found('prepayment',8,a=>list.some(r=>r.kind==='Prepayment'&&r.e===E(a.company)&&r.invoice===a.doc&&(a.defer==null?r.value==null:Math.abs(r.value-a.defer)<=a.net*.02)));
 const late=CODES.flatMap((_,e)=>unreversed16(db,e,p));assert.equal(late.map(r=>r.voucher).sort().join(),of('unreversed-accrual').map(a=>a.voucher).sort().join());assert(adjust16().includes('not reversed · '+late.length));
 // Intercompany
 const ic=pairs18(),of18=doc=>ic.filter(g=>g.lines.some(l=>l.ref===doc));for(const t of ['late','reversed','counterparty'])found('intercompany-'+t,4,a=>of18(a.doc).some(g=>!g.matched));found('innocent-intercompany',8,a=>of18(a.doc).every(g=>g.matched));
 // Bank matching: payment runs and slips are matched to exactly the lines they were made from, and nothing is matched wrongly
 for(const [e,c] of CODES.entries()){
  const s=parse31(read('bank-'+c+'.csv'),e,'110100');s.groups.push(...tips31(s));const r=recon31(s);for(const g of s.groups)assert.equal(g.g.map(i=>r.gl[i].j).sort().join(),g.b.flatMap(i=>KEY.truth[c][s.bank[i].id]).sort().join(),c+' '+g.how);
  const gap=of('run-does-not-agree').find(a=>a.company===c).bank;for(const [i,l] of s.bank.entries())assert.equal(r.bUsed.has(i),KEY.truth[c][l.id].length>0&&l.id!==gap,c+' '+l.id+' '+l.text)
 }
 return {space:w,acc:acc.length}
}
// The agent signs in to the worker, prepares all four bank reconciliations and submits them to a person
async function agentRun(w,KEY,read){
 const x=engine(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-second-')),pw='a-long-test-password',P=KEY.period,server=http.createServer();let store;
 try{
  core.studioFor(w);const me=x.addAgent(w,'Bank rec agent'),m=w.months[P],base0=structuredClone(m.tasks[0]);w.bank31=[];
  m.tasks=KEY.codes.map((c,e)=>{
   const bank=core.parseCsv(read('bank-'+c+'.csv')).slice(1).map(([id,d,v,text])=>({id,d,v:Math.round(v*100),text}));w.bank31.push({id:'st-'+c,bank,e,p:P,a:'110100',groups:[],revision:w.gl10.data[e+'/'+P].id,closing:KEY.closing[c].bank});
   return {...structuredClone(base0),id:900+e,code:110100,name:'Bank '+c,entity:e,owner:me,reviewer:1,deps:[],gl:KEY.closing[c].ledger,source:null,proof:'',phase:0,hold:false,auto:false,items26:KEY.forward[c].map(r=>({...r,by:0}))}
  });
  store=database(dir);assert(store.save(core.encodeBook({active:0,spaces:[w]}),store.read().version));store.close();store=database(dir);
  const access=path.join(dir,'access.json');fs.writeFileSync(access,JSON.stringify([{login:'bank',role:'agent',person:'Bank rec agent',workspace:w.studio.id,passwordHash:hashPassword(pw)}]));
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const host='127.0.0.1:'+server.address().port;server.on('request',createHandler(store,'<script id="local4" type="application/json">null</script>',host,{},{MERIDIAN_ACCESS_FILE:access}));
  const did=await runBank({base:'http://'+host,login:'bank',password:pw,core});assert.equal(did.length,4,'one for each company');
  const after=core.decodeBook(store.read().data).spaces[0];
  for(const [e,c] of KEY.codes.entries()){
   const t=after.months[P].tasks[e],notes=(t.points38||[]).map(q=>q.text),mine=k=>KEY.answers.filter(a=>a.type===k&&a.company===c);
   assert.equal(did[e].status,'submitted',c+' '+did[e].stopped);assert.equal(t.phase,2);assert.equal(x.unexplained(t),0);
   assert(KEY.forward[c].every(r=>t.items26.find(i=>i.reason===r.reason).closed),'November items cleared');
   for(const a of [...mine('bank-not-in-ledger'),...mine('run-does-not-agree')])assert(notes.some(n=>n.includes(a.bank)),a.id);assert(notes.some(n=>n.includes('It was reversed on')));
   assert(notes.length<=6,c+' asks '+notes.length+' questions');assert(!notes.some(n=>KEY.forward[c].some(r=>n.includes('· '+KEY.codes[e]+'-0001 ·')&&n.includes('CHQ')&&r.reason.startsWith('Cheque'))),'no question about a cheque brought forward')
  }
  return did.reduce((n,r)=>n+r.matched,0)
 }finally{server.close();store?.close();fs.rmSync(dir,{recursive:true,force:true})}
}
(async()=>{
 const run=vm.runInContext('('+checkMonth.toString()+')',ctx);
 for(const world of ['practice','unseen']){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-messy2-'));
  try{
   write(dir,world,seed);const read=f=>fs.readFileSync(path.join(dir,f),'utf8'),KEY=JSON.parse(read('answers.json')),r=await run(world,read,KEY),n=await agentRun(JSON.parse(JSON.stringify(r.space)),KEY,read);
   console.log('Second messy month, '+world+': '+KEY.lines.toLocaleString('en-GB')+' lines, ledger checks, '+r.acc+' accruals suggested, prepayments, intercompany and bank passed. The agent matched '+n+' groups and submitted 4 reconciliations.')
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
