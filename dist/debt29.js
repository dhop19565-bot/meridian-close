
'use strict';
function debt29(r){
 const f=r.fields,n=distance27(f.start,f.end)+1,quotes=new Map();
 if(!dateOK(f.start)||!dateOK(f.end)||f.end<f.start||n>600||f.principal<=0||!['360','365'].includes(f.days)||f.bps>100000)throw Error('Check the principal, dates and annual rate. Maximum term is 600 months.');
 for(const line of f.quotes.split('\n').filter(s=>s.trim())){
  const [p,v,...rest]=line.trim().split(',');
  if(!dateOK(p+'-01')||quotes.has(p)||p<f.start.slice(0,7)||p>f.end.slice(0,7)||rest.length||!v?.trim())throw Error('Supply one signed valuation per month inside the term.');
  quotes.set(p,money10(v))
 }
 return Array.from({length:n},(_,i)=>{
  const p=p27(f.start,i),days=dayNo(lastDate(p)<f.end?lastDate(p):f.end)-dayNo(i?p+'-01':f.start)+1;
  const interest=prorate27(f.principal,f.bps*days,10000*Number(f.days));
  const before=i?quotes.get(p27(p,-1)):f.opening,after=quotes.get(p);
  return {p,interest,cells:[String(days),f.principal,before??'—',after??'—',before==null||after==null?'—':sum9([after,-before]),interest]}
 })
}
schemas27.facility={name:'Debt & derivatives',singular:'Facility',fields:[field27('start','First interest day','date'),field27('end','Last interest day','date'),gb27('principal','Outstanding debt'),field27('bps','Annual rate in basis points','integer','500'),field27('days','Day count',{'365':'ACT/365','360':'ACT/360'},'365'),gb27('opening','Signed opening derivative value','0'),field27('quotes','Month-end derivative values · YYYY-MM,signed pounds per line','area')],columns:['Days','Principal','Opening FV','Closing FV','Movement','Interest'],calc:debt29,help:'Fixed principal and rate. Both dates count. Enter signed monthly fair values from your valuation report. A dash means a quote is missing, so no change is inferred.',
 sample:p=>({name:'Riverside facility',ref:'LAB-D01',basis:'Illustrative loan and swap statement',fields:{start:p27(p,-1)+'-01',end:lastDate(p),principal:500000000,bps:525,days:'365',opening:-5200000,quotes:p27(p,-1)+',-62000\n'+p+',-49500'}})};
reg27('facility','X29','Debt & derivatives')

