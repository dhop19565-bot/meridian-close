
'use strict';
async function sync21(){
 const w=db,period=db.period,id=studio().id;
 if(!service4?.gl21)throw Error('Configure the Dynamics GL connection in the local worker first.');
 show('GL refresh',`<p id="pending21">Reading posted transactions for ${esc(period)}. This can take a moment.</p>`);
 const node=$('#pending21');
 const response=await fetch('/ledger',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session},body:JSON.stringify({workspace:id,period})});
 if(w!==db||period!==db.period||!panel.open||node!==$('#pending21'))return;
 if(!response.ok)throw Error('Refresh failed. Check workspace, credentials, GBP, date scope and the full posted GL mapping.');
 const input=await response.json();
 if(input.length<=1)throw Error('No posted lines returned for this month.');
 const grid=grid10(input);
 const t=input10={w,file:{name:'Dynamics GL '+period},input,grid,map:suggest10(grid.header),fallback:-1};
 const groups=stage10(w,grid,t.map);
 if(groups.some(g=>g.p!==period||g.net))throw Error('Incomplete or unbalanced extract. Check the Dynamics filter. No data changed.');
 preview10(true)
}

