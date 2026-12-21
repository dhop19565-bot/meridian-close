'use strict';
// Two people saving at the same time. base is the workspace this page last had from the server, mine is what it wants to save and theirs
// is what the server holds now. Changes to different records are combined. A record that both changed is never combined, because an
// approval must apply to exactly what the reviewer saw: it is reported and nothing is saved. The worker then checks the result like any save.
const eq49=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const plain49=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
// What one screen is looking at is not a change worth arguing about.
const mine49=new Set(['active','actor','period']);
// Newest-first logs. Both sets of new lines are kept, whoever's they are.
const log49=path=>['history','imports'].includes(path.at(-1))||path.at(-2)==='notes';
// Records that count as the same thing even when each person's copy has its own ID.
const twin49={tasks:r=>[r.entity,r.code||r.name],bank31:r=>[r.e,r.a,r.p],match41:r=>[r.e,r.p,norm16(r.name)],tb48:r=>[r.e,r.p],adjust16:r=>[r.id,r.src]};
const content49=r=>Object.fromEntries(Object.entries(r).filter(([k])=>!['id','uid','at','by'].includes(k)));
function merge49(base,mine,theirs){
 const clashes=[];
 const label=(path,r)=>{
  const w=theirs.spaces[path[1]]||theirs.spaces[0],e=r?.entity??r?.e,name=r&&(r.name||r.title||r.vendor||r.a&&'account '+r.a)||(path.at(-2)==='data'?'a ledger':path.at(-1)==='lock38'?'the month lock':'')||String(path.at(-1)).replace(/\d+$/,'');
  const by=path.at(-1)==='tasks'?w.months[path[3]]?.history.find(h=>h.id===r.id&&h.who!==mine.spaces[mine.active]?.actor)?.who:null;
  clashes.push({text:name+(w?.companies[e]?' · '+w.companies[e]:''),by:w?.people[by]||null})
 };
 const list=(path,b,m,t)=>{
  const name=path.at(-1);
  if(log49(path)){
   // An earlier merge may have put their lines between mine, so theirs only has to hold every line the base did.
   const n=m.length-b.length,held=new Set(t.map(r=>JSON.stringify(r)));
   if(n>=0&&eq49(m.slice(n),b)&&b.every(r=>held.has(JSON.stringify(r))))return [...m.slice(0,n),...t]
  }
  const key=r=>plain49(r)?r.uid??r.id:undefined,maps=[b,m,t].map(a=>new Map(a.map(r=>[key(r),r])));
  if(maps.some((x,i)=>x.has(undefined)||x.size!==[b,m,t][i].length)){label(path);return m}
  const [B,M,T]=maps,out=[],added=m.filter(r=>!B.has(key(r))&&!T.has(key(r))),new2=t.filter(r=>!B.has(key(r))),same=twin49[name]||content49;
  for(const r of added)if(new2.some(x=>eq49(same(x),same(r))))label(path,r);
  for(const r of t){
   const k=key(r),was=B.get(k),own=M.get(k);
   if(!own){if(!was)out.push(r);else if(!eq49(was,r)){label(path,r);out.push(r)}}
   else if(['spaces','pages'].includes(name))out.push(any([...path,out.length],was,own,r));
   else if(eq49(own,was))out.push(r);
   else{if(!eq49(r,was)&&!eq49(r,own))label(path,was?r:own);out.push(own)}
  }
  for(const r of m)if(B.has(key(r))&&!T.has(key(r))&&!eq49(r,B.get(key(r))))label(path,r);
  const first=m.findIndex(r=>B.has(key(r))),top=new Set(first>0?m.slice(0,first):[]);
  return [...added.filter(r=>top.has(r)),...out,...added.filter(r=>!top.has(r))]
 };
 const any=(path,b,m,t)=>{
  if(eq49(m,b))return t;
  if(eq49(t,b)||eq49(m,t))return m;
  const name=path.at(-1);
  if(mine49.has(name))return m;
  if(name==='rev')return Math.max(m,t);
  if(Array.isArray(m)&&Array.isArray(t)&&(b===undefined||Array.isArray(b)))return list(path,b||[],m,t);
  if(plain49(m)&&plain49(t)&&(b===undefined||plain49(b))&&path.at(-2)!=='data'&&name!=='lock38'){
   const out={};
   for(const k of new Set([...Object.keys(t),...Object.keys(m)])){const v=any([...path,k],b?.[k],m[k],t[k]);if(v!==undefined)out[k]=v}
   return out
  }
  label(path,plain49(m)?m:null);return m
 };
 // Workspaces are matched by their studio ID.
 const wrap=x=>({...x,spaces:x.spaces.map(w=>({...w,uid:w.studio?.id}))}),out=any([],wrap(base),wrap(mine),wrap(theirs));
 for(const w of out.spaces)delete w.uid;
 return {book:out,clashes}
}
const clashText49=list=>'Not saved. '+[...new Set(list.map(c=>c.by?c.by+' changed “'+c.text+'”':'Someone else changed “'+c.text+'”'))].slice(0,3).join(', and ')+' while you were working. Reload to see it, then make your change again.';
