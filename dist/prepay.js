
'use strict';
const dateOK=d=>/^(19|20)\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&iso(new Date(d))===d;
const dayNo=d=>Date.parse(d+'T00:00Z')/86400000;
const lastDate=p=>iso(new Date(Date.parse(nextPeriod(p)+'-01')-86400000));
function unexpired(item,cut){
 if(item.basis==="monthly")return calc16(item,cut.slice(0,7));
 const days=dayNo(item.end)-dayNo(item.start)+1;
 const remaining=Math.max(0,Math.min(days,dayNo(item.end)-dayNo(cut)));
 return Number((BigInt(item.net)*BigInt(remaining)*2n+BigInt(days))/(2n*BigInt(days)))
}
function allocation(item,p){
 const opening=item.posted<p?unexpired(item,iso(new Date(Date.parse(p+'-01')-86400000))):0;
 const closing=unexpired(item,lastDate(p));
 const added=item.posted===p?closing:0;
 return {opening,added,release:opening+added-closing,closing}
}
function ppTotals(list,p){
 const items=list.filter(r=>r.status==='accepted').map(r=>({...r,...allocation(r,p)}));
 const out={items};
 for(const key of ['opening','added','release','closing'])out[key]=items.reduce((n,r)=>n+r[key],0);
 return out
}
// The balance sheet account for prepayments, 1200 unless the workspace sets its own. A schedule already started keeps the account it is on.
const ppCode=w=>w?.ppAccount||1200;
const ppFor=(w,m,e)=>m.tasks.find(t=>t.entity===e&&t.pp)||m.tasks.find(t=>t.entity===e&&t.code===ppCode(w));
const ppPending=t=>!!t.pp?.items.some(r=>r.status==='pending');
const ppKey=r=>[r.vendor,r.invoice].map(s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')).join('|');
function validItem(r){
 if(!r.vendor.trim()||!r.invoice.trim()||!r.voucher.trim()||!/^[1-9]\d{0,9}$/.test(r.expense)||r.expense==='1200')return 'Enter supplier, invoice, posted voucher and original expense account.';
 if(!Number.isSafeInteger(r.net)||r.net<=0||r.net>9999999999999)return 'Enter a positive GBP expense with no more than two decimals.';
 if(!dateOK(r.start)||!dateOK(r.end)||r.start>r.end)return 'Check the service dates, including start and end.';
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.posted))return 'Check the posting period.';
 return ''
}
function ppCheck(t,r,p,space){
 const problem=validItem(r);if(problem)throw Error(problem);
 if(r.expense===String(t.code))throw Error('Use the original expense account, not the prepayment account.');
 if(r.posted!==p&&!(r.posted<p&&p===Object.keys(space.months).sort()[0]&&r.openingEntry))throw Error('Only current expenses can be added. Use an opening item in your first period for existing deferrals.');
 if(r.end<=lastDate(p)&&!(r.openingEntry&&r.end>=p+'-01'))throw Error('No cover remains after month-end. Exclude this expense.');
 if(!r.openingEntry&&unexpired(r,lastDate(p))===0)throw Error('No remaining balance after rounding.');
 const dup=Object.values(space.months).some(m=>m.tasks.some(k=>k.entity===t.entity&&k.pp?.items.some(s=>s.status==='accepted'&&s.uid!==r.uid&&ppKey(s)===ppKey(r))));
 if(dup)throw Error('That supplier and invoice are already included. Open the original entry to correct it.');
}
function ppStamp(t,p,by){
 const pp=t.pp;
 const result=ppTotals(pp.items,p),v=pp.versions.length+1;
 pp.versions.push({p,by,at:new Date().toISOString(),v,review:pp.items.filter(r=>r.status!=='accepted').map(({text,file,...fields})=>({...fields,sourceName:file?.name||'Entered text'})),items:result.items.map(({text,file,...fields})=>({...fields,sourceName:file?.name||'Entered text'}))});
 t.proof='Prepayments '+p+' · v'+v+' · Schedule!J4';
 t.source=result.closing;t.activeFile=null
}
function refreshPP(m,t,p,by,reason){
 if(t.phase>=2)invalidate(m,t,'Prepayment evidence changed');
 if(t.phase===0)t.phase=1;
 ppStamp(t,p,by);
 note(m,t,by,reason+' · '+t.proof+' · '+gbp(t.source));
 automate(m)
}
function carryPP(t,p){
 const items=t.pp.items.filter(r=>r.status==='accepted'&&r.end>=p+'-01').map(r=>structuredClone(r));
 return {items,versions:[]}
}
function rolledEvidence(t,p){
 if(t.items26)t.items26=structuredClone(t.items26.filter(r=>!r.closed));
 if(t.map9)t.map9=advance9(t.map9,p);
 if(t.link9){t.link9={...t.link9};t.pending9=true}
 if(t.versions9)t.versions9=[];
 if(t.files?.length)t.files=[{...t.files.at(-1),carried:true}];
 t.activeFile=null;
 if(t.pp){
  t.pp=carryPP(t,p);ppStamp(t,p,'Meridian')
 }
 return t
}
function syncLater(space,t,p){
 let source=t;
 for(let date=nextPeriod(p);space.months[date];date=nextPeriod(date)){
  const target=space.months[date],dest=findTask(target,t.id);
  if(!dest||dest.code!==t.code||dest.entity!==t.entity)break;
  const before=dest.pp?.items.filter(r=>r.posted<date)||[],after=carryPP(source,date).items;
  if(JSON.stringify(before)===JSON.stringify(after)&&dest.pp)break;
  const current=dest.pp?.items.filter(r=>r.posted===date)||[];
  dest.pp??={items:[],versions:[]};dest.pp.items=[...after,...current];
  refreshPP(target,dest,date,'Meridian','Refreshed opening schedule after '+p+' changed');
  source=dest
 }
}
function journalLines(t,p){
 const output=[];
 for(const r of ppTotals(t.pp.items,p).items){
  const value=r.added||r.release;if(!value)continue;
  const memo=(r.added?'Defer ':'Release ')+r.vendor+' · '+r.invoice;
  output.push([lastDate(p),entities[t.entity],r.voucher,memo,r.added?t.code:r.expense,amount(value),'0.00'],
              [lastDate(p),entities[t.entity],r.voucher,memo,r.added?r.expense:t.code,'0.00',amount(value)])
 }
 return output
}
// A small two-class multinomial Naive Bayes model scores the words next to date spans.
const dateClasses=[
 ['invoice date due date','payment period terms','payment due by','payment window','statement date','invoice issued on','tax point','settlement deadline','due date issue date','delivery date','order date','discount payment dates','payable from payment','quotation validity expires','invoice date payment date'],
 ['service period','period of cover','insurance cover from','maintenance period','rental period','subscription from','subscription term','annual software licence','annual licence renewal','billing period','coverage dates','services supplied for','policy start expiry','hosting charges for','contract period','supply period','rent for','service dates','licence term','membership term','support agreement','policy period','insurance premium period','coverage from','period covered','charged period','access term']
];
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[];
const dateModel=dateClasses.map(group=>{
 const tokens=words(group.join(' ')),counts=new Map();
 tokens.forEach(t=>counts.set(t,(counts.get(t)||0)+1));return {counts,n:tokens.length}
});
function coverScore(context){
 const [bad,good]=dateModel;
 const scores=words(context).slice(-7).filter(w=>good.counts.has(w)||bad.counts.has(w));
 return scores.reduce((s,w)=>s+Math.log(((good.counts.get(w)||0)+1)*(bad.n+90)/(((bad.counts.get(w)||0)+1)*(good.n+90))),0)
}
const dPattern=/\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-](?:\d{4}|\d{2}(?![\d./-]))|\d{1,2}(?:st|nd|rd|th)?[\s-]+[a-zA-Z]{3,9}[\s,-]+\d{4})\b/gi;
function parseUK(text){
 const parts=text.toLowerCase().replace(/(\d)(st|nd|rd|th)\b/,'$1').split(/[.,/\s-]+/);
 if(parts.length!==3)return '';
 let [d,m,y]=parts;if(d.length===4)[d,y]=[y,d];
 if(y.length===2)y='20'+y;
 if(/[a-z]/.test(m))m=String(1+'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(m.slice(0,3)));
 const date=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0');
 return dateOK(date)?date:''
}
function detectDates(text){
 const candidates=[],dates=[...text.matchAll(dPattern)];
 for(let i=0;i<dates.length-1;i++){
  const a=dates[i],b=dates[i+1],between=text.slice(a.index+a[0].length,b.index);
  if(!/^\s*(?:through|to|until|thru|[-–—]|(?:service |cover |period )?end(?: date)?\s*:?)\s*$/i.test(between))continue;
  const context=text.slice(Math.max(0,a.index-90),a.index).trim().split('\n').at(-1)||'';
  const start=parseUK(a[0]),end=parseUK(b[0]),score=coverScore(context);
  if(start&&end&&start<=end&&score>0.15&&!/due date|payment (terms|period)|settlement date/i.test(context))candidates.push({start,end,context:context+' '+a[0]+between+b[0],score})
 }
 const unique=[...new Map(candidates.map(c=>[c.start+c.end,c])).values()];
 return unique.length===1?unique[0]:{start:'',end:'',context:unique.length?'Multiple service periods. Split or review manually.':'No clear service period. Verify manually.'}
}
function scanText(raw,p){
 const text=raw.replace(/\r/g,'').replace(/[ \t]+/g,' ').trim().slice(0,30000);
 const get=re=>text.match(re)?.[1]?.trim()||'';
 const vendor=get(/(?:^|\n)(?:supplier|vendor|from|supplier name)\s*:\s*([^\n]+)/i);
 const invoice=get(/\binvoice\s*(?:no\.?|number|ref(?:erence)?|id|#|:)\s*[:#]?\s*([A-Z0-9][A-Z0-9_./-]*)/i);
 const voucher=get(/\b(?:voucher|journal|posting ref)\s*(?:no\.?|id)?\s*:?\s*([A-Z0-9][\w/-]*)/i);
 const expense=get(/\b(?:expense (?:gl|account|code)|gl account|nominal code)\s*:?\s*(\d{1,10})\b/i);
 const amounts=[...text.matchAll(/\b(?:net(?: amount| total)?|sub\s*total|total excl(?:uding)?\.? vat|expense amount|ex vat)\s*(?:\(?GBP\)?|£)?\s*:?\s*(?:GBP|£)?\s*([\d,]+(?:\.\d+)?)/gi)];
 let net=null;try{if(amounts.length===1&&!/credit note|USD|EUR|\$|€/i.test(text))net=pennies(amounts[0][1].replaceAll(',',''))}catch{}
 const {start,end,context}=detectDates(text);
 const posted=get(/\b(?:posting period|posted)\s*:\s*(\d{4}-\d\d)/i)||p;
 return {uid:crypto.randomUUID(),text,vendor,invoice,net,expense,voucher,start,end,posted,status:'pending',context}
}
const sampleInvoices=[
 'Supplier: Pennine Risk Ltd\nInvoice no: PR-7031\nVoucher: AP-4428\nExpense account: 5300\nPosting period: 2026-12\nAnnual insurance cover from 1 January 2027 to 31 December 2027\nNet amount: £12,000.00',
 'Supplier: Northline IT\nInvoice number: NI-244\nVoucher: AP-4430\nExpense account: 5400\nPosting period: 2026-12\nSupport service period: 01/12/2026 – 28/02/2027\nNet: £9,000.00\nVAT: £1,800.00',
 'Supplier: Canal Cleaning Ltd\nInvoice no: CL-32\nVoucher: AP-4433\nExpense account: 5100\nPosting period: 2026-12\nService period: 01/12/2026 to 31/12/2026\nNet: £650.00',
 'Supplier: Ironbridge Ltd\nInvoice no: IB-100\nVoucher: AP-4439\nExpense account: 5400\nPayment period: 15/12/2026 to 14/01/2027\nNet amount: £450.00'
];
function prepareDemo(space){
 const t=space.months['2026-12'].tasks[3];
 const text='Supplier: Calder Insurance\nInvoice no: CI-901\nVoucher: AP-3825\nExpense account: 5300\nPolicy period: 01/11/2026 to 16/03/2027\nNet: £34,000.00';
 const carried={...scanText(text,'2026-11'),status:'accepted',start:'2026-11-01',end:'2027-03-16'};
 t.pp={items:[carried],versions:[]};ppStamp(t,'2026-12','Meridian');
 t.phase=1;t.auto=false;
 const m=space.months['2026-12'];m.history=m.history.filter(h=>h.id!==t.id);
 note(m,t,'Meridian','Opening insurance schedule imported · '+gbp(t.source))
}


function calc16(r,p){
 if(r.basis!=='monthly')return unexpired(r,lastDate(p));
 const count=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7));
 const n=count(r.end)-count(r.start)+1,remaining=Math.max(0,Math.min(n,count(r.end)-count(p)));
 return Number((BigInt(r.net)*BigInt(remaining)*2n+BigInt(n))/(2n*BigInt(n)))
}
