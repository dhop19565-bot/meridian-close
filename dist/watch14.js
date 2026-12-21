
'use strict';
let watch14=null;
function active14(w=watch14){
 return !!w&&w===watch14&&w.db===db&&w.period===db.period&&w.actor===db.actor&&w.entity===entity
}
function stop14(){
 if(watch14?.timer)clearInterval(watch14.timer);
 watch14=null
}
function bar14(){
 const w=watch14;
 if(!active14(w))return `<div class="pair bar14"><div><strong>Workbook monitoring</strong><small>Check linked filenames in a local folder while this tab stays open.</small></div>${glb('Watch folder','Watch','','link')}</div>`;
 return `<div class="pair bar14"><div><strong>${esc(w.dir.name)} · ${w.updates.length} changes</strong><small>${esc(w.status)}</small></div><div class="tools">${glb('Review changes','Results','','link')}${glb('Check now','Check14','','link')}${glb('Stop','Stop14','','link')}</div></div>`
}
function result14(){
 if(!active14())throw Error('Select the folder again for this period and profile.');
 const w=watch14;
 show('Workbook monitoring',`<div class="wp9"><h2>${esc(w.dir.name)}</h2><p>${esc(w.status)}</p>${w.updates.map((v,i)=>`<div class="box"><strong>${esc(v.name)} · ${esc(entities[v.task.entity])} · ${v.task.code}</strong>${tie9(v.task,v.value,'Proposed')}${v.task.phase>=2?b('Open task to reopen','open:'+v.task.id,'right','link'):glb('Preview ranges','Read14:'+i,'right','link')}</div>`).join('')}${w.warnings.map(x=>`<p class="warn">${esc(x)}</p>`).join('')}<p>Originals and balances stay unchanged until you review the workbook and save its mapping. Confirm the month inside the file.</p></div>`)
}
async function poll14(w){
 if(!active14(w)){if(watch14===w)stop14();return}
 if(w.busy)return;
 w.busy=true;
 const tasks=scoped().filter(t=>t.owner===w.actor&&t.map9&&t.files?.length);
 const changes=[],warnings=[];
 try{
  for(const t of tasks){
   if(!active14(w))return;
   const name=t.files.at(-1).name;
   try{
    if(t.map9.period!==w.period)throw Error('Stale period mapping.');
    if(month().tasks.some(r=>r!==t&&r.map9&&r.files?.at(-1)?.name===name))throw Error('Ambiguous filename. Update individually.');
    const handle=await w.dir.getFileHandle(name),file=await handle.getFile();
    if(file.size>20e6)throw Error('Larger than 20 MB.');
    const bytes=new Uint8Array(await file.arrayBuffer());
    let duplicate=false;
    for(const old of t.files)if(old.size===file.size&&same10(await original(old),bytes)){duplicate=true;break}
    if(duplicate)continue;
    const result=await readTerms9(await workbook(bytes.buffer),t.map9.terms);
    changes.push({name,task:t,handle,value:result.value,size:file.size,mtime:file.lastModified,proof:t.proof})
   }catch(e){warnings.push(name+' · '+(e.name==='NotFoundError'?'File missing':e.message))}
  }
  if(!active14(w))return;
  if(changes.length>w.updates.length)toast('Excel changes ready in Workpapers');
  w.updates=changes;w.warnings=warnings;
  w.status=`${tasks.length} mappings · ${warnings.length} warnings · Checked ${new Date().toLocaleTimeString('en-GB')} · Every minute`;
  if(page===12&&$('#watch14'))$('#watch14').innerHTML=bar14()
 }finally{w.busy=false}
}
async function handle14(a,x){
 if(a==='glWatch'){
  if(!scoped().some(t=>t.owner===db.actor&&t.map9))throw Error('Link an Excel workbook as preparer first.');
  if(typeof window==='undefined'||!window.showDirectoryPicker)throw Error('Use a desktop browser with folder access or choose Refresh files.');
  const w={db,period:db.period,actor:db.actor,entity,updates:[],warnings:[],status:'Checking folder…'};
  try{w.dir=await window.showDirectoryPicker({mode:'read'})}catch(e){if(e.name==='AbortError')return;throw e}
  stop14();watch14=w;w.timer=setInterval(()=>{if(!panel.open)poll14(w).catch(error)},60000);
  await poll14(w);if(active14(w))result14();return
 }
 if(a==='glStop14'){stop14();render();return}
 if(!active14())throw Error('Choose a folder again.');
 if(a==='glResults')return result14();
 if(a==='glCheck14'){await poll14(watch14);return result14()}
 const w=watch14,r=w.updates[+x],file=await r.handle.getFile();
 if(!active14(w)||!panel.open||r.proof!==r.task.proof||file.size!==r.size||file.lastModified!==r.mtime)throw Error('File or task changed. Check the folder again.');
 open9(r.task.id);await load9(r.task,file);
 if(current9(draft9))await preview9(draft9)
}

