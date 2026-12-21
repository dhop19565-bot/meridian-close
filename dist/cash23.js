
'use strict';
const first23=()=>nextPeriod(db.period)+'-01';
function dates23(item,start){
 const end=plusDay(start,90),out=[];
 for(let i=0;i<13;i++){
  let day=item.date;
  if(i&&item.repeat==='once')break;
  if(item.repeat==='weekly')day=plusDay(day,7*i);
  if(item.repeat==='monthly'){
   const p=iso(new Date(Date.UTC(+item.date.slice(0,4),+item.date.slice(5,7)-1+i,1))).slice(0,7);
   day=p+'-'+String(Math.min(+item.date.slice(8),+lastDate(p).slice(8))).padStart(2,'0')
  }
  if(day>end)break;
  if(day>=start)out.push(day)
 }
 return out
}
function cash23(scope=scope16()){
 const start=first23(),period=month().cash23||{},items=(period.items||[]).filter(r=>scope.includes(r.e));
 const openings=scope.map(e=>period.open?.[e]??month().tasks.find(t=>t.entity===e&&t.code===1000)?.gl??null);
 const missing=scope.filter((_,i)=>openings[i]==null),opening=missing.length?null:sum9(openings);
 const delay=period.delay??2,uplift=period.uplift??10;
 const weeks=Array.from({length:13},(_,i)=>({day:plusDay(start,7*i),in:0,out:0,stressIn:0,stressOut:0}));
 for(const r of items)for(const day of dates23(r,start)){
  const k=Math.floor((dayNo(day)-dayNo(start))/7);
  if(r.v>0){weeks[k].in+=r.v;if(weeks[k+delay])weeks[k+delay].stressIn+=r.v}
  else{weeks[k].out-=r.v;weeks[k].stressOut+=Math.round(-r.v*(100+uplift)/100)}
 }
 let base=opening,stress=opening;
 for(const w of weeks){
  w.open=base;
  if(opening!=null){base=sum9([base,w.in,-w.out]);stress=sum9([stress,w.stressIn,-w.stressOut])}
  w.close=base;w.down=stress
 }
 return {start,items,weeks,missing,opening,openings,scope,delay,uplift}
}
function cashFile23(d){
 const title='Cash outlook   /   '+d.start+'   /   GBP';
 return book9({name:'13 weeks',title,sub:'Downside delays receipts by '+d.delay+' weeks and increases outflows by '+d.uplift+'%. Values beyond week 13 are excluded.',widths:[22,22,20,20,22,24,24,24],head:['Week starting','Opening','Receipts','Payments','Closing','Stress receipts','Stress payments','Downside close'],rows:d.weeks.map(w=>[w.day,w.open,w.in,w.out,w.close,w.stressIn,w.stressOut,w.down])},
 {name:'Assumptions',title,sub:'Opening values come from bank account 1000 or an override. Cash items are manually entered forecasts.',widths:[32,40,18,18,21],head:['Company','Description','Date','Frequency','Signed GBP'],rows:[...d.scope.map((e,i)=>[entities[e],'Opening cash',d.start,'Opening',d.openings[i]]),...d.items.map(r=>[entities[r.e],r.label,r.date,r.repeat,r.v])]})
}
function body23(){
 const d=cash23(),low=key=>d.missing.length?null:Math.min(...d.weeks.map(w=>w[key]));
 return `<div class="pair intro9"><div><strong>13-week cash outlook · ${d.start}</strong><p>Downside delays receipts ${d.delay} weeks and raises payments ${d.uplift}%. Later receipts fall outside this forecast.</p></div><div class="tools">${btn15('Opening & scenario','CSetup','grid')}${btn15('Add cash flow','CAdd','plus','primary')}${!d.missing.length?btn15('Excel','CExcel','download'):''}</div></div>
 ${d.missing.length?`<p class="warn">Enter opening cash for ${esc(d.missing.map(e=>entities[e]).join(', '))}.</p>`:''}
 ${!d.items.length?`<p class="warn">No cash flows entered. Balances carry forward until you add receipts and payments. ${db.lab16?btn15('Load example','CSample','','link'):''}</p>`:''}
 <div class="stats11 surface">${[['Opening',d.opening],['Week 13 close',d.weeks[12].close],['Lowest base',low('close')],['Lowest downside',low('down')]].map(([k,v])=>`<div><small>${k}</small><strong class="${v<0?'late':''}">${gbp(v)}</strong></div>`).join('')}</div>
 <details><summary>Forecast inputs · ${d.items.length}</summary>${d.items.map(r=>`<div class="item16"><span>${esc(entities[r.e])} · ${esc(r.label)}</span><span>${r.date} · ${r.repeat}</span><strong>${gbp(r.v)}</strong>${btn15('Remove','CRemove:'+r.uid,'','link')}</div>`).join('')}</details>
 <div class="surface">${table11(['Week starting','#Opening','#Receipts','#Payments','#Closing','#Downside'],d.weeks.map(w=>`<tr><td>${w.day}</td>${[w.open,w.in,w.out,w.close,w.down].map(n=>num11(gbp(n),n<0?'late':'')).join('')}</tr>`).join(''))}</div>`
}
function handle23(a,x){
 const d=cash23(),m=month();
 if(a==='Excel'&&!d.missing.length)return fileOut('Cash-'+db.period+'.xlsx',cashFile23(d),xType);
 if(a==='Setup')return show('Cash assumptions',`<p>Leave blank to use closing bank ledger 1000. Enter zero only for a confirmed nil balance. Scenario settings apply across this period.</p>`+d.scope.map((e,i)=>input('opening23'+e,entities[e]+' (£)',amount(m.cash23?.open?.[e]),'placeholder="'+esc(gbp(d.openings[i]))+'"')).join('')+input('delay23','Delay receipts by weeks · 0–13',d.delay)+input('up23','Extra payments % · 0–100',d.uplift)+btn15('Save assumptions','CSave','check','primary'));
 if(a==='Add')return show('Cash flow',pick4('entity23','Company',Object.fromEntries(d.scope.map(e=>[e,entities[e]])),d.scope[0])+input('label23','Description')+input('date23','First date',d.start,'type="date"')+input('v23','GBP · positive receipt or negative payment')+pick4('freq23','Frequency',{once:'Once',weekly:'Weekly',monthly:'Monthly'},'once')+btn15('Add cash flow','CInsert','check','primary'));
 const data=structuredClone(m.cash23||{items:[],open:{}});
 if(a==='Save'){
  const delay=+val('delay23'),uplift=+val('up23');
  if(!Number.isInteger(delay)||delay<0||delay>13||!Number.isInteger(uplift)||uplift<0||uplift>100)throw Error('Check the scenario bounds.');
  Object.assign(data,{delay,uplift});
  for(const e of d.scope)data.open[e]=val('opening23'+e).trim()?money10(val('opening23'+e)):null
 }else if(a==='Insert'){
  const item={uid:id4(),label:val('label23').trim(),date:val('date23'),v:money10(val('v23')),repeat:val('freq23'),e:+val('entity23')};
  if(!item.label||!item.v||!d.scope.includes(item.e)||!dateOK(item.date)||item.date<d.start||item.date>plusDay(d.start,90))throw Error('Enter a name, non-zero amount and first date inside the 13 weeks.');
  data.items.push(item)
 }else if(a==='Sample'&&db.lab16&&!d.items.length){
  for(const e of d.scope){
   data.open[e]=5000000;
   for(const [label,v,days,repeat] of [['Rent',8000000,9,'monthly'],['Operating costs',-1200000,1,'weekly'],['Debt service',-2400000,19,'monthly']])data.items.push({uid:id4(),e,label,v,date:plusDay(d.start,days),repeat})
  }
 }else if(a==='Remove')data.items=data.items.filter(r=>r.uid!==x);
 const old=m.cash23;
 m.cash23=data;try{cash23();cash23(entities.map((_,i)=>i))}catch(e){m.cash23=old;throw e}
 note(m,null,db.actor,'Cash forecast updated · '+a);finish('Forecast updated')
}
modules16.push({id:'C',name:'Cash forecast',body:body23,handle:handle23})

