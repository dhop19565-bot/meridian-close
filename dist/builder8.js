
'use strict';
let design8=null,stage8=0,appFilter8='',busy8=false;
const ab8=(label,cmd,icon='',style='')=>b(label,'ab'+cmd,icon,style);
const activeApp8=()=>page===8&&selectedPage()?.app8;
const kinds8={text:'Text',date:'Date',number:'Number',money:'Amount (£)',choice:'Dropdown',formula:'Calculation (£)'};
const fieldType8=c=>c.calc?'formula':c.type;
const moneyList8=(pg,n=pg.columns.length)=>Object.fromEntries(pg.columns.slice(0,n).filter(c=>c.type==='money').map(c=>[c.key,c.name]));
function apps8(){
 return `<div class="pair toolbar"><h2>Your apps</h2><small>${studio().pages.length} in this workspace</small></div>
 <div class="tiles8">${studio().pages.map(pg=>{
  const rows=scope4(pg.rows),waiting=rows.filter(v=>v.status==='submitted').length;
  return `<button class="tile8" data-do="scPage:${pg.id}"><div class="pair"><i>${ic(templates8[pg.template]?.icon||'grid')}</i>${ic('right')}</div><strong>${esc(pg.name)}</strong><small>${rows.length} records · ${pg.columns.length} fields${waiting?' · '+waiting+' in review':''}</small></button>`
 }).join('')}</div>
 <div class="pair toolbar"><h2>Start from a template</h2></div><div class="tiles8">${Object.entries(templates8).map(([k,t])=>`<button class="tile8 add8" data-do="abTemplate:${k}"><div class="pair"><i>${ic(t.icon)}</i>${ic('plus')}</div><strong>${esc(k==='blank'?'Start from scratch':t.name)}</strong><small>${esc(t.desc)}</small></button>`).join('')}</div>`
}
function choose8(){
 show('App builder',`<h2>What do you want to track?</h2><p>Use a starting point or design your own form. All fields and calculations are editable before you start recording data.</p>`+Object.entries(templates8).map(([k,t])=>`<button class="choice7" data-do="abTemplate:${k}">${ic(t.icon)}<span><strong>${esc(k==='blank'?'Start from scratch':t.name)}</strong><small>${esc(t.desc)}</small></span>${ic('right')}</button>`).join(''))
}
function freeze8(){
 const s=studio(),prior=s.pages.find(p=>p.id===design8.id);
 return !!(prior&&(prior.rows.length||Object.values(db.months).some(m=>m.tasks.some(t=>t.link9?.app===prior.id))||s.rules.some(r=>r.source===prior.id||JSON.stringify(r).includes('"target":"'+prior.id+'"'))))
}
function take8(){
 const d=design8;
 if(stage8===0){
  d.name=val('appName8').trim();
  if(!freeze8())d.columns.forEach((c,i)=>{
   const type=val('type8'+i);
   c.name=val('label8'+i).trim();
   if(type!==fieldType8(c)){
    delete c.calc;delete c.choices;
    c.type=type==='formula'?'money':type;
    if(type==='formula')c.calc=terms8(i);
    if(type==='choice')c.choices=['Planned','Complete']
   }else if(type==='formula')c.calc=c.calc.map((_,j)=>({key:val('ref8'+i+'_'+j),sign:Number(val('sign8'+i+'_'+j))}));
   else if(type==='choice')c.choices=val('items8'+i).split(',').map(v=>v.trim()).filter(Boolean);
   c.required=i===0||!!c.calc||!!$('#req8'+i)?.checked
  })
 }else if(stage8===1){
  d.metrics=[0,1,2].map(i=>val('metric8'+i)).filter(Boolean);d.metric=d.metrics[0]||'';d.group=val('group8')
 }else{
  d.review=val('review8')==='yes';d.owner=Number(val('prep8'));d.reviewer=Number(val('rev8'))
 }
}
function terms8(i){
 const keys=Object.keys(moneyList8(design8,i));return [{key:keys[0]||'',sign:1},{key:keys[1]||'',sign:-1}]
}
function editField8(c,i,locked){
 const types=i===0?{text:'Text label'}:kinds8;
 if(locked)return `<div class="fixed8"><strong>${esc(c.name)}</strong><small>${esc(c.calc?formula8(design8,c):kinds8[c.type])}</small></div>`;
 return `<div class="field8"><div class="cols">${input('label8'+i,'Field '+(i+1),c.name,'maxlength="48"')}${pick4('type8'+i,'Type',types,fieldType8(c))}</div>
 ${c.type==='choice'?input('items8'+i,'Options separated by commas',c.choices.join(', ')):''}
 ${c.calc?`<div class="math8">${c.calc.map((t,j)=>`<div>${pick4('sign8'+i+'_'+j,'Operation',{'1':'＋ Add','-1':'− Subtract'},t.sign)}${pick4('ref8'+i+'_'+j,'Amount',{'':'Select field',...moneyList8(design8,i)},t.key)}${c.calc.length>2?ab8('Remove','DropTerm:'+i+'|'+j,'','link'):''}</div>`).join('')}${ab8('Add amount','Term:'+i,'plus','link')}</div>`:''}
 ${i===0?'<small>Appears as the record name throughout Meridian.</small>':`<div class="pair">${c.calc?'<small>Calculated from earlier GBP amounts</small>':`<label><input id="req8${i}" type="checkbox" ${c.required?'checked':''}> Required</label>`}${ab8('Remove field','Drop:'+i,'','link')}</div>`}</div>`
}
function designer8(focus=''){
 const d=design8,locked=freeze8(),existing=studio().pages.some(p=>p.id===d.id);
 const headings=['Form fields','Dashboard','Review'];
 const selectors=headings.map((v,i)=>`<button data-do="abStage:${i}" class="${i===stage8?'active':''}">${i+1}. ${v}</button>`).join('');
 let body='';
 if(stage8===0)body=input('appName8','App name',d.name,'maxlength="50"')+(locked?'<p>Fields are locked because this app has records or rules. Duplicate the design to change the structure.</p>':'<p>Use a dropdown for a list of options. A calculation can add or subtract earlier GBP fields.</p>')+d.columns.map((c,i)=>editField8(c,i,locked)).join('')+(locked?ab8('Duplicate design','Copy','grid'):ab8('Add a field','Add','plus')+ab8('Add calculation','Calc','plus','plain'));
 if(stage8===1)body=`<h2>What should the dashboard show?</h2><p>The first total also supplies the default amount to automations.</p>
 ${[0,1,2].map(i=>pick4('metric8'+i,['Main total','Second total','Third total'][i],{'':'No total',...moneyList8(d)},d.metrics[i]||'',i===0&&locked?'disabled':'')).join('')}
 ${pick4('group8','Break down by',{entity:'Company',status:'Review status',...Object.fromEntries(d.columns.filter(c=>c.type==='choice').map(c=>[c.key,c.name]))},d.group)}
 <div class="box"><h3>Form preview</h3>${d.columns.map(c=>`<div class="fixed8"><strong>${esc(c.name)}</strong><small>${esc(c.calc?formula8(d,c):kinds8[c.type])}</small></div>`).join('')}</div>`;
 if(stage8===2)body=`<h2>Who signs off?</h2>${pick4('review8','Process',{yes:'Prepare and submit for review',no:'Save without review'},d.review?'yes':'no')}
 <div id="roles8" ${d.review?'':'hidden'}>${pick4('prep8','Preparer',team,d.owner)}${pick4('rev8','Reviewer',team,d.reviewer)}<p>Submitted records appear on the reviewer's overview. Returned records go back to the preparer with a reason.</p></div>
 <div class="box"><h3>${esc(d.name)}</h3><p>${d.columns.length} fields · ${d.columns.filter(c=>c.calc).length} calculations</p><small>${d.metrics.length?d.metrics.map(k=>esc(fieldName8(d,k))).join(' · '):'Record count'}</small></div>
 <p>${existing?'Review settings apply to new records. Existing records keep their process and assignments.':'You can link workflows after creating your app.'} Profile access is simulated.</p>`;
 show('App builder',`<div class="tabs steps8">${selectors}</div>${body}<div class="tools save4">${stage8?ab8('Back','Stage:'+(stage8-1)):''}${stage8<2?ab8('Next · '+headings[stage8+1],'Stage:'+(stage8+1),'right','primary'):ab8(existing?'Save changes':'Create app','Build','check','primary')}</div>`);
 if(focus)$('#'+focus)?.scrollIntoView?.({block:'center'})
}
function config8(a,x){
 const s=studio();
 if(a==='abNew')return choose8();
 if(a==='abTemplate'||a==='abDesign'){
  design8=a==='abDesign'?structuredClone({...selectedPage(),rows:[]}):schema8(db,x);
  if(a==='abTemplate')design8.name=freeName8(design8.name);
  stage8=0;return designer8()
 }
 take8();const d=design8,i=+x;
 if(a==='abCopy'){
  design8={...structuredClone(d),id:id4(),name:freeName8(d.name.slice(0,40)+' copy'),revision:1,rows:[]};stage8=0;return designer8()
 }
 if(a==='abAdd'||a==='abCalc'){
  const c=field4(a==='abCalc'?'Total':'',a==='abCalc'?'money':'text');
  if(d.columns.length>=24)throw Error('Use up to 24 fields.');
  if(a==='abCalc'){c.calc=terms8(d.columns.length);c.required=true}
  d.columns.push(c);return designer8('label8'+(d.columns.length-1))
 }
 if(a==='abTerm'||a==='abDropTerm'){
  const [idx,j]=x.split('|'),terms=d.columns[idx].calc;
  if(a==='abTerm')terms.push({key:'',sign:-1});else terms.splice(+j,1);
  return designer8('label8'+idx)
 }
 if(a==='abDrop')d.columns.splice(i,1);
 if(stage8===0){
  const keys=Object.keys(moneyList8(d));d.metrics=d.metrics.filter(k=>keys.includes(k));d.metric=d.metrics[0]||'';
  if(!['entity','status'].includes(d.group)&&!d.columns.some(c=>c.type==='choice'&&c.key===d.group))d.group='entity'
 }
 if(a==='abBuild'||a==='abStage'&&i>stage8){
  if(s.pages.some(pg=>pg.id!==d.id&&pg.name.toLowerCase()===d.name.toLowerCase()))throw Error('Choose a unique app name.');
  checkSchema8(db,d)
 }
 if(a==='abStage')stage8=i;
 if(a==='abBuild'){
  const prior=s.pages.find(pg=>pg.id===d.id);
  if(prior&&!d.review&&Object.values(db.months).some(m=>m.tasks.some(t=>t.link9?.app===d.id)))throw Error('Keep approvals enabled while this app supports a workpaper.');
  if(prior)Object.assign(prior,{...structuredClone(d),rows:prior.rows,revision:prior.revision+1});
  else s.pages.push(structuredClone(d));
  note(month(),null,db.actor,(prior?'Updated ':'Created ')+d.name);
  page=8;custom=d.id;entity=-1;search4=appFilter8='';return finish(prior?'App updated':'App created')
 }
 designer8(a==='abType'?'label8'+x:'')
}
function freeName8(name){
 let candidate=name,j=2;
 while(studio().pages.some(p=>p.name.toLowerCase()===candidate.toLowerCase()))candidate=name.slice(0,43)+' '+j++;
 return candidate
}

