const fs=require('node:fs'),assert=require('node:assert/strict');
const model=fs.readFileSync(__dirname+'/dist/model.js','utf8');
const app=['engine','evidence9','schema8','agent7','flow','canvas','reviews','natural','composer','studio','merge49','bridge','home7','builder8','apps8','workpapers9','ledger10','erp-adapter','erp-d365','ledger-ui10','d365-tb','analysis11','investigate12','variance13','watch14','desk15','adjust16','journal17','inter18','report19','access20','sync21','group22','cash23','pack24','posting25','support26','register27','property28','debt29','control30','bank31','matrix32','reports33','setup34','schedules35','coverage35','usage35','schedule-feed','missing-recs','journals36','notes38','close39','checklist40','match41','requests42','controls43','currency46','group48','bankrec51','organiser-ui50','app'].map(f=>fs.readFileSync(__dirname+'/dist/'+f+'.js','utf8')).join('\n');
eval(model+'\n'+['prepay','register','prepay-ui'].map(f=>fs.readFileSync(__dirname+'/dist/'+f+'.js','utf8')).join('\n')+'\n'+'\n'+fs.readFileSync(__dirname+'/dist/excel.js','utf8')+'\n'+'\n'+fs.readFileSync(__dirname+'/dist/planning.js','utf8')+'\n'+fs.readFileSync(__dirname+'/dist/views.js','utf8')+'\n'+`
const m=demo().months['2026-12'];
const bank=m.tasks[0];
assert.equal(gap(bank),25000);
assert.equal(taskStatus(m,bank),5);
for(const t of m.tasks)if(t.phase>=2){assert.equal(waiting(m,t).length,0);assert(t.proof);if(t.code)assert.equal(gap(t),0)}
assert.throws(()=>act(m,bank,0,'submit'));
saveEvidence(m,bank,0,18425000,18424999,'support');
assert.equal(gap(bank),1);assert.equal(bank.phase,1);
saveEvidence(m,bank,0,18425000,18425000,'corrected');
assert.equal(bank.phase,2);assert.throws(()=>act(m,bank,0,'approve'));
act(m,bank,1,'return','Please verify');automate(m);assert.equal(bank.phase,1);
act(m,bank,0,'submit');act(m,bank,1,'approve');assert.equal(bank.phase,3);
const downstream=m.tasks[18],up=m.tasks[12];
act(m,downstream,downstream.reviewer,'approve');assert.equal(downstream.phase,3);
saveEvidence(m,up,0,up.gl+1,up.source,up.proof,true);
assert.equal(up.phase,1);assert.equal(taskStatus(m,downstream),4);assert.equal(downstream.phase,1);
assert.throws(()=>act(m,downstream,downstream.owner,'submit'));
assert.throws(()=>configure(m,0,{...up,deps:[19]},13));
assert.throws(()=>configure(m,0,{...up,reviewer:up.owner},13));
const n=roll(m,'2027-01');assert(n.tasks.every(t=>!t.phase&&!t.proof&&t.gl===null&&t.source===null));assert.equal(n.tasks.length,30);
assert.equal(deadline('2027-01',0),'2027-01-29');assert.equal(deadline('2027-01',1),'2027-02-01');
assert.equal(deadline('2027-01',-1),'2027-01-28');
const csv='Account,Ancoats Estates,Calder Industrial,Whitworth Park,Eliminations,Adjustments,Combined\\r\\n1000 Bank,184250.00,300.00,0.00,0.00,0.00,184550.00\\r\\n2500 Borrowings,-4321.01,0,0,0,0,-4321.01';
const parse=v=>stageTB(m,'2026-12',v,'Group-TB-2026-12.csv');
const data=parse(csv);assert.equal(data.length,6);assert.equal(data[1][1],-432101);
assert.throws(()=>parse(csv.replace('300.00','300.001')));
assert.throws(()=>stageTB(m,'2026-12',csv,'Group-TB-2026-11.csv'));
assert.throws(()=>parse(csv.replace('2500','1000')));
console.log('Workflow, evidence, dependencies, dates and imports passed');
const nodes={};
global.document={querySelector(k){return nodes[k]??={style:{},insertAdjacentHTML(){},innerHTML:'',setAttribute(){},showModal(){this.open=true},close(){this.open=false},classList:{remove(){}}}},addEventListener(){}};
let stored=null;global.localStorage={getItem(){return stored},setItem(k,v){stored=v}};
`+app+`
assert(nodes['#shell'].innerHTML.includes('Prepayments'));action('nav:0');assert(nodes['#rows'].innerHTML.includes('Bank reconciliation'));
for(const t of month().tasks){task(t.id);assert(panel.innerHTML.includes(t.name))}
for(const pg of [0,1,2,3,4,5]){page=pg;clearFilters();render();assert(nodes['#shell'].innerHTML.includes(pages[pg]))}
for(const cmd of ['open:1','edit','add','help','import','roll']){action(cmd);assert(panel.innerHTML.length>100)}
page=0;action('open:1');$('#gl').value='184250';$('#source').value='184250';$('#proof').value='Statement V2';action('save');assert.equal(month().tasks[0].phase,2);
action('switch:1');action('approve');assert.equal(month().tasks[0].phase,3);
action('roll');action('next');assert.equal(db.period,'2027-01');assert.equal(month().tasks[0].phase,0);
assert.equal(JSON.parse(localStorage.getItem(key)).spaces[0].months['2026-12'].tasks[0].phase,3);

assert.equal(deadline('2026-12',1),'2027-01-04');
assert.equal(deadline('2026-12',-3),'2026-12-24');
assert.equal(deadline('2027-05',0),'2027-05-28');
const example=createSpace('My group','2026-12','Unit A\\nUnit B','Amy\\nBea\\nCal',false);
assert.equal(example.months['2026-12'].tasks.length,20);
const tasks=example.months['2026-12'].tasks;
assert(tasks.every(t=>t.owner!==t.reviewer&&t.deps.every(k=>tasks[k-1].entity===t.entity)));
assert(tasks.every(t=>t.source===null&&t.gl===null&&!t.phase&&!t.proof));
assert.throws(()=>createSpace('X','2026-12','A\\nA','Darcy\\nJohn',false));
assert.throws(()=>createSpace('X','2026-12','A','Darcy',false));
assert.equal(createSpace('New','2026-12','A','X\\nY',true).months['2026-12'].tasks.length,0);
const testBank=tasks[0];
assert.equal(alerts([testBank],example,'2026-12-28').length,0);
assert.equal(alerts([testBank],example,'2026-12-29')[0].reason,'Due soon');
assert.equal(alerts([testBank],example,'2027-01-01')[0].reason,'Overdue');
assert.equal(alerts([testBank],example,'2027-01-04')[0].reason,'Escalated');
assert.equal(workload(tasks,0).open.length,tasks.filter(t=>t.owner===0).length);
const control=example.months[example.period];
assert.throws(()=>reassign(control,testBank,0,testBank.reviewer));
reassign(control,testBank,0,2);
assert.equal(testBank.owner,2);
swapEscalation(control,testBank,0,1,'Missing support');
assert(alerts([testBank],example,'2026-12-12')[0].escalated);
testBank.mapping={sheet:'Test',ref:'A1'};
const next=roll(control,'2027-01').tasks[0];
assert.equal(next.mapping.ref,'A1');assert(!next.escalation);
saveEvidence(control,testBank,2,12345,12345,'Statement');
assert.equal(testBank.phase,2);
assert.equal(workload([testBank],1).minutes,testBank.reviewMins);
assert.equal(workload([testBank],2).minutes,0);
act(control,testBank,1,'approve');
assert.equal(alerts([testBank],example,'2027-01-04').length,0);
assert.equal(testBank.escalation,null);
const ics=timesheet(tasks,'2026-12',0);
assert.equal(ics.match(/BEGIN:VEVENT/g).length,19);
assert(ics.split('\\r\\n').every(line=>Buffer.byteLength(line)<=75));
assert(ics.includes('BEGIN:VALARM'));
const work='Period,Company,Account,Source GBP,Reference\\n2026-12,Ancoats Estates,1000,184250.00,"Bank, updated"';
assert.equal(workpaperRows(m,'2026-12',work)[0].amount,18425000);
assert.throws(()=>workpaperRows(m,'2027-01',work));
assert.throws(()=>workpaperRows(m,'2026-12',work+'\\n'+work.split('\\n')[1]));
assert.throws(()=>workpaperRows(m,'2026-12',work.replace('184250.00','')));
for(const cmd of ['settings','newSpace','workpapers','delegate:1','escalate:1','open:1'])action(cmd);
assert(!panel.innerHTML.includes('Read balance from Excel'));action('switch:0');assert(panel.innerHTML.includes('Read balance from Excel'));
action('nav:4');action('day:2027-01-29');assert(nodes['#shell'].innerHTML.includes('Bank reconciliation'));
action('nav:3');action('person:0');assert(nodes['#shell'].innerHTML.includes('assigned'));
action('nav:5');action('inbox:1');assert(nodes['#shell'].innerHTML.includes('For me'));
book.spaces.push(example);goSpace(1);
assert.equal(entities.length,2);assert.equal(team.length,3);
assert.equal(month().tasks.length,20);
goSpace(0);assert.equal(month().tasks.length,30);
console.log('V2 workspaces, alerts, team, holiday, calendar and workpaper tests passed.');


clearTimeout(timer);
console.log('Submission, profile switch, approval, rollover and retention tests passed');
console.log('Initial render, task panels, forms and page rendering passed');
`)
