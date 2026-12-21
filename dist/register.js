
'use strict';
const xType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const xmlSafe=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Small ZIP writer for the offline export. Each OOXML part is stored verbatim.
function packageParts(files,mime=xType){
 const bytes=new TextEncoder(),local=[],index=[];
 const le=(n,size=4)=>Array.from({length:size},(_,i)=>(n>>>(8*i))&255);
 const short=n=>le(n,2);
 let offset=0,total=0,count=0;
 for(const [path,content] of Object.entries(files)){
  const data=content instanceof Uint8Array?content:bytes.encode(content),name=bytes.encode(path);
  let crc=0xffffffff;
  for(const b of data){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const info=[...short(20),0,0,0,0,0,0,33,0,...le(~crc),...le(data.length),...le(data.length),...short(name.length),0,0];
  const header=new Uint8Array([80,75,3,4,...info,...name]);
  const directory=new Uint8Array([80,75,1,2,20,0,...info,...new Uint8Array(10),...le(offset),...name]);
  local.push(header,data);index.push(directory);offset+=header.length+data.length;total+=directory.length;count++
 }
 const end=new Uint8Array([80,75,5,6,0,0,0,0,...short(count),...short(count),...le(total),...le(offset),0,0]);
 return new Blob([...local,...index,end],{type:mime})
}
function scheduleFile(v,company){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const date=d=>dayNo(d)+25569;
 const val=(ref,n,s=3,f='')=>`<c r="${ref}" s="${s}">${f?'<f>'+xmlSafe(f)+'</f>':''}<v>${n}</v></c>`;
 const txt=(ref,value,s=0)=>`<c r="${ref}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${xmlSafe(value)}</t></is></c>`;
 const col=i=>String.fromCharCode(65+i),last=v.items.length+6;
 const sums=['opening','added','closing','release'].map((key,i)=>{
  const c=col(7+i);
  return val(c+'4',amount(v.items.reduce((a,r)=>a+r[key],0)),6,`SUM(${c}7:${c}${Math.max(last,7)})`)
 }).join('');
 const headers=['Supplier','Invoice','Voucher','Expense GL','Service from','Service to','Net cost (£)','Opening (£)','Additions (£)','Closing (£)','Release (£)','Posting month','Source'];
 const rows=v.items.map((r,i)=>{
  const n=i+7;
  const portion=start=>r.basis==="monthly"?`ROUND(G${n}*MAX(0,MIN((YEAR(F${n})-YEAR(E${n}))*12+MONTH(F${n})-MONTH(E${n})+1,(YEAR(F${n})-YEAR(${start}))*12+MONTH(F${n})-MONTH(${start})+1))/((YEAR(F${n})-YEAR(E${n}))*12+MONTH(F${n})-MONTH(E${n})+1),2)`:`ROUND(G${n}*MAX(0,F${n}-MAX(E${n},${start})+1)/(F${n}-E${n}+1),2)`;
  return `<row r="${n}" ht="21" customHeight="1">`+
  [r.vendor,r.invoice,r.voucher,r.expense].map((x,j)=>txt(col(j)+n,x)).join('')+
  val('E'+n,date(r.start),4)+val('F'+n,date(r.end),4)+val('G'+n,amount(r.net),5)+
  val('H'+n,amount(r.opening),3,`IF(L${n}<$B$2,${portion('$B$2')},0)`)+
  val('I'+n,amount(r.added),3,`IF(L${n}=$B$2,J${n},0)`)+
  val('J'+n,amount(r.closing),6,portion('$H$2+1'))+
  val('K'+n,amount(r.release),3,`ROUND(H${n}+I${n}-J${n},2)`)+val('L'+n,date(r.posted+'-01'),4)+txt('M'+n,r.sourceName)+'</row>'
 }).join('');
 const worksheet=`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="6" topLeftCell="A7" state="frozen" activePane="bottomLeft"/></sheetView></sheetViews>
 <cols>${[31,18,18,16,18,18,18,18,18,18,18,19,46].map((n,i)=>`<col min="${i+1}" max="${i+1}" width="${n}" customWidth="1"/>`).join('')}</cols>
 <sheetData><row r="1" ht="34" customHeight="1">${txt('A1','Meridian   /   Prepayments     ·     '+company+'     /     '+v.p+'     /     v'+v.v,1)}</row>
 <row r="2" ht="24" customHeight="1">${txt('A2','Period start',2)+val('B2',date(v.p+'-01'),4)+txt('G2','Month end',2)+val('H2',date(lastDate(v.p)),4,'DATE(YEAR(B2),MONTH(B2)+1,0)')}</row>
 <row r="3" ht="21" customHeight="1">${['Opening','Additions','Closing','Release'].map((s,i)=>txt(col(7+i)+'3',s+' (£)',2)).join('')}</row>
 <row r="4" ht="26" customHeight="1">${txt('A4','Balance check (£)',2)}${val('B4',0,6,'ROUND(H4+I4-K4-J4,2)')}${sums}</row>
 <row r="5" ht="24" customHeight="1">${txt('A5','Daily or complete-month allocation. Additions are the unexpired portion of new expense invoices. Closing balance in J4. Prior-period releases shown separately.')}</row>
 <row r="6" ht="24" customHeight="1">${headers.map((s,i)=>txt(col(i)+'6',s,2)).join('')}</row>${rows}</sheetData>
 <autoFilter ref="A6:M${Math.max(6,last)}"/><mergeCells count="2"><mergeCell ref="A1:M1"/><mergeCell ref="A5:M5"/></mergeCells>
 <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
 const styles=styles9(ns);
 const reviews=v.review||[];
 const rcols=['Supplier','Invoice','Voucher','Expense GL','Service from','Service to','Net cost (£)','Suggested (£)','Decision','Notes','Source'];
 const reviewXml=`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="4" topLeftCell="A5" state="frozen" activePane="bottomLeft"/></sheetView></sheetViews>
 <cols>${[30,20,20,16,18,18,18,19,20,60,42].map((n,i)=>`<col min="${i+1}" max="${i+1}" width="${n}" customWidth="1"/>`).join('')}</cols><sheetData>
 <row r="1" ht="34" customHeight="1">${txt('A1','Meridian   /   Invoice review     ·     '+company+'     /     '+v.p+'     /     v'+v.v,1)}</row>
 <row r="2" ht="25" customHeight="1">${txt('A2','Pending and excluded rows do not affect Schedule!J4. Confirm the expense posting and coverage in Meridian.')}</row>
 <row r="3" ht="22" customHeight="1">${txt('A3','Cut-off',2)}${val('B3',date(lastDate(v.p)),4,'Schedule!H2')}</row>
 <row r="4" ht="24" customHeight="1">${rcols.map((s,i)=>txt(col(i)+'4',s,2)).join('')}</row>
 ${reviews.map((r,i)=>{
 const n=i+5,good=r.status==='pending'&&!validItem(r)&&r.posted===v.p;
 return `<row r="${n}" ht="22" customHeight="1">`+
 [r.vendor,r.invoice,r.voucher,r.expense].map((s,j)=>txt(col(j)+n,s||'')).join('')+
 (dateOK(r.start)?val('E'+n,date(r.start),4):txt('E'+n,'Check'))+(dateOK(r.end)?val('F'+n,date(r.end),4):txt('F'+n,'Check'))+
 (r.net==null?txt('G'+n,'Check'):val('G'+n,amount(r.net),5))+
 (good?val('H'+n,amount(unexpired(r,lastDate(v.p))),3,`ROUND(G${n}*MAX(0,F${n}-MAX(E${n},$B$3+1)+1)/(F${n}-E${n}+1),2)`):txt('H'+n,r.status==='excluded'?'Excluded':'Check'))+
 txt('I'+n,r.status==='pending'?'Pending':'Excluded')+txt('J'+n,r.reason||r.context||'Check coverage')+txt('K'+n,r.sourceName)+'</row>'
 }).join('')}</sheetData><autoFilter ref="A4:K${4+reviews.length}"/><mergeCells count="2"><mergeCell ref="A1:K1"/><mergeCell ref="A2:K2"/></mergeCells></worksheet>`;


 return twoSheet9(worksheet,reviewXml,styles,ns,rel,pkg)
}
function styles9(ns){
 const styles=`<styleSheet xmlns="${ns}"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00;[Red](#,##0.00);0.00"/><numFmt numFmtId="165" formatCode="dd mmm yyyy"/></numFmts>
 <fonts count="4">${[['16253D',11,false],['FFFFFF',15,true],['FFFFFF',10,true],['254BB5',11,false]].map(([color,size,bold])=>`<font>${bold?'<b/>':''}<sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/></font>`).join('')}</fonts>
 <fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['16213D','5345B5','E6F4EE'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>
 <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
 <cellXfs count="7">${[[0,0,0],[1,2,0],[2,3,0],[0,0,164],[3,0,165],[3,0,164],[0,4,164]].map(([font,fill,fmt])=>`<xf xfId="0" fontId="${font}" fillId="${fill}" borderId="0" numFmtId="${fmt}" applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center"/></xf>`).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

 return styles
}
function twoSheet9(worksheet,reviewXml,styles,ns,rel,pkg,first='Schedule',second='Review'){
 return packageParts({
  '[Content_Types].xml':`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[['workbook','sheet.main'],['styles','styles'],['worksheets/sheet1','worksheet'],['worksheets/sheet2','worksheet']].map(([path,type])=>`<Override PartName="/xl/${path}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${type}+xml"/>`).join('')}</Types>`,
  '_rels/.rels':`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${xmlSafe(first)}" sheetId="1" r:id="rId1"/><sheet name="${xmlSafe(second)}" sheetId="2" r:id="rId3"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
  'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId3" Type="${rel}/worksheet" Target="worksheets/sheet2.xml"/></Relationships>`,
  'xl/styles.xml':styles,'xl/worksheets/sheet1.xml':worksheet,'xl/worksheets/sheet2.xml':reviewXml
 })
}

let vaultConnection;
function fileDatabase(){
 if(!vaultConnection)vaultConnection=new Promise((yes,no)=>{
  const request=indexedDB.open('meridian-docs-v3'+(service4?.access?'-'+service4.access.workspace:''),1);
  request.onupgradeneeded=()=>request.result.createObjectStore('evidence');
  request.onsuccess=()=>yes(request.result);request.onerror=()=>no(request.error)
 });
 return vaultConnection
}
async function vault(id,data){
 const connection=await fileDatabase();
 return new Promise((yes,no)=>{
  const tx=connection.transaction('evidence',data?'readwrite':'readonly');
  const table=tx.objectStore('evidence');
  const req=data?table.put(data,id):table.get(id);
  tx.oncomplete=()=>yes(req.result);
  tx.onerror=tx.onabort=()=>no(tx.error||Error('Storage unavailable'))
 })
}
// With the worker, files are stored on the server so a reviewer on another computer can open them. Otherwise they stay in this browser.
async function archiveFile(file){
 const id=crypto.randomUUID(),bytes=await file.arrayBuffer();
 if(service4){
  const res=await fetch('/files/'+id,{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Meridian':service4.session,'X-Workspace':db.studio?.id||'','X-File-Name':encodeURIComponent(file.name.slice(0,200))},body:bytes}).catch(()=>null);
  if(res?.status===401)ended4();
  if(!res?.ok)throw Error(res?.status===401?'Your session ended. Sign in again, then attach the file.':res?.status===413?'Use a file up to 25 MB.':res?.status===403?'Your login cannot attach files.':'The file could not be stored on the server. No balance was changed.');
  return {id,name:file.name,size:file.size,period:db.period,at:new Date().toISOString(),by:db.actor,sha256:(await res.json()).sha256}
 }
 try{await vault(id,bytes)}catch{throw Error('The browser could not save the supporting file. Allow local storage and check free space. No balance was changed.')}
 return {id,name:file.name,size:file.size,period:db.period,at:new Date().toISOString(),by:db.actor}
}
function decodeData(text){return Uint8Array.from(atob(text),c=>c.charCodeAt(0))}
async function original(file){
 if(initial?.attachments?.[file.id])return decodeData(initial.attachments[file.id]).buffer;
 if(service4){
  const res=await fetch('/files/'+file.id,{cache:'no-store',headers:{'X-Meridian':service4.session}});
  if(res.ok)return res.arrayBuffer();
  if(res.status===401){ended4();throw Error('Your session ended. Sign in again, then open the file.')}
  if(res.status===500)throw Error('The stored file no longer matches its original fingerprint. Do not rely on it.')
 }
 // Files attached before the server stored them exist only in the browser that attached them.
 const bytes=await vault(file.id);
 if(!bytes)throw Error(service4?'This file was attached before files were stored on the server. Ask '+(team[file.by]||'the preparer')+' to attach it again.':'Original unavailable in this browser. Open the saved snapshot that contains it.');
 return bytes
}
async function snapshotFiles(space){
 const out={};
 const tasks=Object.values(space.months).flatMap(m=>m.tasks);
 for(const r of space.adjust16||[])if(r.file)tasks.push({files:[r.file]});
 for(const r of space.journals36||[])tasks.push(r);
 for(const pg of space.studio?.pages||[])if(pg.app8)tasks.push(...pg.rows);
 for(const t of tasks){
  for(const f of [...t.files||[],...(t.pp?.items||[]).map(r=>r.file).filter(Boolean)]){
   if(out[f.id])continue;
   const bytes=new Uint8Array(await original(f));let raw='';
   for(let n=0;n<bytes.length;n+=16384)raw+=String.fromCharCode(...bytes.subarray(n,n+16384));
   out[f.id]=btoa(raw)
  }
 }
 return out
}
let pdfEngine;
async function pdfText(bytes){
 if(!pdfEngine){
  const asModule=id=>URL.createObjectURL(new Blob([decodeData(document.getElementById(id).textContent.trim())],{type:'text/javascript'}));
  const pdf=await import(asModule('pdfcore'));
  pdf.GlobalWorkerOptions.workerSrc=asModule('pdfworker');
  pdfEngine=pdf
 }
 const loading=pdfEngine.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useSystemFonts:true,disableFontFace:true,stopAtErrors:true});
 try{
  const pdf=await loading.promise;
  if(pdf.numPages>25)throw Error('Select a shorter invoice.');
  const pages=[];
  for(let n=1;n<=pdf.numPages;n++){
   const content=await (await pdf.getPage(n)).getTextContent();
   let line='',y=null;
   for(const r of content.items){
    if(!r.str)continue;
    if(y!=null&&Math.abs(r.transform[5]-y)>4&&line){pages.push(line);line=''}
    y=r.transform[5];line+=(line?' ':'')+r.str;
    if(r.hasEOL){pages.push(line);line=''}
   }
   if(line)pages.push(line)
  }
  return pages.join('\n')
 }finally{await loading.destroy()}
}


// An archived row that did not change between releases is only stored once.
// Ledger lines that the worker keeps in their own file (gl10.data[..].store) are left out, so a save stays small however big the ledgers are.
function encodeBook(state){
 const dictionary=[],index=new Map();
 function ref(row){
  const key=JSON.stringify(row);
  if(!index.has(key)){index.set(key,dictionary.length);dictionary.push(row)}
  return index.get(key)
 }
 return JSON.stringify({...state,archiveRows:dictionary},function(k,v){return k==='rows'&&this.store?undefined:k==='versions'&&Array.isArray(v)?v.map(ver=>({...ver,items:ver.items.map(ref),review:ver.review.map(ref)})):v})
}
function decodeBook(raw){
 const state=JSON.parse(raw);
 if(!state?.archiveRows)return state;
 for(const space of state.spaces)for(const m of Object.values(space.months))for(const t of m.tasks)for(const v of t.pp?.versions||[]){
  v.items=v.items.map(i=>state.archiveRows[i]);v.review=v.review.map(i=>state.archiveRows[i])
 }
 delete state.archiveRows;return state
}

