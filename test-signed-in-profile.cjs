// Signed-in people act only as themselves. Run: node test-signed-in-profile.cjs build/Meridian_Close_V35.html

const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const book=core.create();core.studioFor(book.spaces[0]);book.spaces[0].actor=0;
function open(access){
 const nodes={'#local4':{textContent:JSON.stringify({data:core.encodeBook(book),version:1,session:'s',access})}};
 const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},insertAdjacentHTML(){},scrollIntoView(){},classList:{remove(){},contains(){return false}},innerHTML:''};
 const window={addEventListener(){},setInterval(){}},sent=[];
 const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,window,setTimeout(){},clearTimeout(){},fetch:async(url,o)=>{sent.push(o.body);return {ok:true,status:200,json:async()=>({version:sent.length+1})}},document:{querySelector:elem,addEventListener(){}},localStorage:{getItem(){return null},setItem(){}}});
 for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
 return ctx
}
const run=(ctx,f)=>vm.runInContext('('+f.toString()+')()',ctx);
const person=book.spaces[0].people[1];
// Linked login: starts as that person, no picker, no way to become someone else
run(open({login:'maya',role:'editor',workspace:'w',person}),function(){
 assert.equal(db.actor,1);assert(!$('#shell').innerHTML.includes('id="actor"'));assert($('#shell').innerHTML.includes('<span>'+team[1]+'</span>'));
 const t=month().tasks.find(t=>t.phase<2&&t.owner!==1);task(t.id);
 assert(!panel.innerHTML.includes('Switch to')&&panel.innerHTML.includes('With '+team[t.owner]));
 for(const go of [()=>action('switch:'+t.owner),()=>actAs(0)])assert.throws(go,/need to sign in/);
 assert.equal(db.actor,1);action('switch:1');assert.equal(db.actor,1);
 // Their own review still works, and the note carries their name
 const r=month().tasks.find(t=>t.phase===2&&t.reviewer===1);task(r.id);action('approve');assert.equal(r.phase,3);assert.equal(month().history[0].who,1);
 // Another person's save cannot change who this screen acts as
 db.actor=3;bindSpace(book.active);assert.equal(db.actor,1)
});
// Demo use and logins without a team member keep the picker
for(const access of [null,{login:'x',role:'editor',workspace:'w',person:null},{login:'y',role:'editor',workspace:'w',person:'Not On Team'}])run(open(access),function(){
 assert.equal(db.actor,0);assert($('#shell').innerHTML.includes('id="actor"'));
 const t=month().tasks.find(t=>t.phase<2&&t.owner!==0);task(t.id);assert(panel.innerHTML.includes('Switch to '+team[t.owner]));action('switch:'+t.owner);assert.equal(db.actor,t.owner)
});
console.log('Signed-in profile: fixed person, no switching, own approvals, reload and demo picker passed.');
