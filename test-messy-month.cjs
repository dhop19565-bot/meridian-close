// A full month end with large, messy, fictional ledgers. Every planted problem must be found by the check meant to find it.
// Run: node test-messy-month.cjs build/Meridian_Close_V35.html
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
const os=require('node:os'),{write,CODES,COMPANIES,PERIODS}=require('./tools/make-messy-month.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-messy-'));write(dir,800,7);
const read=f=>fs.readFileSync(path.join(dir,f),'utf8');
Object.assign(ctx,{read,CODES,NAMES:Object.values(COMPANIES),PERIODS,KEY:JSON.parse(read('answers.json'))});
async function checkMonth(){
 const w=createSpace('Messy group','2026-12',NAMES.join('\n'),'Ada Finch\nBen Marsh\nCara Holt',true);book.spaces.push(w);bindSpace(book.spaces.length-1);entity=-1;db.actor=0;
 db.d365opts={dimensions:['BusinessUnit','Department','CostCenter','Intercompany'],icDimension:'Intercompany',icAccounts:{}};db.ic18=['131000','211000'];
 const p=KEY.period,of=type=>KEY.answers.filter(a=>a.type===type),E=c=>CODES.indexOf(c),all=(type,test)=>{const a=of(type);assert(a.length,type);const missed=a.filter(x=>!test(x));assert.equal(missed.length,0,type+' missed '+JSON.stringify(missed[0]))};
 // Damaged files are refused whole
 for(const [f,re] of [['bad-cut-off.csv',/does not balance/],['bad-overlap.csv',/already appeared/],['bad-amounts.csv',/not a valid number/]]){const r=await d365Input10(read(f));assert.equal(r.d365.ok,false,f);assert.match(r.d365.errors[0].message,re)}
 // Four months for six companies, in three export styles
 for(const m of PERIODS)for(const [e,c] of CODES.entries()){
  const x=await d365Input10(read('GL-'+c+'-'+m+'.csv'));assert.equal(x.d365.ok,true,c+' '+m+' '+x.d365.errors[0]?.message);
  const grid=grid10(x.input,maxGL10),map=suggest10(grid.header),groups=stage10(db,grid,map,-1,new Map([[c.toLowerCase(),e]]));assert.equal(groups.length,1);assert.equal(groups[0].net,0);
  apply10(db,{groups,w:db,actor:db.actor,period:db.period,rev:db.gl10?.rev||0,name:c});db.gl10.d365codes={...db.gl10.d365codes,[c.toLowerCase()]:e}
 }
 assert.equal(Object.values(db.gl10.data).reduce((n,g)=>n+g.rows.length,0),KEY.lines);
 const tb=await erpAdapter('d365-file').readTB(read('trial-balance.csv'),{});assert.equal(tb.ok,true);assert.equal(tbReport36(db,tb).diffs.length,0,'trial balance ties');
 // Ledger checks
 const d=summarize11(Object.values(db.gl10.data),p,2500000),flagged=(...k)=>d.flagged.filter(r=>k.some(x=>d.flags.get(r).includes(x))),has=(rows,c,v)=>rows.some(r=>r.e===E(c)&&r.j===v);
 const dup=flagged('dup','twin'),asset=flagged('asset');
 all('duplicate-invoice',a=>a.vouchers.every(v=>has(a.how==='different number'?flagged('twin'):dup,a.company,v)));
 // Two real deliveries at one price look the same as one bill keyed twice, so they are raised, as the weaker check. Nothing else is.
 const known=new Set([...of('duplicate-invoice'),...of('innocent')].flatMap(a=>(a.vouchers||[]).map(v=>E(a.company)+v)));assert(dup.every(r=>known.has(r.e+r.j)));
 const capital=of('capital-in-repairs'),seen=capital.filter(a=>asset.some(r=>r.e===E(a.company)&&r.ref===a.doc));
 assert.equal(seen.length,5,'only the one with no clue in its wording is missed');assert.equal(asset.length,5,'hire, hosting and servicing are left alone');
 assert(of('unusual-movement').every(a=>material13(d).some(x=>x.e===E(a.company)&&x.a===a.account)));
 // Suggested journals
 const list=CODES.flatMap((_,e)=>candidates16(db,e,p)),acc=list.filter(r=>r.kind==='Accrual'),near=(r,a)=>r.e===E(a.company)&&r.expense===a.account;
 all('missing-accrual',a=>acc.some(r=>near(r,a)&&same11(r.vendor).startsWith(same11(a.supplier))));
 for(const a of of('missing-accrual-reworded'))assert.equal(acc.some(r=>near(r,a)&&r.value===a.average&&r.reason==='Same amount for three months'),a.sameAmount,'only a fixed amount can be recognised without a name');
 all('prepayment',a=>list.some(r=>r.kind==='Prepayment'&&r.e===E(a.company)&&r.invoice===a.doc&&Math.abs(r.value-a.defer)<=1));
 // Intercompany
 const ic=pairs18(),open=ic.filter(g=>!g.matched);for(const a of KEY.answers.filter(a=>a.type.startsWith('intercompany-')))assert(open.some(g=>g.lines.some(l=>l.text.includes(a.doc))),a.id);assert.equal(open.length,7);assert.equal(ic.length-open.length,30);
 // Bank: no line is matched to somebody else's, and everything planted stays open
 const plain=s=>s.toLowerCase().replace(/\b(ltd|limited)\b/g,'').replace(/[^a-z]/g,'').slice(0,11);
 for(const [e,c] of CODES.entries()){
  const s=parse31(read('bank-'+c+'.csv'),e,'110100'),tips=tips31(s);assert.equal(s.groups.length,0,'trying the rules changes nothing');s.groups.push(...tips);const r=recon31(s),left=new Set(r.g.map(i=>r.gl[i].j)),mine=t=>of(t).filter(a=>a.company===c);
  assert(s.groups.length/s.bank.length>.9,c+' matched '+s.groups.length+' of '+s.bank.length);
  for(const g of s.groups)assert.equal(plain(s.bank[g.b[0]].text),plain(r.gl[g.g[0]].text),c+' '+g.how);
  for(const a of mine('bank-amount-slip'))assert(left.has(a.voucher));for(const a of mine('timing-differences'))assert(a.vouchers.every(v=>left.has(v)));for(const a of mine('bank-not-in-ledger'))assert(r.b.some(i=>s.bank[i].v===a.bank));
  assert.equal(findings51(s).filter(f=>f.kind==='amount').length>=mine('bank-amount-slip').length,true)
 }
 // Supplier ledger to payables
 const rows=rows41(delimited10(read('supplier-ledger-ALDR.csv')),{date:1,ref:0,text:2,amount:3,debit:-1,credit:-1}),s={id:'s',e:0,p,name:'AP',groups:[],rule:{days:3,tolerance:0},sides:[{name:'GL',kind:'gl',account:'210100',flip:false},{name:'Sub',kind:'file',file:'s.csv',rows,flip:true}]};
 s.groups=suggest41(recon41(db,s).open,s.rule).map((g,i)=>({...g,id:'g'+i}));const refs=recon41(db,s).open.map(a=>a.map(l=>l.ref).sort()),docs=(...t)=>t.flatMap(x=>of(x).map(a=>a.doc)).sort();
 assert.deepEqual([...refs[0]],docs('not-in-supplier-ledger','supplier-price-difference'));assert.deepEqual([...refs[1]],docs('not-in-ledger','supplier-price-difference'));
 console.log('Messy month: '+KEY.lines.toLocaleString('en-GB')+' lines, damaged files, duplicates, assets, accruals, prepayments, intercompany, bank and supplier ledger passed.')
}
vm.runInContext('('+checkMonth.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(dir,{recursive:true,force:true}));
