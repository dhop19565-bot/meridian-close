
'use strict';
const serviceNode=document.querySelector('#local4');
const service4=JSON.parse(serviceNode?.textContent||'null');
let busy4=false,queued4='',failure4=false,expired4=false;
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
   if(service4.version!==meta.version){
    const res=await fetch('/state',{cache:'no-store',headers:{'X-Meridian':service4.session}});
    if(!res.ok)throw Error();const state=await res.json();
    if(busy4||failure4||panel.open||document.activeElement?.id==="say5"||state.version<=service4.version)return;
    book=decodeBook(state.data);service4.version=state.version;bindSpace(book.active);
    if(page===8&&!selectedPage())page=7;
    render();toast('Background changes loaded')
   }
   if(service4.status!==meta.status){service4.status=meta.status;if(page===7)render()}
  }catch{toast('Local worker unavailable. Reconnect before editing.')}
 },5000)
}
async function push4(){
 if(busy4||failure4||expired4)return;
 busy4=true;
 try{
  while(queued4){
   const data=queued4;queued4='';
   const response=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session,'If-Match':String(service4.version)},body:data});
   if(response.status===401){queued4||=data;return ended4()}
   if(response.status===403){
    const reason=(await response.json().catch(()=>null))?.reason;
    if(reason)throw Object.assign(Error(),{refused:'Not saved. '+reason+' Reload to discard these changes.'})
   }
   if(!response.ok)throw Error();
   service4.version=(await response.json()).version
  }
 }catch(e){
  failure4=true;temporary=true;
  render();toast(e?.refused||'Save conflict. Export a snapshot before reloading.')
 }finally{busy4=false}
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
