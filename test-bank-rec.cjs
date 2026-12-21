// Bank matching feeds the bank reconciliation. Run: node test-bank-rec.cjs build/Meridian_Close_V35.html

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
const fx=f=>fs.readFileSync(path.join(__dirname,'fixtures','d365',f),'utf8');
Object.assign(ctx,{GL:fx('gl-entries.csv'),LINES:fx('bank-statement-lines-LKUK-2026-11.csv'),BAL:fx('bank-statements.csv'),TB:fx('trial-balance.csv')});
ctx.fileOf=(name,text)=>({name,size:text.length,text:async()=>text});
async function checkBank(){
 // Fictional D365 ledger and November statement. The planted difference is £1,115.40: two bank lines nobody posted.
 action('nav:13');import10();await file10(fileOf('gl.csv',GL));
 for(const i of [0,1])$('#glCompany'+i).value=String(i);
 preview10();$('#glConfirm').checked=true;confirm10();
 const P='2026-11',dec=db.period,find=(csv,...k)=>csv.split(/\r?\n/).map(l=>l.split(',')).find(r=>k.every((x,i)=>r[x[0]]===x[1]));
 db.months[P]=structuredClone(db.months[dec]);db.period=P;const m=month();
 const t=m.tasks.find(t=>t.code===1000&&t.entity===0),pen=x=>Math.round(Number(x)*100);
 const tb=TB.split(/\r?\n/).map(l=>l.split(',')),col=tb[0].indexOf('ClosingBalance'),gl=pen(tb.find(r=>r[0]==='LKUK'&&r[1]===P&&r[2]==='110100')[col]);
 const bank=pen(BAL.split(/\r?\n/).map(l=>l.split(',')).find(r=>r[0]==='LKUK'&&r[2]===P)[4]);
 Object.assign(t,{code:'110100',gl,source:null,proof:'',phase:0,hold:false,auto:true,deps:[],items26:[]});
 assert.equal(Math.abs(gl-bank),111540);
 db.bank31=[parse31(LINES,0,'110100')];const s=db.bank31[0];
 s.groups.push(...recon31(s).auto.map(g=>({...g,id:id4(),by:0,at:''})));
 let d=recon31(s);
 for(const i of [...d.b]){const j=recon31(s).g.filter(j=>d.gl[j].v===s.bank[i].v);if(j.length)link31(s,[i],[j[0]])}
 d=recon31(s);assert.equal(d.b.length,2);
 // Only the preparer can update the rec, and a closing balance is needed
 matchPanel31(s);assert(panel.innerHTML.includes('Update bank reconciliation'));
 db.actor=t.reviewer;assert.throws(()=>feed31(s,bank),/Switch to/);assert.equal(t.items26.length,0);
 db.actor=t.owner;$('#closing31').value='';await assert.rejects(handle31('Feed',s.id),/closing balance/);
 $('#closing31').value=amount(bank);await handle31('Feed',s.id);
 assert.equal(t.source,bank);assert.equal(gap(t),gl-bank);assert.equal(t.items26.length,d.b.length+d.g.length);
 assert.equal(unexplained(t),0);assert.equal(t.phase,1,'open items never submit themselves');
 assert(panel.innerHTML.includes('STMT-LK-2611-901')&&panel.innerHTML.includes('explain the whole difference'));
 // Running it again does not duplicate, and typed items stay
 t.items26.push({date:P+'-30',reason:'Typed by hand',v:5,by:0});
 feed31(s,bank);assert.equal(t.items26.filter(r=>r.from31).length,d.b.length+d.g.length);assert(t.items26.some(r=>r.reason==='Typed by hand'));
 t.items26=t.items26.filter(r=>r.from31);
 // Changing a match marks the rec out of date and blocks sign-off until it is updated
 assert(!stale31(t));const undone=s.groups.pop();assert(stale31(t));task(t.id);assert(panel.innerHTML.includes('Update it again from Cash matching'));
 selected=t.id;$('#gl').value=amount(t.gl);$('#source').value=amount(t.source);$('#proof').value=t.proof;
 assert.throws(()=>action('submit'),/Bank matching changed/);
 s.groups.push(undone);feed31(s,bank);assert(!stale31(t));
 $('#proof').value=t.proof;action('submit');assert.equal(t.phase,2);assert.throws(()=>feed31(s,bank),/Reopen/);
 // Next month the ledger catches up: the brought-forward items clear against the new ledger lines
 const next=roll(m,dec),n=next.tasks.find(x=>x.id===t.id);assert.equal(n.fed31,undefined);assert.equal(openItems(n).length,2);
 db.months[dec]=next;db.period=dec;const late=openItems(n).map(r=>-r.v);
 db.gl10.data['0/'+dec]={id:'dec-1',e:0,p:dec,rows:[...late,-7000].map((v,i)=>({e:0,a:'110100',d:dec+'-02',j:'LATE-'+i,v,text:'Late posting'})),net:0};
 Object.assign(n,{gl:bank-7000,phase:0});db.actor=n.owner;
 const st=parse31('id,date,amount,description\nD-1,'+dec+'-20,25.00,Interest',0,'110100');db.bank31.push(st);
 const r=feed31(st,bank+2500);
 assert.equal(r.cleared,2);assert.equal(r.added,2);assert.equal(unexplained(n),0);
 assert(n.items26.filter(x=>x.closed).every(x=>/Settled by LATE-/.test(x.resolution)));
 // Rebuilding reopens and settles them again rather than losing them
 assert.equal(feed31(st,bank+2500).cleared,2);assert.equal(unexplained(n),0);
 // Two brought-forward items of the same value are ambiguous, so neither is guessed
 n.items26=[1,2].map(k=>({date:P+'-1'+k,reason:'Twin '+k,v:-late[0],by:0}));
 assert.equal(items31(st,n).cleared,0);
 console.log('Bank matching to rec: statement balance, open items, planted £1,115.40 explained, rerun, stale block, carry-forward settlement and ambiguity passed.')
}
vm.runInContext('('+checkBank.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
