
'use strict';
function property28(r){
 const f=r.fields,cost=sum9([f.price,f.fees,f.works]),sold=!!f.sold;
 if(!dateOK(f.start)||cost<=0||Math.min(f.price,f.fees,f.works,f.residual,f.sale,f.selling)<0||f.residual>cost||f.life>600)throw Error('Check non-negative amounts, service date, residual and useful life (0–600 months).');
 if(sold&&(!dateOK(f.sold)||f.sold<f.start||!f.sale)||!sold&&(f.sale||f.selling))throw Error('Check sale price and disposal date.');
 const months=sold?distance27(f.start,f.sold)+1:Math.max(1,f.life);
 if(months>600)throw Error('Use a period within 600 months.');
 let total=0;
 return Array.from({length:months},(_,i)=>{
  const p=p27(f.start,i),exit=sold&&i===months-1,prev=total;
  total=f.life?prorate27(cost-f.residual,Math.min(i+1,f.life),f.life):0;
  const carrying=cost-total,net=exit?f.sale-f.selling:0,profit=exit?net-carrying:0;
  return {p,carrying,profit,exit,cells:[i?cost-prev:0,i?0:cost,total-prev,exit?carrying:0,net,profit,exit?0:carrying]}
 })
}
schemas27.asset={name:'Property & fixed assets',singular:'Asset',fields:[field27('start','Available for use','date'),gb27('price','Acquisition price'),gb27('fees','Capitalised fees','0'),gb27('works','Initial improvements','0'),gb27('residual','Residual value','0'),field27('life','Straight-line months · zero for no depreciation','integer','0'),field27('sold','Disposal date · YYYY-MM-DD or empty'),gb27('sale','Gross sale proceeds','0'),gb27('selling','Selling costs','0')],columns:['Opening','Investment','Depreciation','Derecognised','Net proceeds','Gain / loss','Closing value'],calc:property28,help:'Cost model with a full charge in the acquisition and disposal months. No revaluations. For non-depreciating property use zero life. Enter capitalised amounts per your policy.',
 sample:p=>({name:'Canal Street warehouse',ref:'LAB-WH-08',basis:'Illustrative completion statement and legal fees',fields:{start:p27(p,-12)+'-01',price:100000000,fees:2000000,works:3000000,life:0,residual:0,sold:p+'-15',sale:125000000,selling:2250000}})};
reg27('asset','X28','Assets')

