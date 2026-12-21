
'use strict';
function tabs30(list){
 const keys=['',...modules16.map(m=>m.id)],groups={'Review':['X30','X50','X39','','J','X36','X38','X42','X25','X26'],'Registers':['X27','X35U','X35B','X28','X35L','X29','X35S'],'Cash & group':['X31','X41','X46','IC','X32','G','X48','C'],'Controls':['X43'],'Reporting':['M','X33','Pack'],'Setup':['X34','X40','Access','X35']};
 const selected=Object.keys(groups).find(g=>groups[g].includes(keys[view16]))||'Review';
 return `<div class="groups30">${Object.entries(groups).map(([label,ids])=>btn15(label,'View:'+keys.indexOf(ids.find(k=>keys.includes(k))),'',selected===label?'on30':'')).join('')}</div><div class="tabs">${groups[selected].map(k=>keys.indexOf(k)).filter(i=>i>=0).map(i=>btn15(list[i],'View:'+i,'',view16===i?'active':'')).join('')}</div>`
}
const types30={any:'Any matching line',missing:'Missing approver',same:'Preparer also approved',weekend:'Weekend posting',blank:'Missing reference',debit:'Debit lines only'};
function hits30(rule){
 return scope16().flatMap(e=>rows16(db,e,db.period).filter(l=>l.a.startsWith(rule.prefix)&&Math.abs(l.v)>=rule.min&&(rule.below==null||Math.abs(l.v)<rule.below)&&norm16([l.text,l.party,l.ref].join(' ')).includes(rule.term)&&
 ({any:true,missing:!norm16(l.ok),same:!!norm16(l.ok)&&norm16(l.by)===norm16(l.ok),weekend:[0,6].includes(new Date(l.d+'T00:00:00Z').getUTCDay()),blank:!norm16(l.ref),debit:l.v>0})[rule.type]).map(l=>({...l,e})))
}
const alerts30=()=> (db.monitors30||[]).filter(r=>r.active).flatMap(rule=>hits30(rule).map(l=>({rule,l})));
function control30(){
 const s=status24(),open=s.checks.filter(c=>c[1]);
 return `<div class="intro9 pair"><div><strong>Controller review · ${esc(s.p)}</strong><p>${open.length} checks need attention across ${s.scope.length} ${s.scope.length===1?'company':'companies'}. Open a check to investigate.</p></div><div class="tools">${btn15('Product map','Go:X35')}${service4?.ai&&open.length?btn15('AI priorities','X30Ask','grid'):''}${btn15('Close pack','Go:Pack','file')}</div></div>
 <div class="surface">${open.map(([label,n,cmd])=>`<div class="pair row24"><strong>${esc(label)} · ${n}</strong>${b('Review',cmd,'right','link')}</div>`).join('')||'<p class="row24">No open checks. Confirm coverage before sign-off.</p>'}</div>
 <div class="intro9 pair"><div><strong>Transaction monitors</strong><p>Workspace rules run against the selected month and companies on each refresh. One line can trigger several rules.</p></div>${btn15('New monitor','X30New','plus','primary')}</div>
 <div class="surface">${(db.monitors30||[]).map(r=>`<div class="item16"><div><strong>${esc(r.name)}</strong><small>${esc(team[r.owner])} · ${esc(types30[r.type])}</small></div><span>From ${gbp(r.min)} · ${esc(r.prefix||'All accounts')} · ${esc(r.term||'Any text')}</span>${btn15(hits30(r).length+' lines','X30Open:'+r.id,'right','link')}${btn15(r.active?'Pause':'Resume','X30Toggle:'+r.id)}</div>`).join('')||'<p class="row24">Try a rule for expense lines posted at weekends or entries missing approval details.</p>'}</div>`
}
function output30(rule,lines){
 return lines.map(l=>[rule.name,team[rule.owner],entities[l.e],l.d,l.j,l.a,l.text,l.by,l.ok,amount(l.v)])
}
const head30=['Rule','Owner','Company','Date','Voucher','Account','Description','Preparer','Approver','GBP'];
async function handle30(a,x){
 const r=db.monitors30?.find(v=>v.id===x);
 if(a==='Ask')return show('AI priorities',`<h2>Suggest the first three checks</h2><p>Send only standard check titles and their open counts to OpenAI through your worker. The model can rank checks. It cannot change a record.</p>${btn15('Send counts','X30Rank','right','primary')}`);
 if(a==='Rank'){
  const w=db,p=db.period,e=entity,open=status24().checks.filter(c=>c[1]),checks=open.map(([label,count])=>[label,count]);
  const res=await fetch('/priorities',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session},body:JSON.stringify({checks})});
  if(!res.ok)throw Error('AI unavailable. Review the open checks locally.');
  const {order}=await res.json();
  if(w!==db||p!==db.period||e!==entity||JSON.stringify(open)!==JSON.stringify(status24().checks.filter(c=>c[1])))throw Error('Checks changed. Refresh first.');
  return show('Suggested priorities',order.map((i,j)=>`<div class="pair row24"><strong>${j+1}. ${esc(open[i][0])} · ${open[i][1]}</strong>${b('Open',open[i][2],'right','link')}</div>`).join('')+'<p>AI ranking based on counts only. Check materiality separately.</p>')
 }
 if(a==='New')return show('Transaction monitor',`<h2>Flag ledger lines</h2>${input('name30','Rule name','')}${pick4('type30','Condition',types30,'missing')}${input('min30','Minimum absolute amount (£)','0')}${input('below30','Below amount (£) · optional, e.g. capitalisation threshold','')}${input('prefix30','Account starts with · optional','')}${input('term30','Description, counterparty or reference contains · optional','')}${pick4('owner30','Owner',team,db.actor)}${btn15('Enable monitor','X30Save','check','primary')}`);
 if(a==='Save'){
  const rule={id:id4(),active:true,name:val('name30').trim(),type:val('type30'),min:money10(val('min30')),below:val('below30').trim()?money10(val('below30')):null,prefix:val('prefix30').trim(),term:norm16(val('term30')),owner:+val('owner30')};
  if(!rule.name||!team[rule.owner]||rule.min<0||rule.below!=null&&rule.below<=rule.min||!Object.hasOwn(types30,rule.type))throw Error('Check monitor details.');
  (db.monitors30??=[]).push(rule);return finish('Monitor enabled')
 }
 if(!r)throw Error('Select a rule.');
 if(a==='Toggle'){r.active=!r.active;return finish('Monitor updated')}
 const rows=output30(r,hits30(r));
 if(a==='File')return csv10('monitor', [head30,...rows]);
 show(r.name,`<div class="wp9 gl11"><h2>${rows.length} matching lines</h2>${btn15('Download CSV','X30File:'+x,'download')}${table11(head30.slice(2),rows.slice(0,300).map(row=>'<tr>'+row.slice(2).map(v=>`<td>${esc(v)}</td>`).join('')+'</tr>').join(''))}<p>First 300 displayed. Export for all lines.</p></div>`)
}
modules16.push({id:'X30',name:'Controller',body:control30,handle:handle30})

