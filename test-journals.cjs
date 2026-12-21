// Journals people write. Run: node test-journals.cjs build/Meridian_Close_V35.html

const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},insertAdjacentHTML(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
async function checkJournals(){
 const p=db.period,q=nextPeriod(p);db.gl10={data:{},rev:1};
 // Lines: Excel paste, CSV with quoted thousands, heading optional; anything unclear is refused with its line number
 const good=[{a:'7100',v:123450,text:'Rent, December'},{a:'2100',v:-123450,text:''}];
 assert.equal(JSON.stringify(parse36('Account\tDebit\tCredit\tDescription\n7100\t1,234.50\t\tRent, December\n2100\t\t1234.50')),JSON.stringify(good));
 assert.equal(JSON.stringify(parse36('7100,"1,234.50",,"Rent, December"\n2100,,1234.50')),JSON.stringify(good));
 assert.equal(JSON.stringify(parse36(text36(good))),JSON.stringify(good));
 for(const [text,why] of [['',/at least two/],['7100,10,',/2 to 200/],['7100,10,\n2100,,9.99',/out of balance by £0.01. Debits/],['7100,10,10\n2100,,10',/Line 1.*not both/],['7100,-10,\n2100,,-10',/Line 1/],['7100,ten,\n2100,,10',/Line 1/],['a b,10,\n2100,,10',/Line 1: check the account/],['7100,,\n2100,,',/Line 1/]])assert.throws(()=>parse36(text),why,text);
 // Write, check, submit
 db.actor=0;await handle15('deskGo','X36');assert($('#shell').innerHTML.includes('New journal'));
 const fill=(o={})=>{const v={company36:'0',date36:p+'-31',name36:'December rent',lines36:text36(good),basis36:'Fictional lease LS-1',reviewer36:'1',...o};for(const k in v)$('#'+k).value=v[k];$('#reverse36').checked=o.reverse??true;$('#repeat36').checked=o.repeat??true};
 await handle15('deskX36New');
 fill({reviewer36:'0'});await assert.rejects(handle15('deskX36Preview'),/separate reviewer/);
 fill({date36:q+'-01'});await assert.rejects(handle15('deskX36Preview'),/posting date/);
 fill({basis36:''});await assert.rejects(handle15('deskX36Preview'),/reason/);
 fill();await handle15('deskX36Preview');assert(panel.innerHTML.includes('Not submitted yet'));assert(!db.journals36?.length);
 await handle15('deskX36Submit');const r=db.journals36[0];assert.equal(r.status,'submitted');assert.equal(open36(),1);
 // Review: not by the preparer, a return needs a reason, a returned journal is edited and sent again
 await assert.rejects(handle15('deskX36Approve',r.uid),/independent reviewer/);
 await handle15('deskX36Switch',r.uid);assert.equal(db.actor,1);$('#reply36').value='';await assert.rejects(handle15('deskX36Return',r.uid),/Explain/);
 $('#reply36').value='Wrong amount';await handle15('deskX36Return',r.uid);await assert.rejects(handle15('deskX36Edit',r.uid),/Only the preparer/);
 db.actor=0;await handle15('deskX36Edit',r.uid);assert(panel.innerHTML.includes('1234.50'));
 fill({lines36:'7100,1000,\n2100,,1000'});await handle15('deskX36Preview');await handle15('deskX36Submit');assert.equal(db.journals36.length,1);assert.equal(total36(r),100000);
 db.actor=1;$('#reply36').value='';await handle15('deskX36Approve',r.uid);assert.equal(r.status,'approved');assert.equal(state36(r),'Approved');
 // Duplicate and unknown accounts are pointed out
 db.gl10.data['0/'+p]={id:'a',e:0,p,rows:[{a:'2100',d:p+'-05',j:'V1',v:1}],net:0};
 const twin={...structuredClone(r),uid:'twin'};const w=warnings36(twin).join();assert(/7100/.test(w)&&!/2100/.test(w)&&/duplicate/.test(w));
 // Reopen before export only; export once, with the reversal, balanced
 const files=[],old=exportGrid;exportGrid=(name,rows)=>files.push({name,rows});
 db.actor=0;await handle15('deskX36Export');const rows=files[0].rows.slice(1);assert.equal(rows.length,4);
 assert.equal(rows.map(l=>l[0]).join(),[r.date,r.date,q+'-01',q+'-01'].join());assert.equal(rows[2][8],'1000.00');assert(rows.every(l=>l[2]===r.uid));
 for(const d of [r.date,q+'-01'])assert.equal(rows.filter(l=>l[0]===d).reduce((n,l)=>n+pennies(l[7])-pennies(l[8]),0),0);
 assert.equal(r.export25.by,0);await assert.rejects(handle15('deskX36Export'),/No approved/);
 $('#reply36').value='x';await assert.rejects(handle15('deskX36Reopen',r.uid),/not been exported/);
 await handle15('deskX36Copy',r.uid);assert.equal(files.length,2);exportGrid=old;
 // Confirmed in the GL by ID, in the column or the description; a different amount or two vouchers is not a match
 assert.equal(state36(r),'Exported');const gl=db.gl10.data['0/'+p].rows,post=(j,x={})=>[{a:'7100',v:100000},{a:'2100',v:-100000}].map(l=>({...l,d:r.date,j,adjustment:r.uid,...x}));
 gl.push(...post('V9'));assert.equal(state36(r),'Posted');assert.equal(open36(),0);
 gl.push(...post('V10'));assert.equal(state36(r),'Possible duplicate');gl.splice(3);
 gl[2].v=-99999;assert.equal(state36(r),'Mismatch');assert.equal(open36(),1);gl[2].v=-100000;gl[2].j='V8';assert.equal(state36(r),'Mismatch');
 gl.splice(1);gl.push(...post('V9',{adjustment:undefined,text:'JNL '+r.uid}));assert.equal(state36(r),'Posted');
 // Next month: the reversal is tracked and the recurring draft appears once, for its preparer to check
 db.months[q]=roll(month(),q);db.period=q;assert.equal(reversals36().length,1);assert.equal(match36(r,true).status,'No extract');
 db.gl10.data['0/'+q]={id:'b',e:0,p:q,net:0,rows:post('R1').map(l=>({...l,v:-l.v,d:q+'-01'}))};assert.equal(match36(r,true).status,'Posted');
 await handle15('deskX36Repeat');const copy=db.journals36[1];assert.equal(copy.status,'draft');assert.equal(copy.date,lastDate(q));assert.notEqual(copy.uid,r.uid);assert(!copy.export25);
 await assert.rejects(handle15('deskX36Repeat'),/No recurring/);assert.equal(open36(),1);
 await handle15('deskX36Edit',copy.uid);fill({date36:lastDate(q),lines36:text36(copy.lines)});await handle15('deskX36Preview');await handle15('deskX36Submit');assert.equal(copy.status,'submitted');assert.equal(copy.from,r.uid);
 assert(status24().checks.some(([k,n])=>k.startsWith('Journals to finish')&&n===1));
 console.log('Journals: paste, balance, review, single export, reversal, GL confirmation, recurring drafts and warnings passed.')
}
vm.runInContext('('+checkJournals.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
