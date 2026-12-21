
'use strict';
function setup34(){
 const count=scope16().filter(e=>rows16(db,e,db.period).length).length;
 const steps=[['Set responsibilities',team.length+' people','settings'],['Load the monthly GL',count+' of '+scope16().length+' companies','glImport'],['Review the close',scoped().length+' tasks','nav:0'],['Map supporting Excel files',scoped().filter(t=>t.map9).length+' mappings','nav:12'],['Configure monitors',(db.monitors30||[]).length+' rules','deskGo:X30'],['Build custom workflows',studio().rules.length+' workflows','nav:7'],['Configure reports',(db.reports33||[]).length+' saved','deskGo:X33']];
 return `<div class="intro9 pair"><div><strong>${esc(db.label)} · Workspace setup</strong><p>Local prototype for fictional data. Each workspace keeps its own close calendar, ledger and settings.</p></div><div class="tools">${service4?.access?'':btn15('Create workspace','X34New','plus','primary')}${btn15('Access','Go:Access','people')}</div></div><section class="surface">${steps.map(([label,status,cmd],i)=>`<div class="row24 pair"><div><strong>${i+1}. ${esc(label)}</strong><p>${esc(status)}</p></div>${b('Open',cmd,'right','link')}</div>`).join('')}</section>`
}
function handle34(a){
 if(service4?.access)throw Error('Only available in unrestricted local mode.');
 if(a==='New')return show('Workspace setup',`<div class="wp9"><h2>Start a separate close</h2>${input('name34','Workspace','')}${input('month34','First month',db.period,'type="month"')}${area('companies34','Companies · one per line','')}${area('people34','At least two people · lead last','')}${pick4('tasks34','Checklist',{property:'Property template',blank:'Blank'},'property')}${pick4('copy34','Monitor and report templates',{no:'Start fresh',yes:'Copy definitions from this workspace'},'no')}<p>Copying includes names, account codes and filter text. Check them for client information. Monitors start paused and assigned to the new lead. Transactions, evidence and budgets stay behind.</p>${btn15('Create workspace','X34Create','check','primary')}</div>`);
 if(a!=='Create')return;
 const w=createSpace(val('name34'),val('month34'),val('companies34'),val('people34'),val('tasks34')==='blank');
 if(book.spaces.some(s=>norm16(s.label)===norm16(w.label)))throw Error('Choose a new workspace name.');
 if(val('copy34')==='yes'){
  w.monitors30=(db.monitors30||[]).map(({name,type,min,prefix,term})=>({name,type,min,prefix,term,active:false,id:id4(),owner:w.lead}));
  w.reports33=(db.reports33||[]).map(({name,op,dim,on,filter,a,b})=>({name,op,dim,on,filter,a,b,id:id4(),budgets:[]}))
 }
 studioFor(w);book.spaces.push(w);goSpace(book.spaces.length-1);go25('X34')
}
modules16.push({id:'X34',name:'Workspace setup',body:setup34,handle:handle34})

