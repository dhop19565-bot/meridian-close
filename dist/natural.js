
'use strict';
const examples5=[
 ['Prepayments','Every time an insurance invoice over £5,000 is posted, check the coverage period, update my prepayments workbook and assign the journal to the financial controller for review.'],
 ['Escalations','Escalate reconciliation differences of at least £500 to the close lead.'],
 ['Review tasks','When a software expense exceeds £2,500, create a review task due BD+3.'],
 ['Overdue work','When a task becomes overdue, escalate it to the close lead.']
];
const term5=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const word5=s=>new RegExp('(?<![\\p{L}\\d])'+term5(s)+'(?![\\p{L}\\d])','iu');
function prompt5(raw){
 if(typeof raw!=='string'||!raw.trim()||raw.length>1200)throw Error('Describe one automation in up to 1,200 characters.');
 const text=raw.trim().replace(/\s+/g,' ').replace(/[“”]/g,'"').replace(/month-end/ig,'month end');
 if(/\b(?:(?:(?:create|prepare|generate|draft|raise|make) (?:a |the |my |an |this )?(?:prepayment )?journals?(?! review| task)|post(?:ing)? (?:a |the |my |an |this )?(?:journal|payment|entry))|auto[ -]?(?:approve|post)|approve (?:the|all|a|any)|send (?:a |an )?(?:message|notification)|email|slack|teams|pay|delete|execute|bypass|ignore|reverse|transfer|webhook|javascript|sql|without approval)\b/i.test(text))throw Error('Meridian can queue a review, create a task, escalate in the app or append a page row. Remove posting, approval, messaging or external commands.');
 if(/\b(?:unless|except|otherwise|exclude|excluding|not|never|don['’]t|weekly|daily|every month|monthly|each month)\b|[$€]|(?:\b(?:USD|EUR)\b)/i.test(text))throw Error('Use one positive event rule in GBP. Set exceptions and more complex filters in the visual editor.');
 return text
}
const ops5={above:'above',over:'above','more than':'above','greater than':'above',exceed:'above',exceeds:'above',exceeding:'above','>':'above','at least':'atLeast','>=':'atLeast','no less than':'atLeast','≥':'atLeast','up to':'atMost','at most':'atMost','<=':'atMost','≤':'atMost',below:'below',under:'below','less than':'below','<':'below','exactly':'numeric','=':'numeric'};
function threshold5(text){
 const pattern=new RegExp('(?<![a-z])('+Object.keys(ops5).sort((a,b)=>b.length-a.length).join('|')+')\\s*(?:£|GBP)?\\s*(\\d[\\d,]*(?:\\.\\d+)?)(?:\\s*(k|m|thousand|million)\\b)?(?![\\d\\w]|\\.\\d)','ig');
 const found=[...text.matchAll(pattern)];
 if(found.length>1)throw Error('Give one threshold. You can add an upper or lower bound in the editor.');
 if(!found.length)return null;
 const [phrase,operator,num,unit='']=found[0],n=num.replace(/,$/,'');
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(n))throw Error('Check the amount. Try “over £5,000”.');
 const value=Number(n.replaceAll(',',''))*({k:1000,m:1e6,thousand:1000,million:1e6}[unit.toLowerCase()]||1);
 if(!Number.isSafeInteger(Math.round(value*100)))throw Error('Choose a smaller amount.');
 return {phrase,op:ops5[operator.toLowerCase()],value:String(+value.toFixed(2))}
}
function parse5(space,raw){
 const s=studioFor(space),text=prompt5(raw),conditions=[],actions=[],notes=[];
 let rest=text;
 const take=pattern=>{const match=rest.match(pattern);if(match)rest=rest.replace(pattern,' ');return match};
 const add=(field,op,value)=>conditions.push({field,op,value});
 const matchOne=(items,label)=>{
  const found=items.filter(name=>word5(name).test(rest)).sort((a,b)=>b.length-a.length);
  if(!found.length)return '';
  if(found.some(n=>!found[0].toLowerCase().includes(n.toLowerCase())))throw Error('Use a single '+label+' per instruction.');
  take(word5(found[0]));return found[0]
 };
 const supplier=take(/\b(?:supplier|vendor|from)\s*(?:is |equals |named )?"([^"]{1,100})"/i);
 const descr=take(/\b(?:description|memo)\s+(?:contains|includes|containing)\s+"([^"]{1,120})"/i);
 const account=take(/\b(?:account|gl|nominal)(?:\s+(?:account|code))?\s*(?:is |equals )?(\d{3,12})\b/i);
 const company=matchOne(space.companies,'company');
 const pageName=matchOne(s.pages.map(p=>p.name),'page');
 const page=s.pages.find(p=>p.name===pageName);
 const writeRow=page&&/\b(?:add|log|append|save|copy|record|write)\b[^.!?]{0,60}\b(?:to|in|into|on)\b/i.test(text)&&/\b(?:expense|expenses|invoice|invoices)\b/i.test(rest);
 const source=page&&!writeRow?page:null;
 const limit=threshold5(rest);
 let metric='amount';
 if(limit){
  const before=rest.slice(0,rest.indexOf(limit.phrase));
  const col=source?.columns.find(c=>new RegExp('(?:^|\\s)'+term5(c.name)+'(?: is)?\\s*$','i').test(before));
  if(col){
   if(!['money','number'].includes(col.type))throw Error('Choose a numeric page field for the threshold.');
   metric=col.key;take(word5(col.name))
  }else if(source){
   if(!source.metric)throw Error('Name the numeric field before the threshold.');
   metric=source.metric
  }
  rest=rest.replace(limit.phrase,' ');add(metric,limit.op,limit.value)
 }
 const approved=take(/\b(?:approved (?:close )?tasks?|(?:close )?tasks? (?:is |are |gets? |has been )?approved|task approval)\b/i);
 const late=take(/\b(?:(?:overdue|late) (?:close )?tasks?|tasks? (?:is |are |becomes? |goes? |falls? )?(?:overdue|late|past due))\b/i);
 const diff=take(/\b(?:variances?|differences?|out of balance|out-of-balance|mismatches?|gaps?)\b/i);
 const expense=take(/\b(?:expenses?|invoices?|bills?)\b/i);
 if([source,approved,late,diff,expense].filter(Boolean).length!==1)throw Error('Name one event. Try an invoice, a reconciliation difference, an overdue or approved task, or a saved record on one of your pages.');
 const trigger=source?'record':expense?'expense':late?'late':diff?'difference':'approved';
 if(company)add('entity','is',company);
 if(account){
  if(!['expense','difference'].includes(trigger))throw Error('An account filter requires an expense or difference.');
  add('account','is',account[1])
 }
 if(descr)add('description','contains',descr[1]);
 if(supplier)add('supplier','is',supplier[1]);
 const category=expense?matchOne([...labels4(s).map(v=>v.name),'Unclassified'],'expense category'):'';
 if(category)add('category','is',category);
 const prepayIntent=/\b(?:queue|add|update|include|route|send|log|put|move|mark|record|flag|create|check|review|track|propose)\b/i.test(rest);
 const prepay=take(/\b(?:pre[ -]?payments?|prepaids?)\b/i);
 const unclear=take(/\b(?:missing|unclear|unknown|no) (?:service |coverage |cover )?(?:dates?|period|coverage|cover)\b/i);
 const future=take(/\b(?:future (?:service |coverage |cover )?(?:periods?|cover|coverage|dates?)|(?:coverage|cover|service|service period) (?:ends |extends |runs )?(?:beyond|after|past) (?:this )?month end|(?:check|scan|review) (?:the )?(?:(?:coverage|service|cover) (?:period|dates)|period on (?:the )?invoice))\b/i);
 if(unclear&&future)throw Error('Choose either missing dates or cover beyond month end.');
 if(future||unclear||prepay)add('cover','is',unclear?'Unclear':'Future');
 if(prepay){
  if(!expense)throw Error('Prepayments need an invoice or expense.');
  if(!prepayIntent)throw Error('To add an invoice to the managed schedule, ask to queue it for prepayment review.');
  rest=rest.replace(/\b(?:add|send|put|move|include|route) (?:it|them|the invoice) (?:to|in|into) (?:the |my )?(?=\s|workbook|schedule|workpaper|$)/i,' ');
  actions.push({type:'queue'});
  notes.push('A pending line goes to the Review sheet on account 1200. Confirmation is required before the schedule balance changes. No journal is created or posted.')
 }
 if(writeRow){
  const map={};
  const fields=fields4(s,{trigger});
  for(const c of page.columns){
   const key=Object.keys(fields).find(k=>[k,fields[k].replace(' (£)','')].some(n=>n.toLowerCase()===c.name.toLowerCase()));
   if(key&&!c.calc)map[c.key]=key
  }
  if(!Object.keys(map).length)throw Error('The page has no matching columns. Map fields manually in New automation.');
  actions.push({type:'row',target:page.id,map})
 }
 if(prepay)rest=rest.replace(/\b(?:queue|update|include|add(?! (?:a |the )?(?:review )?task))(?: (?:it|them))?\b/i,' ');
 const alert=take(/\b(?:escalate|flag|alert|notify)\b/i);
 if(alert){
  if(!late&&!diff)throw Error('Escalations require an overdue task or a reconciliation difference. Try creating a review task.');
  take(/\b(?:the )?close lead\b/i);
  actions.push({type:'alert'})
 }
 if(writeRow)take(/\b(?:add|log|append|save|copy|record|write)\b/i);
 rest=rest.replace(/\s+/g,' ');
 const task=take(/\b(?:create|open|raise|set up|make|add|assign|generate|send|route|schedule)\s+(?:(?:me|a|an|the|my|new|close|review|follow[- ]up|prepayment|journal review|manual)\s+)*(?:tasks?|reviews?|journal|it)\b/i)
  ||take(/\b(?:assign|route|send)\b(?=[^.!?]*\breview\b)/i)||take(/\b(?:review task|task for review)\b/i);
 let ownerText='',reviewText='';
 if(task){
  const bd=take(/\b(?:bd|wd)\s*([+-]?)\s*(\d{1,2})\b/i);
  const days=take(/\b(\d{1,2}) (?:working|business) days? (before|after) month end\b/i);
  if(bd&&days)throw Error('Use one deadline per task.');
  const offset=bd?Number(bd[1]+bd[2]):days?+days[1]*(days[2]==='before'?-1:1):2;
  if(Math.abs(offset)>25)throw Error('Choose a deadline within 25 working days of month end.');
  function person(kind){
   const words=[...space.people,...space.people.map(n=>n.split(' ')[0]),'financial controller','finance director','finance manager','controller','close lead','CFO','FC','me'].sort((a,b)=>b.length-a.length).map(term5).join('|');
   const prefixes=kind==='preparer'?'prepared by|preparer(?: is)?|owned by|owner(?: is)?|for(?= (?:'+words+') to prepare)':'reviewed by|reviewer(?: is)?|for review by|to|for';
   const hit=take(new RegExp('\\b(?:'+prefixes+') (?:the )?('+words+')(?![\\p{L}\\d])','iu'));
   if(hit){
    const role=hit[1].toLowerCase();
    if(role==='me')return [space.actor,hit[1]];
    if(role==='close lead')return [space.lead,hit[1]];
    const ids=space.people.map((name,i)=>({i,name:name.toLowerCase()})).filter(o=>o.name===role||o.name.split(' ')[0]===role);
    return [ids.length===1?ids[0].i:-1,hit[1]]
   }
   return [null,'']
  }
  let [owner,who]=person('preparer'),[reviewer,review]=person('reviewer');
  ownerText=who;reviewText=review;
  if(owner===null)owner=space.actor===reviewer?(reviewer+1)%space.people.length:space.actor;
  if(reviewer===null)reviewer=owner===space.lead?(owner+1)%space.people.length:space.lead;
  const title=prepay?'Review prepayment journal · {supplier} · {invoice}':expense?'Review {supplier} · {invoice}':source?'Review '+source.name+' · {title}':approved?'Follow up · {title}':'Review · {title}';
  actions.push({type:'task',title,owner,reviewer,bd:offset});
  if(!bd&&!days)notes.push('The default deadline is two working days after month end.');
  if(!who||!review)notes.push('Check the suggested team members before continuing.')
 }
 if(!actions.length)throw Error('What should happen? Ask to create a review task, queue prepayments, escalate to the close lead, or log expenses in a page.');
 if(/\b(?:assign|create|generate|raise|make|open)\b/i.test(rest))throw Error('Use one task per instruction. Add more actions in the rule editor.');
 if(!task&&(/\b(?:assign|journal|reviewer|due)\b/i.test(rest)))throw Error('Include “create a review task” to assign a review or deadline.');
 if(!prepay&&/\b(?:workbooks?|workpapers?|schedules?)\b/i.test(rest))throw Error('The only managed schedule action is prepayments. Use a custom page for other records.');
 if(prepay)rest=rest.replace(/\b(?:queue|send|add|update|include|to|my|the|workbook|workpaper|schedule|excel|file|sheet|review)\b/ig,' ');
 if(source)rest=rest.replace(/\b(?:records?|rows?|page|saved|added|entered|created|changes?|new)\b/ig,' ');
 if(diff)rest=rest.replace(/\b(?:reconciliation|reconciliations|recon|balance|balances|absolute|account)\b/ig,' ');
 if(task)rest=rest.replace(/\b(?:due|to prepare|to review|for review|it)\b/ig,' ');
 if(expense)rest=rest.replace(/\b(?:posted|received|arrives?|comes in|imported|posting|net|amount|category|invoices?|expenses?)\b/ig,' ');
 const unknown=rest.replace(/\b(?:every time|whenever|when|each|every|all|any|once|as soon as|if|then|and|for|by|on|in|from|into|to|of|an|a|the|that|where|with|which|is|are|gets|has been|has|please|it|this|them|my|its|these|as|new|per|gbp|only)\b/ig,' ').replace(/[.,?!:\s]+/g,' ').trim();
 if(unknown)throw Error('I could not map “'+unknown.slice(0,100)+'”. Rephrase it or set that detail in the visual editor. Use exact workspace names and put suppliers in double quotes.');
 const name=[category||source?.name||autoKinds[trigger],prepay?'prepayment review':alert?'escalation':writeRow?page.name:'follow-up'].join(' · ').slice(0,70);
 const rule={id:id4(),name,trigger,source:source?.id||'',where:conditions,all:true,actions,enabled:false,version:1};
 const fields=fields4(s,rule);
 if(conditions.some(c=>!Object.hasOwn(fields,c.field)))throw Error('This trigger does not include one of the requested fields.');
 return {rule,notes,ownerText,reviewText}
}

