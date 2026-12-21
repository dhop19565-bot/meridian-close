// Approved schedules feed their reconciliations. Run: node test-schedule-rec.cjs build/Meridian_Close_V35.html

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
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
async function checkFeed(){
 const p=db.period,m=month(),t=m.tasks.find(t=>t.code===1200&&t.entity===0),liab=m.tasks.find(t=>t.code===2100&&t.entity===0),other=m.tasks.find(t=>t.code===1200&&t.entity===1);
 const clean=t=>Object.assign(t,{source:null,proof:'',phase:0,hold:false,auto:false,deps:[],items26:[],pp:null});
 [t,liab,other].forEach(clean);
 const rec=(kind,e,ref,fields,status='approved')=>{const r=schemas27[kind].sample(p);return {...r,kind,e,ref,uid:ref,owner:0,reviewer:1,status,history:[],fields:{...r.fields,...fields}}};
 // Two assets with hand-calculated balances: 12,000 over 12 months and 6,000 with no depreciation, both 3 months in service
 const start=p27(p,-2)+'-01',asset={start,fees:0,works:0,residual:0,sold:'',sale:0,selling:0};
 db.schedules27=[rec('asset',0,'A1',{...asset,price:1200000,life:12}),rec('asset',0,'A2',{...asset,price:600000,life:0}),
  rec('asset',0,'A3',{...asset,price:999900},'submitted'),rec('asset',0,'A4',{...asset,start:nextPeriod(p)+'-01',price:777700}),
  rec('asset',1,'A5',{...asset,price:333300}),
  rec('bill',0,'B1',{}),rec('lease',0,'L1',{start:p+'-01',term:2,payment:100000,bps:0}),rec('contract',0,'C1',{start:p+'-01',end:lastDate(p27(p,1)),contract:0,billing:'advance',usage:'',rate:0})];
 const at=(k,q=p)=>position35(k,0,q).total;
 assert.equal(at('assetNet'),1500000);assert.equal(at('assetCost'),1800000);assert.equal(at('assetDep'),-300000);
 assert.equal(position35('assetNet',0,p).waiting,1);assert.equal(position35('assetNet',0,p).lines.length,2);
 assert.equal(at('leaseAsset'),100000);assert.equal(at('leaseLiability'),-100000);assert.equal(at('leaseLiability',p27(p,5)),0,'ended leases stay at zero');
 assert.equal(at('bills'),-500000);assert.equal(at('bills',p27(p,3)),-500000,'unpaid bills carry past their last event');assert.equal(at('deferred'),0);
 // Fully depreciated assets keep cost and depreciation, disposed assets lose both
 assert.equal(at('assetDep',p27(p,30)),-1200000);
 Object.assign(db.schedules27[1].fields,{sold:p+'-10',sale:600000});assert.equal(at('assetCost'),1200000);assert.equal(at('assetNet'),900000);assert.equal(at('assetCost',p27(p,2)),1200000+777700);
 Object.assign(db.schedules27[1].fields,{sold:'',sale:0});
 // Only the preparer links it, through the task screen
 t.gl=1500000;db.actor=t.reviewer;assert.throws(()=>feedSchedule35(t,'assetNet'),/Switch to/);assert.equal(t.feed35,undefined);
 db.actor=t.owner;task(t.id);assert(panel.innerHTML.includes('Take support from a schedule'));
 $('#measure35').value='assetNet';action('feed35Use:'+t.id);
 assert.equal(t.source,1500000);assert.equal(gap(t),0);assert.equal(stale35(t),'');assert(panel.innerHTML.includes('1 record is not approved'));
 assert(/id="source"[^>]*disabled/.test(panel.innerHTML),'linked support is not typed over');
 assert.throws(()=>configure(m,0,{...t,code:1234},t.id),/original company/);
 // One balance supports one account per company, and an empty register supports nothing
 liab.owner=t.owner;assert.throws(()=>feedSchedule35(liab,'assetNet'),/already supports/);
 other.owner=t.owner;feedSchedule35(other,'assetNet');assert.equal(other.source,position35('assetNet',1,p).total);
 assert.throws(()=>feedSchedule35(liab,'constructor'),/Choose/);
 const L=db.schedules27.find(r=>r.uid==='L1');L.status='returned';assert.throws(()=>feedSchedule35(liab,'leaseLiability'),/No approved/);L.status='approved';
 feedSchedule35(liab,'bills');assert.equal(liab.source,-500000);
 // A record approved later, or support changed another way, blocks submit until updated
 const fill=()=>{selected=t.id;$('#gl').value=amount(t.gl);$('#source').value=amount(t.source);$('#proof').value=t.proof};
 db.schedules27[2].status='approved';assert(stale35(t));fill();assert.throws(()=>action('submit'),/Update it from the schedules/);
 db.schedules27[2].status='submitted';assert.equal(stale35(t),'');t.source++;assert(stale35(t));t.source--;
 fill();action('submit');assert.equal(t.phase,2);assert.throws(()=>feedSchedule35(t,'assetNet'),/Reopen/);
 // and blocks approval when it happens during review
 db.actor=t.reviewer;selected=t.id;db.schedules27[2].status='approved';assert.throws(()=>action('approve'),/Return it to the preparer/);
 db.schedules27[2].status='submitted';action('approve');assert.equal(t.phase,3);
 // Next month keeps the link, needs an update, and picks up that month's balance
 const q=nextPeriod(p),next=roll(m,q),n=next.tasks.find(x=>x.id===t.id);
 assert.equal(JSON.stringify(n.feed35),'{"measure":"assetNet"}');assert(t.feed35.stamp,'last month keeps its stamp');
 db.months[q]=next;db.period=q;assert(/not been brought in/.test(stale35(n)));db.actor=n.owner;
 action('feed35Update:'+n.id);assert.equal(n.source,1400000+777700);assert.equal(stale35(n),'');
 action('feed35Unlink:'+n.id);assert.equal(n.feed35,undefined);assert.equal(stale35(n),'');assert.equal(n.source,2177700);
 console.log('Schedules to recs: asset, lease, bill and contract balances, signs, stale blocks, one use per company and roll-forward passed.')
}
vm.runInContext('('+checkFeed.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
