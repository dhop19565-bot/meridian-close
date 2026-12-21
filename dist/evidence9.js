
'use strict';
function letters9(n){
 if(n<1||n>16384)throw Error('The mapping extends beyond Excel column XFD. Choose a new column.');
 let s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s
}
function bounds9(ref,offset=0){
 const parts=String(ref).trim().toUpperCase().split(':');
 if(parts.length>2)throw Error('Use one cell or a rectangle, for example B5:B10.');
 const points=parts.map(a=>{
  const m=/^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/.exec(a.trim());
  if(!m||+m[2]>1048576)throw Error('Enter a valid cell or range, for example B5:B10.');
  const x=[...m[1]].reduce((sum,c)=>sum*26+c.charCodeAt(0)-64,0)+offset;
  return {x,y:+m[2],name:letters9(x)+m[2]}
 });
 const a=points[0],z=points.at(-1);
 if(a.x>z.x||a.y>z.y)throw Error('Enter the top left cell first.');
 return {a,z,ref:points.map(c=>c.name).join(':')}
}
function advance9(map,p){
 const diff=(+p.slice(0,4)-Number(map.period.slice(0,4)))*12+Number(p.slice(5))-Number(map.period.slice(5));
 return {period:p,terms:map.terms.map(t=>{
  try{return {...t,ref:bounds9(t.ref,t.step==='right'?diff:0).ref}}
  catch{return {...t,ref:''}}
 })}
}
function sum9(list){
 let n=0;
 for(const v of list){n+=v;if(!Number.isSafeInteger(n)||Math.abs(n)>9999999999999)throw Error('Balance exceeds the supported GBP range.')}
 return n
}
async function readTerms9(wb,terms){
 if(!terms.length||terms.length>10)throw Error('Choose 1 to 10 ranges.');
 const used=new Set(),lines=[];
 for(const t of terms){
  const ix=wb.sheets.findIndex(s=>s.name===t.sheet);
  if(ix<0||![1,-1].includes(t.sign)||!['fixed','right'].includes(t.step))throw Error('Check each sheet, sign and roll-forward choice.');
  const {a,z,ref}=bounds9(t.ref);
  if((z.x-a.x+1)*(z.y-a.y+1)+used.size>500)throw Error('Use up to 500 cells in total. For larger schedules link a subtotal.');
  const cells=[];
  for(let y=a.y;y<=z.y;y++)for(let x=a.x;x<=z.x;x++){
   const r=letters9(x)+y,key=ix+':'+r;
   if(used.has(key))throw Error(t.sheet+'!'+r+' is counted twice. Remove the overlap.');
   used.add(key);
   try{cells.push(await wb.cell(ix,r))}catch(e){throw Error(t.sheet+'!'+r+' · '+e.message)}
  }
  lines.push({...t,ref,cells,value:t.sign*sum9(cells.map(c=>c.value))})
 }
 return {lines,value:sum9(lines.map(l=>l.value)),count:used.size,formulas:lines.reduce((n,l)=>n+l.cells.filter(c=>c.formula).length,0)}
}
function canLink9(w,t){
 if(!t?.code||t.pp||w.actor!==t.owner||t.phase>=2||!w.months[w.period].tasks.includes(t))throw Error('Open an editable reconciliation as its preparer.')
}
function putFile9(w,t,f,result){
 canLink9(w,t);
 if(t.link9||f.period!==w.period||f.by!==w.actor)throw Error('Check the period, preparer and existing link.');
 const terms=result.lines.map(({sheet,ref,step,sign})=>({sheet,ref,step,sign}));
 const version=1+(t.files||[]).filter(a=>!a.carried).length;
 const proof=f.name+' · v'+version+' · '+terms.map(a=>(a.sign<0?'− ':'+ ')+a.sheet+'!'+a.ref).join(' ');
 const entry={...f,ledger9:t.gl,proof,sheet:terms[0].sheet,ref:terms[0].ref+(terms.length>1?' and '+(terms.length-1)+' more':''),value:result.value,detail9:result};
 t.activeFile=null;t.map9=null;
 saveEvidence(w.months[w.period],t,w.actor,t.gl,result.value,proof);
 (t.files??=[]).push(entry);t.activeFile=f.id;t.mapping=null;t.map9={period:w.period,terms};
 note(w.months[w.period],t,w.actor,'Verified workbook · '+proof+' · '+gbp(result.value)+' · '+result.formulas+' saved formula results')
}
function appData9(w,t,link,p=w.period){
 const pg=w.studio?.pages.find(x=>x.id===link.app&&x.app8&&x.review);
 const field=pg?.columns.find(c=>c.type==='money'&&c.key===link.field);
 if(!field||![1,-1].includes(link.sign))throw Error('Choose a money field in an app with approvals.');
 const rows=pg.rows.filter(r=>r.period===p&&r.entity===t.entity).map(r=>{
  let value=null;
  if(r.status==='approved')try{value=link.sign*pennies(r.values[field.key])}catch{}
  return {id:r.id,label:r.values[pg.columns[0].key]||'Untitled',status:r.status,by:r.status==='approved'?w.people[r.reviewer]:'',at:r.at,revision:r.log?.length,value}
 });
 const approved=rows.filter(r=>r.value!=null);
 let value=null,issue='';
 if(approved.length)try{value=sum9(approved.map(r=>r.value))}catch(e){issue=e.message}
 return {app:pg.name,field:field.name,sign:link.sign,rows,value,issue,missing:rows.length-approved.length}
}
function syncLink9(w,t,p=w.period,force=false){
 const m=w.months[p],v=appData9(w,t,t.link9,p);
 if(!force&&JSON.stringify(t.versions9?.at(-1)?.data)===JSON.stringify(v))return;
 if(t.phase>=2)invalidate(m,t,'Linked records changed');
 const n=(t.versions9?.length||0)+1;
 (t.versions9??=[]).push({data:v,at:new Date().toISOString(),n,p,company:w.companies[t.entity],code:t.code,gl:t.gl});
 t.source=v.value;t.pending9=!!v.missing||v.value==null;
 t.proof=v.app+' · '+v.field+' · '+(v.sign===1?'as entered':'reversed')+' · v'+n;
 if(!t.phase)t.phase=1;
 note(m,t,'Meridian',t.proof+' · '+gbp(t.source)+' · '+v.missing+' unresolved');
 automate(m)
}
function linkApp9(w,t,link){
 canLink9(w,t);appData9(w,t,link);
 t.activeFile=null;t.link9={...link};t.map9=null;t.mapping=null;t.hold=false;
 note(w.months[w.period],t,w.actor,'Linked app workpaper');
 syncLink9(w,t,w.period,true)
}
function detach9(w,t){
 canLink9(w,t);
 t.link9=null;t.activeFile=null;t.mapping=null;t.map9=null;t.pending9=false;
 t.source=null;t.proof='';t.hold=true;
 note(w.months[w.period],t,w.actor,'Removed workpaper link and cleared support. Previous versions retained.')
}

