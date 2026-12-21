
'use strict';
const serviceNode=document.querySelector('#local4');
const service4=JSON.parse(serviceNode?.textContent||'null');
let busy4=false,queued4='',failure4='',expired4=false;
// The workspace as this page last had it from the server. A save that meets someone else's is merged against it (dist/merge49.js).
let base4=service4?.data,newest4=0;
// The worker answers 401 once a session ends. Unsaved work stays queued and is sent after signing in again in another tab.
function ended4(){if(!expired4){expired4=true;render()}}
function watch4(){
 if(!service4)return;
 serviceNode.textContent='null';
 window.addEventListener('beforeunload',e=>{if(busy4||failure4||queued4){e.preventDefault();e.returnValue=true}});
 window.setInterval(async()=>{
  if(expired4){
   try{
    const response=await fetch('/version',{cache:'no-store',headers:{'X-Meridian':service4.session}});
    if(!response.ok)return;
    expired4=false;render();toast('Signed in again');push4()
   }catch{}
   return
  }
  if(busy4||failure4||queued4||panel.open||document.activeElement?.id==="say5")return;
  try{
   const response=await fetch('/version',{cache:'no-store',headers:{'X-Meridian':service4.session}});
   if(response.status===401)return ended4();
   if(!response.ok)throw Error();
   const meta=await response.json();
   if(busy4||failure4||panel.open||document.activeElement?.id==="say5")return;
   if(service4.version!==meta.version)await refresh4('Background changes loaded');
   if(service4.status!==meta.status){service4.status=meta.status;if(page===7)render()}
  }catch{toast('Local worker unavailable. Reconnect before editing.')}
 },5000)
}
const idle4=()=>!busy4&&!queued4&&!failure4&&!panel.open&&document.activeElement?.id!=="say5";
const get4=async()=>{const res=await fetch('/state',{cache:'no-store',headers:{'X-Meridian':service4.session}});if(res.status===401)return null;if(!res.ok)throw Error();return res.json()};
// Loads what the server holds, unless the person is in the middle of something.
async function refresh4(message){
 const state=await get4();
 if(!state)return ended4();
 const next=await fill10(decodeBook(state.data));
 if(!idle4()||state.version<=service4.version||state.version<newest4)return;
 book=next;base4=state.data;service4.version=state.version;bindSpace(book.active);remember39();
 if(page===8&&!selectedPage())page=7;
 render();if(message)toast(message)
}
const post4=(data,version)=>fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session,'If-Match':String(version)},body:data});
async function push4(){
 if(busy4||failure4||expired4)return;
 busy4=true;let merged=false;
 try{
  while(queued4){
   const data=queued4;queued4='';
   let response=await post4(data,service4.version),version=null;
   // Someone saved first. This page keeps showing what it had, so its next save is merged too, until refresh4 catches it up.
   for(let n=0;response.status===409&&n<30;n++){
    if(n)await new Promise(r=>setTimeout(r,Math.random()*40*n));
    const state=await get4();if(!state){queued4||=data;return ended4()}
    const {book:next,clashes}=merge49(decodeBook(base4),decodeBook(data),decodeBook(state.data));
    if(clashes.length)throw Object.assign(Error(),{refused:clashText49(clashes)});
    version=state.version;response=await post4(encodeBook(next),version)
   }
   if(response.status===401){queued4||=data;return ended4()}
   if(response.status===403){
    const reason=(await response.json().catch(()=>null))?.reason;
    if(reason)throw Object.assign(Error(),{refused:'Not saved. '+reason+' Reload to discard these changes.'})
   }
   if(response.status===409)throw Object.assign(Error(),{refused:'Not saved. Other people were saving the whole time. Export a snapshot, reload and try again.'});
   if(!response.ok)throw Error();
   base4=data;
   newest4=(await response.json()).version;
   if(version===null)service4.version=newest4;else merged=true
  }
 }catch(e){
  failure4=e?.refused||'Not saved. The worker could not be reached. Export a snapshot before reloading.';temporary=true;
  render();toast(failure4)
 }finally{busy4=false}
 if(merged)refresh4('Saved, with changes other people made').catch(()=>{})
}
async function signOut4(){
 if(busy4||queued4||failure4)throw Error('Some changes are not saved yet. Wait for the save, or export a snapshot and reload, before you sign out.');
 const response=await fetch('/sign-out',{method:'POST',headers:{'X-Meridian':service4.session}});
 if(!response.ok&&response.status!==401)throw Error('Could not sign out. Try again.');
 location.reload()
}
// Who the app acts as. With a login linked to a team member that person is fixed; otherwise the demo profile picker decides.
// The worker checks every save as well, so this keeps the screen honest rather than being the control.
function me4(){
 const person=service4?.access?.person,i=person?team.indexOf(person):-1;
 return i<0?null:i
}
function actAs(i){
 const me=me4();
 if(me!==null&&i!==me)throw Error('This step belongs to '+team[i]+'. They need to sign in to do it.');
 db.actor=i
}
