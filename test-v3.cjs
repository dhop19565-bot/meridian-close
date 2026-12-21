
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const tdir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-test-'));
const js=process.argv[2]?Array.from(fs.readFileSync(process.argv[2],'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]):['model','prepay','register','prepay-ui','planning','organiser50','excel','views','engine','evidence9','schema8','agent7','flow','canvas','reviews','natural','composer','studio','merge49','bridge','home7','builder8','apps8','workpapers9','ledger10','erp-adapter','erp-d365','ledger-ui10','d365-tb','analysis11','investigate12','variance13','watch14','desk15','adjust16','journal17','inter18','report19','access20','sync21','group22','cash23','pack24','posting25','support26','register27','property28','debt29','control30','bank31','matrix32','reports33','setup34','schedules35','coverage35','usage35','schedule-feed','missing-recs','journals36','notes38','close39','checklist40','match41','requests42','controls43','currency46','group48','bankrec51','organiser-ui50','app'].map(k=>fs.readFileSync(path.join(__dirname,'dist',k+'.js'),'utf8'));
const nodes={},saved={},events={};
const c=vm.createContext({document:{querySelector(k){return nodes[k]??={innerHTML:'',value:'',style:{},insertAdjacentHTML(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false},classList:{remove(){},contains(){return false}}}},addEventListener(e,cb){events[e]=cb}},localStorage:{getItem(k){return saved[k]||null},setItem(k,v){saved[k]=v}},setTimeout(){},clearTimeout(){},assert,console,structuredClone,TextEncoder,TextDecoder,crypto,Blob,File,DecompressionStream,btoa,atob,fs,tdir});
for(const s of js)vm.runInContext(s,c);
const checks=async function(){
 action('nav:6');assert.equal(page,6);const t=ppTask();assert.equal(t.source,1875000);assert.equal(t.source,t.gl);
 const firstVersion=structuredClone(t.pp.versions[0]);action('ppDemo');
 assert.equal(t.pp.items.length,5);assert.equal(t.pp.versions.length,2);assert.equal(t.pp.versions[1].review.length,4);
 const [prior,r1,r2,r3,r4]=t.pp.items;
 assert.equal(r1.start,'2027-01-01');assert.equal(r2.net,900000);assert.equal(r4.end,'');
 assert.throws(()=>act(month(),t,0,'submit'));assert.throws(()=>action('next'));
 assert.equal(allocation(r2,'2026-12').closing,590000);assert.equal(allocation(r2,'2027-01').release,310000);
 assert.equal(allocation(r2,'2027-02').closing,0);
 assert.equal(unexpired({start:'2028-02-28',end:'2028-03-01',net:100},'2028-02-29'),33);
 assert.equal(parseUK('29/02/2027'),'');
 assert.equal(detectDates('Due date 01/01/2026 to 02/02/2026').start,'');
 assert.equal(detectDates('Licence term 01/01/2027 to 31/01/2027\nCoverage from 01/03/2027 to 02/04/2027').start,'');
 assert.equal(csvInvoices(postingHeader.join(',')+'\n2026-12,A,INV,JE,5300,120.25,Service period 1 Jan 2027 to 31 Jan 2027','2026-12')[0].net,12025);
 const fill=r=>{for(const key of ['expense','vendor','invoice','voucher','start','end','posted'])$('#'+key).value=r[key];$('#net').value=amount(r.net);$('#openingEntry').checked=false};
 action('ppRow:1');fill(r1);action('ppConfirm:1');assert.equal(t.source,3075000);
 assert.throws(()=>ppCheck(t,{...r1,uid:'another'},db.period,db));
 fill(r2);action('ppConfirm:2');assert.equal(t.source,3665000);
 fill(r3);assert.throws(()=>action('ppConfirm:3'));$('#reason').value='Service consumed';action('ppExclude:3');
 fill(r4);$('#reason').value='Payment terms only';action('ppExclude:4');
 assert(!ppPending(t));assert.equal(t.source,3665000);assert.equal(t.gl,1875000);
 assert.equal(JSON.stringify(t.pp.versions[0]),JSON.stringify(firstVersion));
 const lines=journalLines(t,db.period);assert.equal(lines.length,6);assert.equal(lines.reduce((n,r)=>n+pennies(r[5])-pennies(r[6]),0),0);
 const ver=t.pp.versions.at(-1),file=scheduleFile(ver,entities[0]);const buffer=await file.arrayBuffer();
 fs.writeFileSync(tdir+'/example.xlsx',Buffer.from(buffer));
 const get=await xlsxDirectory(buffer);assert((await get('xl/worksheets/sheet1.xml')).includes('36650.00'));
 for(const n of [0,1,2,3])action('ppTab:'+n);
 action('ppJournal');assert(panel.innerHTML.includes('Northline'));
 saveEvidence(month(),t,0,3665000,t.source,t.proof);act(month(),t,0,'submit');act(month(),t,1,'approve');
 const bank=month().tasks[0];bank.files=[{name:'analysis.xlsx',id:'abc',period:'2026-12',value:100}];bank.activeFile='abc';
 action('next');assert.equal(db.period,'2027-01');const jan=ppTask();
 assert.equal(jan.pp.items.length,3);assert.equal(jan.gl,null);assert.equal(jan.phase,0);
 assert.equal(ppTotals(jan.pp.items,db.period).opening,3665000);
 assert.equal(month().tasks[0].files[0].carried,true);assert.equal(month().tasks[0].source,null);assert.equal(month().tasks[0].activeFile,null);
 const before=jan.source;jan.phase=3;
 t.pp.items[1].net+=100000;refreshPP(db.months['2026-12'],t,'2026-12',0,'Correction');syncLater(db,t,'2026-12');
 assert.equal(t.phase,1);assert.equal(jan.phase,1);assert.notEqual(before,jan.source);
 assert.equal(jan.pp.versions[0].items[1].net,1200000);assert.equal(jan.pp.items[1].net,1300000);
 assert.equal(JSON.stringify(decodeBook(encodeBook(book))),JSON.stringify(book));
 const fake=new Map();
 vault=async (id,data)=>{if(data)fake.set(id,data);return fake.get(id)};
 const supporting=await archiveFile(new File([buffer],'Backing.xlsx'));
 assert.equal(Buffer.compare(Buffer.from(await original(supporting)),Buffer.from(buffer)),0);
 month().tasks[0].files=[supporting];bank.files=[supporting];
 const copy=await snapshotFiles(db);
 assert.equal(Buffer.compare(Buffer.from(copy[supporting.id],'base64'),Buffer.from(buffer)),0);
 console.log('Prepayment intake, duplicate controls, penny allocation, matched evidence, versioning, journals, rollover and reopening passed.')
};
c.Buffer=Buffer;
vm.runInContext('('+checks.toString()+')()',c).then(()=>{
 const r=require('node:child_process').spawnSync('python3',['-c',`
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import sys
z=ZipFile(sys.argv[1])
assert z.testzip() is None
for name in z.namelist(): ET.fromstring(z.read(name))
def cells(i):
 return {c.get('r'):c for c in ET.fromstring(z.read('xl/worksheets/sheet%d.xml'%i)).iter() if c.tag.endswith('}c')}
def val(c):return float(c.find('{*}v').text)
def f(c):return c.find('{*}f').text
s=cells(1)
assert [val(s[k]) for k in ['H4','I4','J4','K4']]==[26500,17900,36650,7750]
assert f(s['J4'])=='SUM(J7:J9)' and val(s['B4'])==0
assert f(s['K9'])=='ROUND(H9+I9-J9,2)' and val(s['J9'])==5900
assert 'H5' in cells(2)
print('XLSX ZIP, XML, schedule formulas, review sheet and cached totals passed.')
`,tdir+'/example.xlsx'],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);console.log(r.stdout)
}).catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{fs.rmSync(tdir,{recursive:true,force:true})});

