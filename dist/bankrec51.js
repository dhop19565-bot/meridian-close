'use strict';
// Bank rec agent. It prepares a bank reconciliation it has been given, and a person approves it.
// Rules do the matching. AI only sees what the rules leave over, and only proposes: every proposal is checked here before it is used.
// No browser code. The worker re-runs feed31 on whatever the agent saves (agents.cjs), so an invented open item is refused.
const plain51=/^(customers?|vendors?|suppliers?|runs?|slips?|paying|counter|receipts?|rcpts?|payments?|pymts?|pmts?|ltd|plc|llp|paid|from|with|bank|bacs|chaps|fpi|fpo|bgc|tfr|chq|cheque|faster|transfer|direct|debit|credit|card|limited|services?|invoice|inv|the|and|for|to|ref|reference|january|february|march|april|june|july|august|september|october|november|december)$/;
const words51=s=>new Set(norm16(s).split(/[^a-z0-9]+/).filter(x=>x.length>=3&&!plain51.test(x)&&!/^\d{1,4}$/.test(x)));
const named51=s=>[...words51(s)].some(x=>/[a-z]/.test(x));
const lineText51=l=>[l.text,l.party,l.ref].filter(Boolean).join(' ');
// Banks cut long descriptions short, so the last word on a statement line may be only the start of a name.
const cut51=s=>/([a-z]{3,})$/.exec(norm16(s))?.[1];
const alike51=(bank,l)=>{const a=words51(bank.text+' '+bank.id),cut=cut51(bank.text);return [...words51(lineText51(l))].some(x=>/[a-z]/.test(x)&&(a.has(x)||cut&&x.startsWith(cut)))};
const days51=(a,b)=>Math.abs(dayNo(a)-dayNo(b));
const quotes51=(text,ref)=>{const r=norm16(ref);return r.length>=5&&/\d/.test(r)&&norm16(text).includes(r)};
const statement51=(t,p)=>(db.bank31||[]).find(s=>s.p===p&&s.e===t.entity&&s.a===String(t.code));
function match51(s,b,g,how,extra={}){link31(s,b,g);Object.assign(s.groups.at(-1),{how,...extra})}
// One statement line for many ledger lines: a payment run or a paying-in slip. Only for statement lines that name nobody.
//  1. Every open payment (or receipt) posted on one day within three days adds up to it exactly.
//  2. Open lines with consecutive voucher numbers add up to it.
//  3. One set of open lines within three days adds up to it, and there are so few possible sets that chance is ruled out.
// 2 and 3 are called out to the reviewer. Where two sets fit, nothing is matched.
const sign51=v=>v<0?-1:1;
function groups51(s,pair,usedB,usedG,whole){
 const {gl}=recon31(s),bank=s.bank.map((l,i)=>i).filter(i=>!usedB.has(i)&&!named51(s.bank[i].text)).sort((a,b)=>s.bank[a].d<s.bank[b].d?-1:1),order=gl.map((l,i)=>i).sort((a,b)=>gl[a].j<gl[b].j?-1:gl[a].j>gl[b].j?1:a-b);
 const near=(x,days=3)=>i=>!usedG.has(i)&&sign51(gl[i].v)===sign51(s.bank[x].v)&&days51(gl[i].d,s.bank[x].d)<=days,open=()=>bank.filter(x=>!usedB.has(x));
 const single=x=>gl.some((l,i)=>near(x)(i)&&l.v===s.bank[x].v),dates=(g,d=[...new Set(g.map(i=>gl[i].d))])=>d.join(' and ');
 if(whole)for(const x of open()){
  if(single(x))continue;
  const fits=[...group11(order.filter(near(x)),i=>gl[i].d).values()].filter(g=>g.length>1&&sum9(g.map(i=>gl[i].v))===s.bank[x].v);
  if(fits.length===1)pair([x],fits[0],'Adds up to all '+fits[0].length+' lines posted on '+dates(fits[0]))
 }
 if(whole)return;
 for(const x of open()){
  if(single(x))continue;
  const side=order.filter(i=>sign51(gl[i].v)===sign51(s.bank[x].v)),fits=[];
  for(let i=0;i<side.length&&fits.length<2;i++)for(let k=i,sum=0;k<side.length&&near(x,5)(side[k]);k++){sum+=gl[side[k]].v;if(k>i&&sum===s.bank[x].v)fits.push(side.slice(i,k+1));if(Math.abs(sum)>=Math.abs(s.bank[x].v))break}
  if(fits.length===1)pair([x],fits[0],'Adds up to '+fits[0].length+' lines with consecutive vouchers',{weak:true})
 }
 for(const x of open()){
  const v=Math.abs(s.bank[x].v),g=order.filter(i=>near(x)(i)&&Math.abs(gl[i].v)<v),total=sum9(g.map(i=>Math.abs(gl[i].v)));
  if(single(x)||g.length<2||g.length>16||total<v||2**g.length>total/100)continue;
  let fit=null,many=false;
  for(let mask=1;mask<2**g.length&&!many;mask++){let sum=0;for(let k=0;k<g.length;k++)if(mask>>k&1)sum+=Math.abs(gl[g[k]].v);if(sum===v){many=!!fit;fit=mask}}
  if(fit&&!many)pair([x],g.filter((_,k)=>fit>>k&1),'The only lines within three days that add up to it',{weak:true})
 }
}
// Strictest rule first. Two lines that fit equally well are left for a person unless they are interchangeable copies.
function rules51(s){
 // link31 works the whole statement out again for every pair, which is slow on a long one, so open lines are tracked here instead.
 const first=recon31(s),gl=first.gl,usedB=new Set(first.bUsed.keys()),usedG=new Set(first.gUsed.keys());
 if(first.stale)throw Error('Recheck ledger first.');
 const pair=(b,g,how,extra={})=>{
  if(b.some(i=>usedB.has(i))||g.some(i=>usedG.has(i))||sum9([...b.map(i=>s.bank[i].v),...g.map(i=>-gl[i].v)]))throw Error('Choose available lines from both sources.');
  b.forEach(i=>usedB.add(i));g.forEach(i=>usedG.add(i));s.groups.push({id:id4(),b,g,by:db.actor,at:new Date().toISOString(),how,...extra})
 };
 const before=s.groups.length,same=()=>{
  const d=recon31(s),B=group11(d.b,i=>key11(s.bank[i].d,s.bank[i].v)),G=group11(d.g,i=>key11(d.gl[i].d,d.gl[i].v));
  return [...B].filter(([k])=>G.has(k)).map(([k,b])=>({b,g:G.get(k),gl:d.gl}))
 };
 for(const {b,g,gl} of same()){
  const free=new Set(g);
  if(new Set(g.map(i=>norm16(lineText51(gl[i])))).size===1&&g.length>1){b.slice(0,g.length).forEach((x,k)=>{if(alike51(s.bank[x],gl[g[k]]))pair([x],[g[k]],'Same date, amount and name')});continue}
  for(const x of b){
   const fit=[...free].filter(i=>alike51(s.bank[x],gl[i]));
   if(fit.length===1&&b.filter(y=>alike51(s.bank[y],gl[fit[0]])).length===1){pair([x],fit,'Same date, amount and name');free.delete(fit[0])}
  }
 }
 let d=recon31(s);
 for(const [ref,g] of group11(d.g.filter(i=>d.gl[i].ref),i=>norm16(d.gl[i].ref))){
  const b=d.b.filter(i=>!usedB.has(i)&&quotes51(s.bank[i].text,ref));
  if(b.length&&sum9(b.map(i=>s.bank[i].v))===sum9(g.map(i=>d.gl[i].v)))pair(b,g,'Quotes the ledger reference')
 }
 d=recon31(s);
 const near=(v,date,list,line)=>list.filter(i=>line(i).v===v&&days51(line(i).d,date)<=5),pairs=[];
 // A cost posted twice leaves two copies that fit one payment. Either will do, so take the first and leave the other to be questioned.
 const copies=g=>new Set(g.map(i=>norm16(lineText51(d.gl[i])))).size===1,taken=new Set();
 for(const x of d.b){
  const l=s.bank[x],g=near(l.v,l.d,d.g,i=>d.gl[i]).filter(i=>!taken.has(i)&&alike51(l,d.gl[i]));
  if(g.length&&copies(g)&&near(l.v,d.gl[g[0]].d,d.b,i=>s.bank[i]).filter(y=>alike51(s.bank[y],d.gl[g[0]])).length===1){pairs.push([x,g[0]]);taken.add(g[0])}
 }
 for(const [x,g] of pairs)pair([x],[g],'Same amount and name within 5 days');
 groups51(s,pair,usedB,usedG,true);
 // Same amount but nothing in common in the wording. Matched, and called out to the reviewer. The date must be the same,
 // or within 5 days when the statement line has no name on it to disagree with.
 for(const {b,g} of same())if(b.length===1&&g.length===1)pair(b,g,'Same date and amount only',{weak:true});
 d=recon31(s);
 for(const x of d.b){
  const l=s.bank[x],g=near(l.v,l.d,d.g,i=>d.gl[i]);
  if((!named51(l.text)||g.length===1&&!named51(lineText51(d.gl[g[0]])))&&g.length===1&&near(l.v,d.gl[g[0]].d,d.b,i=>s.bank[i]).length===1)pair([x],g,'Same amount within 5 days, no name to compare',{weak:true})
 }
 groups51(s,pair,usedB,usedG,false);
 return s.groups.length-before
}
// What the AI may see: the lines left over, under made-up names, and nothing else.
function leftover51(s){
 const d=recon31(s),row=(name,l,text)=>({line:name,date:l.d,amount:amount(l.v),text:String(text).slice(0,160)});
 return {bank:d.b.slice(0,100).map(i=>row('B'+i,s.bank[i],s.bank[i].text)),ledger:d.g.slice(0,100).map(i=>row('L'+i,d.gl[i],lineText51(d.gl[i])))}
}
// Accepts a proposed match only if every line is open, the amounts agree to the penny, the dates are close and the words it relies on
// really are in every line. Everything else is refused with the reason.
function verify51(s,reply){
 const taken=[],refused=[];
 for(const m of (Array.isArray(reply?.matches)?reply.matches:[]).slice(0,50)){
  const no=why=>refused.push({lines:[m?.bank,m?.ledger].flat().map(String).slice(0,20),why});
  const idx=(list,k)=>Array.isArray(list)&&list.length&&list.length<=20&&list.every(x=>typeof x==='string'&&new RegExp('^'+k+'\\d{1,5}$').test(x))?list.map(x=>+x.slice(1)):null;
  const b=idx(m?.bank,'B'),g=idx(m?.ledger,'L'),d=recon31(s);
  if(!b||!g||b.some(i=>!s.bank[i])||g.some(i=>!d.gl[i])){no('It names a line that does not exist.');continue}
  if(new Set(b).size!==b.length||new Set(g).size!==g.length||b.some(i=>!d.b.includes(i))||g.some(i=>!d.g.includes(i))){no('It uses a line twice.');continue}
  if(sum9([...b.map(i=>s.bank[i].v),...g.map(i=>-d.gl[i].v)])!==0){no('The amounts do not agree.');continue}
  const all=[...b.map(i=>s.bank[i]),...g.map(i=>d.gl[i])];
  if(all.some(x=>all.some(y=>days51(x.d,y.d)>10))){no('The dates are more than 10 days apart.');continue}
  const q=norm16(m.quote);
  if(q.length<4||!words51(q).size||!all.every(x=>norm16(lineText51(x)).includes(q))){no('The wording it relies on is not in every line.');continue}
  match51(s,b,g,'AI proposal, amounts checked',{ai:true,why:String(m.reason||'').slice(0,200)});taken.push(s.groups.at(-1).id)
 }
 const d=recon31(s),open=new Set([...d.b.map(i=>'B'+i),...d.g.map(i=>'L'+i)]),hints={};
 for(const h of (Array.isArray(reply?.hints)?reply.hints:[]).slice(0,200))if(open.has(h?.line)&&typeof h.text==='string'&&h.text.trim())hints[h.line]??=h.text.trim().replace(/\s+/g,' ').slice(0,200);
 return {taken:taken.length,refused,hints}
}
const digits51=v=>[...String(Math.abs(v))].sort().join('');
// What each unmatched line looks like. Anything but an ordinary timing difference needs a person.
function findings51(s,hints={}){
 const d=recon31(s),end=lastDate(s.p),out=[],paired=new Set();
 const say=(name,l,id,kind,text)=>out.push({line:name,kind,v:l.v,text:gbp(l.v)+' on '+l.d+' · '+id+' · '+(l.text||'no description')+'. '+text+(hints[name]&&kind!=='timing'?' AI suggestion, not checked: '+hints[name]:'')});
 // Items brought forward that this month's statement settles are cleared by feed31, so they need no question.
 const task=task31(s),carried=(task?.items26||[]).filter(r=>(!r.closed||r.closed31===key31(s))&&r.from31!==key31(s)&&r.date<s.p+'-01'),settles=(v,list)=>carried.filter(r=>r.v===-v).length===1&&list.filter(w=>w===v).length===1;
 const all=[...d.b.map(i=>-s.bank[i].v),...d.g.map(i=>d.gl[i].v)],quiet=new Set();
 for(const x of d.b)if(settles(-s.bank[x].v,all))quiet.add('B'+x);
 for(const x of d.g)if(settles(d.gl[x].v,all)){quiet.add('L'+x);paired.add('L'+x)}
 for(const x of d.b){
  const l=s.bank[x];if(quiet.has('B'+x))continue;
  // Paid in and straight back out, such as a returned direct debit: nothing to post, but someone should know why.
  const back=d.b.filter(y=>y!==x&&!quiet.has('B'+y)&&s.bank[y].v===-l.v&&days51(s.bank[y].d,l.d)<=5&&s.bank[y].d>=l.d);
  if(back.length===1&&/\b(unpaid|returned?|reversal|reversed|recall(ed)?|refund|rejected)\b/i.test(l.text+' '+s.bank[back[0]].text)){quiet.add('B'+back[0]);say('B'+x,l,l.id,'cancelled','It was reversed on '+s.bank[back[0]].d+' ('+s.bank[back[0]].id+'), so the two come to nothing. Check whether it will be taken again.');continue}
  if(!named51(l.text)){
   const sets=[...group11(d.g.filter(i=>!paired.has('L'+i)&&sign51(d.gl[i].v)===sign51(l.v)&&days51(d.gl[i].d,l.d)<=3),i=>d.gl[i].d).values()].map(g=>({g,sum:sum9(g.map(i=>d.gl[i].v))})).filter(({g,sum})=>g.length>2&&sum!==l.v&&Math.abs(sum-l.v)*20<=Math.abs(l.v));
   if(sets.length===1){const {g,sum}=sets[0];g.forEach(i=>paired.add('L'+i));say('B'+x,l,l.id,'amount','The '+g.length+' lines posted on '+d.gl[g[0]].d+' come to '+gbp(sum)+', which is '+gbp(Math.abs(l.v-sum))+' different. Find the payment that was added, dropped or changed.');continue}
  }
  let g=d.g.filter(i=>!paired.has('L'+i)&&Math.sign(d.gl[i].v)===Math.sign(l.v)&&d.gl[i].v!==l.v&&days51(d.gl[i].d,l.d)<=5&&(alike51(l,d.gl[i])||quotes51(l.text,d.gl[i].ref)));
  // Two unrelated lines for one customer are not a mistyped amount, so the figures must be close or use the same digits.
  g=g.filter(i=>Math.abs(d.gl[i].v-l.v)*20<=Math.abs(l.v)||digits51(d.gl[i].v)===digits51(l.v));
  if(g.length===1){
   const y=d.gl[g[0]],diff=l.v-y.v;paired.add('L'+g[0]);
   say('B'+x,l,l.id,'amount','The ledger has '+gbp(y.v)+' on voucher '+y.j+', which is '+gbp(Math.abs(diff))+' different.'+(diff%9===0&&digits51(l.v)===digits51(y.v)?' The digits look swapped.':'')+' Correct it in the ERP, or explain why both are right.');continue
  }
  const used=d.gl.find(y=>quotes51(l.text,y.ref));
  say('B'+x,l,l.id,'unposted',(/\b(bank|card|account|terminal|overdraft|transaction)\b.*\b(charges?|fees?)\b|\binterest\b/i.test(l.text)?'Bank charge or interest':l.v>0?'Receipt':'Payment')+' on the statement but not in the ledger.'+(used?' It quotes '+used.ref+', which voucher '+used.j+' already uses for '+gbp(used.v)+'.':'')+' Post it in the ERP, or explain why it can wait.')
 }
 for(const x of d.g){
  if(paired.has('L'+x))continue;
  const l=d.gl[x],copy=d.gl.find((y,i)=>i!==x&&y.j!==l.j&&y.v===l.v&&norm16(y.text)===norm16(l.text)&&norm16(y.ref)===norm16(l.ref)&&(d.gUsed.has(i)||i<x));
  if(copy)say('L'+x,l,l.j,'duplicate','It looks like a second posting of voucher '+copy.j+'. Check, and reverse one in the ERP if so.');
  else if(days51(l.d,end)<=5)say('L'+x,l,l.j,'timing','Posted near month end and not yet on the statement.');
  else say('L'+x,l,l.j,'old','In the ledger for '+days51(l.d,end)+' days at month end and not on the statement. Check that it was really paid or received.')
 }
 return out
}
const stamp51=(t,s)=>JSON.stringify([s?stamp31(s):null,s?.closing??null,t.gl]);
// Something changed since the agent last looked. Without this a returned task would come straight back unchanged.
const due51=(t,p)=>t.agent50?.stamp!==stamp51(t,statement51(t,p));
function blocker51(t,p,s){
 if(t.pp||t.map9||t.link9||t.feed35||t.fed41||t.activeFile)return 'this reconciliation is linked to other support. Disconnect it or give it to a person.';
 if(!s)return 'import the '+p+' bank statement for account '+t.code+' in Cash matching.';
 if(s.closing==null)return 'enter the closing balance from the '+p+' statement in Cash matching.';
 if(t.gl==null)return 'load the ledger balance for account '+t.code+'.';
 if(!db.gl10?.data[s.e+'/'+s.p])return 'import the '+p+' ledger for '+entities[s.e]+'.';
 if(recon31(s).stale)return 'the ledger was replaced after matching. Reset the links in Cash matching.'
}
// Prepares one reconciliation as the agent (db.actor). ask is optional: given the leftover lines, it returns the model's reply.
async function prepare51(p,t,ask=null){
 const m=db.months[p],me=db.actor,s=statement51(t,p),at=new Date().toISOString();
 if(t.owner!==me||!agent50(db,me)||t.phase>=2||locked(db,p))throw Error('This task is not with the agent.');
 const done=(status,more={})=>(t.agent50={status,at,stamp:stamp51(t,s),...more});
 const stop=blocker51(t,p,s);if(stop)return done('stopped',{stopped:stop});
 const matched=rules51(s),left=leftover51(s);let ai=null,hints={};
 if(ask&&left.bank.length+left.ledger.length){
  try{const r=verify51(s,await ask(left));hints=r.hints;ai={matched:r.taken,refused:r.refused}}
  catch(e){ai={failed:String(e.message).slice(0,120)}}
 }
 const found=findings51(s,hints),d=recon31(s);
 if(d.b.length+d.g.length>200)return done('stopped',{matched,ai,stopped:(d.b.length+d.g.length)+' lines are unmatched. Check that the statement and the ledger cover the same account and month.'});
 feed31(s,s.closing);
 const weak=s.groups.filter(g=>g.weak),aiGroups=s.groups.filter(g=>g.ai),off=unexplained(t),raise=[],ids=g=>g.b.map(i=>s.bank[i].id).join(', ');
 const serious=found.filter(f=>f.kind!=='timing');
 raise.push(...serious.slice(0,20).map(f=>f.text));
 if(serious.length>20)raise.push((serious.length-20)+' more unmatched lines need checking. They are listed as open items.');
 if(aiGroups.length)raise.push('AI proposed '+aiGroups.length+' of the matches. The amounts agree, but check they belong together: '+aiGroups.map(ids).join('; '));
 if(weak.length)raise.push(weak.length+' of the matches rest on the amount and date alone, with no name in common. Check them: '+weak.map(ids).join('; '));
 if(off)raise.push('After all unmatched lines, '+gbp(Math.abs(off))+' is still unexplained. The opening balance or an earlier month is the likely cause.');
 const said=new Set((t.points38||[]).map(x=>x.text));
 for(const text of raise.map(x=>x.slice(0,1700)))if(!said.has(text))raisePoint(m,t,me,t.reviewer,text);
 const counts={matched,ai,open:found.length,notes:serious.length};
 if(off)return done('stopped',{...counts,stopped:gbp(Math.abs(off))+' is unexplained. See the review notes.'});
 if(waiting(m,t).length)return done('prepared',counts);
 if(t.phase<2)act(m,t,me,'submit');
 return done('submitted',counts)
}
