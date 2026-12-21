
'use strict';
const serviceNode=document.querySelector('#local4');
const service4=JSON.parse(serviceNode?.textContent||'null');
let busy4=false,queued4='',failure4=false;
function watch4(){
 if(!service4)return;
 serviceNode.textContent='null';
 window.addEventListener('beforeunload',e=>{if(busy4||failure4){e.preventDefault();e.returnValue=true}});
 window.setInterval(async()=>{
  if(busy4||failure4||queued4||panel.open||document.activeElement?.id==="say5")return;
  try{
   const response=await fetch('/version',{cache:'no-store',headers:{'X-Meridian':service4.session}});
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
 if(busy4||failure4)return;
 busy4=true;
 try{
  while(queued4){
   const data=queued4;queued4='';
   const response=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session,'If-Match':String(service4.version)},body:data});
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

