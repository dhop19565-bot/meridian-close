// Flux review on the variance screen: £ and % thresholds, prior-month or prior-year comparison, reviewer sign-off. Run: node test-flux.cjs build/Meridian_Close_V35.html

'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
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
const GL=fs.readFileSync(path.join(__dirname,'fixtures','d365','gl-entries.csv'),'utf8');
// Same November activity a year earlier, so a year-on-year comparison shows no movement at all
const [head,...rows]=GL.split('\r\n');
ctx.GL=GL;ctx.LASTYEAR=[head,...rows.filter(l=>l.includes(',2026-11-')).map(l=>l.replaceAll(',2026-11-',',2025-11-'))].join('\r\n');
ctx.fileOf=(name,text)=>({name,size:text.length,text:async()=>text});
async function checkFlux(){
 action('nav:13');
 for(const [name,text] of [['gl.csv',GL],['last-year.csv',LASTYEAR]]){
  import10();await file10(fileOf(name,text));
  for(const i of [0,1])$('#glCompany'+i).value=String(i);
  preview10();$('#glConfirm').checked=true;confirm10()
 }
 assert(months10().some(g=>g.p==='2025-11'));
 reset11('2026-11');select11();
 const d=data11;assert.equal(d.prev,'2026-10');assert.equal(d.basis,'month');
 const live=d.accounts.filter(a=>a.base!=null&&a.delta!==0);
 const expect=(abs,pct,mode)=>live.filter(a=>{
  const A=Math.abs(a.delta)>=abs,P=pct==null||a.base===0||100*Math.abs(a.delta)>=pct*Math.abs(a.base);
  return pct==null?A:mode==='or'?A||P:A&&P
 }).length;
 // Default: £5,000 only, as before
 assert.equal(material13(d).length,expect(500000,null));
 assert(variance13().includes(material13(d).length+' movements over £5,000.00'));
 const set=(abs,pct,mode,basis)=>{
  handle13('glMaterial');
  $('#glMaterial').value=abs;$('#glFluxPct').value=pct;$('#glFluxMode').value=mode;$('#glFluxBasis').value=basis;
  handle13('glUpdateMaterial');reset11('2026-11');select11();return data11
 };
 // £1,000 and 25%, then either test
 let n=material13(set('1000','25','and','month')).length;assert.equal(n,expect(100000,25,'and'));
 const both=n;n=material13(set('1000','25','or','month')).length;assert.equal(n,expect(100000,25,'or'));
 assert(n>=both&&both>0,'both '+both+' either '+n);
 assert(variance13().includes(' and 25%')===false&&variance13().includes(' or 25%'));
 assert.throws(()=>set('1000','-1','and','month'),/percentage/);
 // Same month last year: identical activity, so nothing moves
 const y=set('1000','','and','year');
 assert.equal(y.prev,'2025-11');assert.equal(y.accounts.filter(a=>a.delta).length,0);assert.equal(material13(y).length,0);
 assert(variance13().includes('same month last year'));
 // Back to prior month for sign-off
 const m=set('5000','','and','month'),a=material13(m)[0],i=m.accounts.indexOf(a);
 db.actor=0;save13(i,'Fictional explanation, evidence REF-1.');
 let h=history13(a,data11);assert.equal(status13(h),'Explained');
 explain13(i);assert(panel.innerHTML.includes('Awaiting review'));
 assert.throws(()=>signoff13(i),/Another team member/);
 db.actor=1;explain13(i);assert(panel.innerHTML.includes('Sign off explanation'));
 signoff13(i);h=history13(a,data11);assert.equal(status13(h),'Reviewed');assert.equal(h.last.review.by,1);
 assert.throws(()=>signoff13(i),/already reviewed/);
 assert(variance13().includes('1 reviewed'));
 // The prior-year view keeps its own notes; switching basis back shows the review again
 set('5000','','and','year');set('5000','','and','month');assert.equal(status13(history13(a,data11)),'Reviewed');
 // A new note needs a new review
 db.actor=0;save13(i,'Revised explanation.');assert.equal(status13(history13(a,data11)),'Explained');
 // Notes survive the saved workspace
 const kept=decodeBook(encodeBook(book)).spaces.find(s=>s.gl10?.fluxBasis);assert.equal(kept.gl10.fluxBasis,'month');
 console.log('Flux review: £ and % thresholds (both or either), prior-month and prior-year comparison, reviewer sign-off and re-review after a new note passed.')
}
vm.runInContext('('+(checkFlux).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
