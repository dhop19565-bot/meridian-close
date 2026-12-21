// Matching sets that support a reconciliation.. Run: node test-matching-rec.cjs build/Meridian_Close_V35.html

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
async function checkFeed(){
 const p=db.period,q=nextPeriod(p),D=p+'-10',e=0,go=(a,x)=>handle15('desk'+a,x),gl=(ref,v,d)=>({e,p:d.slice(0,7),d,a:'2000',j:'V'+ref,ref,text:'Supplier bill',v});
 const m=month(),t=m.tasks.find(t=>t.code&&!t.pp&&t.entity===e);Object.assign(t,{code:2000,deps:[],auto:false,items26:undefined,link9:undefined,map9:undefined,files:[],phase:0,gl:-16100,source:null,proof:''});db.actor=t.owner;
 db.gl10={data:{[e+'/'+p]:{id:'x1',e,p,rows:[gl('B1',-10000,D),gl('B2',-5000,D),gl('B3',-700,D),gl('B4',-400,D)]}},notes:{}};
 const file=(rows)=>({name:'Supplier ledger',kind:'file',flip:true,file:'ap.csv',rows}),s={id:'s1',e,p,name:'Payables',by:t.owner,groups:[],rule:{days:3,tolerance:0},sides:[{name:'General ledger',kind:'gl',account:'2000',flip:false},file([[D,'B1','',10000],[D,'B2','',4900],[D,'B9','Late',1200]])]};db.match41=[s];
 assert.equal(task41(s),t);await go('X41Auto','s1');link41(db,s,[[1],[1]].map((_,k)=>recon41(db,s).open[k].filter(l=>l.ref==='B2').map(l=>l.key)),db.actor,'Price dispute');
 // Ledger -161.00. The supplier ledger has B1, B2 at 49.00 and B9, so it closes at -161.00: the items must net to nothing
 $('#closing41').value='';await assert.rejects(go('X41Feed','s1'),/Enter the closing balance/);
 const other=t.owner===1?2:1;db.actor=other;$('#closing41').value='-161.00';await assert.rejects(go('X41Feed','s1'),/Switch to/);db.actor=t.owner;
 await go('X41Feed','s1');assert.equal(t.source,-16100);assert.deepEqual(openItems(t).map(i=>i.v).sort((a,b)=>a-b),[-700,-400,-100,1200]);assert.equal(unexplained(t),0);assert.equal(stale41(t),'');assert(panel.innerHTML.includes('Price dispute')&&panel.innerHTML.includes('In Supplier ledger, not in the ledger'));
 // An item typed by hand survives, and feeding twice changes nothing
 t.items26.push({date:D,v:5,reason:'By hand',by:t.owner});await go('X41Feed','s1');assert.equal(openItems(t).length,5);t.items26.pop();
 // A changed match makes the reconciliation out of date, and blocks submission
 const g=s.groups.pop();assert(/changed after/.test(stale41(t)));task(t.id);assert(panel.innerHTML.includes('Update it again from Matching'));
 $('#gl').value=amount(t.gl);$('#source').value=amount(t.source);$('#proof').value=t.proof;await assert.rejects(async()=>action('submit'),/Update it from Matching first/);assert(t.phase<2,'blocked');s.groups.push(g);assert.equal(stale41(t),'');
 // Another feed cannot take over, and the account cannot change underneath
 assert.throws(()=>feedSchedule35(t,Object.keys(measures35)[0]),/another source/);
 // Next month: matched lines clear, accepted differences stay until someone clears them
 t.phase=3;persist();action('next');const n=month().tasks.find(x=>x.id===t.id);assert.equal(n.fed41,undefined);assert.equal(openItems(n).length,4);
 await go('X41Repeat');const s2=sets41()[0];s2.sides[1].rows=[[q+'-04','B3','',700],[q+'-05','B4','',400]];s2.sides[1].file='jan.csv';db.gl10.data[e+'/'+q]={id:'y1',e,p:q,rows:[gl('B9',-1200,q+'-03')]};n.gl=-17300;db.actor=n.owner;
 assert.equal(closing41(s2),-16100-1100);await go('X41Auto',s2.id);assert.equal(recon41(db,s2).open.flat().length,0);
 $('#closing41').value=amount(closing41(s2));await go('X41Feed',s2.id);assert.equal(n.source,-17200);assert.deepEqual(openItems(n).map(i=>[i.v,i.reason.startsWith('Difference accepted')]),[[-100,true]]);assert.equal(unexplained(n),0);assert.equal(n.items26.filter(i=>i.closed41===q).length,3);
 // Undoing a match reopens the item with its original date
 s2.groups=s2.groups.filter(g=>!JSON.stringify(g.keys).includes('B3'));await go('X41Feed',s2.id);assert.deepEqual(openItems(n).filter(i=>i.v===-700).map(i=>i.date),[D]);assert.equal(openItems(n).length,3);
 // A deleted set is reported, and the link can be removed
 db.match41=db.match41.filter(x=>x!==s2);assert(/was deleted/.test(stale41(n)));await go('X41Unlink',n.id);assert.equal(n.fed41,undefined);assert.equal(stale41(n),'');
 // Two GL accounts have no outside support
 assert.equal(ledgerSide41({sides:[{kind:'gl'},{kind:'gl'}]}),-1);
 console.log('Matching to reconciliation: support, open items, staleness, carry-forward and unlinking passed.')
}
vm.runInContext('('+checkFeed.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
