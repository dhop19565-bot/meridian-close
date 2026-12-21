
'use strict';
// Read only the workbook directory, its relationships and the selected worksheet.
async function xlsxDirectory(buffer){
 const fail=()=>{throw Error('Choose a standard, unencrypted .xlsx workbook under 20 MB.')};
 if(buffer.byteLength<22||buffer.byteLength>20e6)fail();
 const v=new DataView(buffer),u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
 let end=buffer.byteLength-22;
 while(end>=0&&end>=buffer.byteLength-65557&&u32(end)!==0x06054b50)end--;
 if(end<0||u32(end)!==0x06054b50||u16(end+10)>5000)fail();
 const files=new Map(),decode=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 let pos=u32(end+16);
 for(let i=0;i<u16(end+10);i++){
  if(pos+46>end||u32(pos)!==0x02014b50||u16(pos+8)&1)fail();
  const len=u16(pos+28),name=decode(new Uint8Array(buffer,pos+46,len));
  if(files.has(name))fail();
  files.set(name,{offset:u32(pos+42),size:u32(pos+24),length:u32(pos+20),method:u16(pos+10),crc:u32(pos+16)});
  pos+=46+len+u16(pos+30)+u16(pos+32)
 }
 async function read(path){
  const f=files.get(path);
  if(!f||f.offset+30>end||u32(f.offset)!==0x04034b50||![0,8].includes(f.method))fail();
  if(f.size>12e6)throw Error('That sheet is too large. Use a smaller workbook or the workpaper CSV.');
  const start=f.offset+30+u16(f.offset+26)+u16(f.offset+28);
  if(start+f.length>end)fail();
  let bytes=new Uint8Array(buffer,start,f.length);
  if(f.method===8){
   if(typeof DecompressionStream==='undefined')throw Error('This browser cannot read XLSX. Use a current desktop browser or the CSV template.');
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   bytes=new Uint8Array(f.size);let offset=0;
   for(;;){
    const chunk=await reader.read();if(chunk.done)break;
    if(offset+chunk.value.length>f.size){await reader.cancel();fail()}
    bytes.set(chunk.value,offset);offset+=chunk.value.length
   }
   if(offset!==f.size)fail()
  }
  if(bytes.length!==f.size)fail();
  const table=new Uint32Array(256);
  for(let n=0;n<256;n++){let c=n;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);table[n]=c}
  let checksum=0xffffffff;
  for(const byte of bytes)checksum=(checksum>>>8)^table[(checksum^byte)&255];
  if(((checksum^0xffffffff)>>>0)!==f.crc)fail();
  const xml=decode(bytes);
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))fail();
  return xml
 }
 return read
}
const xmlNodes=(doc,tag)=>Array.from(doc.getElementsByTagNameNS('*',tag));
function readXml(text){
 const doc=new DOMParser().parseFromString(text,'application/xml');
 if(xmlNodes(doc,'parsererror').length)throw Error('The worksheet XML is not valid.');
 return doc
}
async function workbook(buffer,parse=readXml){
 const read=await xlsxDirectory(buffer);
 const doc=parse(await read('xl/workbook.xml')),rels=parse(await read('xl/_rels/workbook.xml.rels'));
 const map=new Map();
 for(const r of xmlNodes(rels,'Relationship')){
  if(r.getAttribute('TargetMode')==='External'||!r.getAttribute('Type')?.endsWith('/worksheet'))continue;
  const path=r.getAttribute('Target')||'';
  const normalized=path.startsWith('/')?path.slice(1):'xl/'+path.replace(/^\.\//,'');
  if(/^xl\/worksheets\/[^/]+\.xml$/.test(normalized))map.set(r.getAttribute('Id'),normalized)
 }
 const sheets=xmlNodes(doc,'sheet').map(el=>({name:el.getAttribute('name'),path:map.get(el.getAttribute('r:id')||el.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'))})).filter(s=>s.path);
 if(!sheets.length)throw Error('No readable worksheets found.');
 let lastPath,cached;
 async function cell(i,addr){
  const ref=addr.replaceAll('$','').trim().toUpperCase();
  if(!/^[A-Z]{1,3}[1-9]\d{0,6}$/.test(ref)||!sheets[i])throw Error('Choose a sheet and enter a single cell, e.g. F24.');
  if(lastPath!==sheets[i].path){
   const doc=parse(await read(sheets[i].path)),lookup=new Map();
   for(const c of xmlNodes(doc,'c')){
    const key=c.getAttribute('r');
    if(key&&lookup.has(key))throw Error('Duplicate cell in workbook.');
    if(key)lookup.set(key,c)
   }
   cached=lookup;lastPath=sheets[i].path
  }
  const c=cached.get(ref);
  if(!c||!['n','',null].includes(c.getAttribute('t')))throw Error('Choose a numeric balance cell. Text, errors and empty cells cannot be used.');
  const raw=xmlNodes(c,'v')[0]?.textContent?.trim();
  if(!raw)throw Error('No saved result. Recalculate in Excel, save and choose the file again.');
  const num=Number(raw);
  if(!Number.isFinite(num)||Math.abs(num)>99999999999.99||Math.abs(num*100-Math.round(num*100))>0.0001)throw Error('Use a signed balance in GBP with at most two decimals. Round in Excel first.');
  return {sheet:sheets[i].name,ref,value:Math.round(num*100),formula:xmlNodes(c,'f').length>0}
 }
 return {sheets,cell}
}
let excelChoice=null;
function excelTools(t){
 return `<details class="xlbox"><summary>Read balance from Excel</summary><p>Choose a saved .xlsx file. The original workbook, mapped cell and amount are saved with this task. A copy is available next month. Verify the entity, period and sign before applying.</p>
 <label>Excel workpaper<input id="xlFile" type="file" accept=".xlsx"></label>
 <div class="cols"><label>Sheet<select id="xlSheet" disabled><option>Choose a file</option></select></label>${input('xlRef','Balance cell',t.mapping?.ref||'','placeholder="F24" maxlength="14"')}</div>
 ${b('Preview cell','xlPreview','search')}<div id="xlResult" aria-live="polite"></div></details>`
}
function excelStatus(message){
 const result=$('#xlResult');
 if(result)result.textContent=message
}
async function pickExcel(){
 const file=$('#xlFile').files[0],token={file};
 excelChoice=token;
 $('#xlSheet').disabled=true;$('#xlSheet').innerHTML='<option>Choose a file</option>';
 excelStatus(file?'Reading workbook…':'');
 if(!file)return;
 try{
  if(file.size>20e6||!file.name.toLowerCase().endsWith('.xlsx'))throw Error('Choose an .xlsx file under 20 MB.');
  const book=await workbook(await file.arrayBuffer());
  if(token!==excelChoice||$('#xlFile')?.files[0]!==file)return;
  token.book=book;
  const previous=findTask(month(),selected)?.mapping?.sheet;
  const index=book.sheets.findIndex(s=>s.name===previous);
  $('#xlSheet').innerHTML=options(book.sheets.map(s=>s.name),Math.max(index,0));
  $('#xlSheet').disabled=false;
  excelStatus(previous&&index<0?'Last month’s sheet was not found. Confirm the new sheet.':'')
 }catch(e){if(token===excelChoice)excelStatus(e.message)}
}
async function previewCell(){
 const token=excelChoice;
 if(!token?.book)return excelStatus('Choose an Excel workpaper first.');
 const i=+val('xlSheet'),addr=val('xlRef');
 token.preview=null;excelStatus('Checking balance…');
 try{
  const result=await token.book.cell(i,addr);
  if(token!==excelChoice||!$('#xlFile')||+val('xlSheet')!==i||val('xlRef')!==addr)return;
  const delta=val('gl').trim()?gbp(pennies(val('gl'))-result.value):'GL missing';
  token.preview={...result,i,addr};
  $('#xlResult').innerHTML=`<div class="log"><b>${esc(result.sheet)}!${result.ref} · ${gbp(result.value)}</b><br>Difference · ${delta}
  ${result.formula?'<p class="warn">Saved formula result. Recalculate and save in Excel first if the workbook has changed.</p>':''}
  <br>${b(findTask(month(),selected)?.pp?'Save supporting copy':'Use this balance','xlUse','','primary')}</div>`
 }catch(e){if(token===excelChoice)excelStatus(e.message)}
}
async function applyCell(){
 const v=excelChoice?.preview;
 if(!v||val('xlRef')!==v.addr||+val('xlSheet')!==v.i||$('#xlFile').files[0]!==excelChoice.file)throw Error('Preview the selected cell first.');
 const token=excelChoice,row=findTask(month(),selected);
 if(row&&(row.owner!==db.actor||row.phase>=2))throw Error('Reopen this task as its preparer before adding a file.');
 const stored=await archiveFile(token.file);
 if(token!==excelChoice||token.preview!==v||!panel.open||!$('#xlFile')||val('xlRef')!==v.addr||+val('xlSheet')!==v.i)return;
 const proof=excelChoice.file.name+' · '+v.sheet+'!'+v.ref+(v.formula?' · saved formula result':'');
 if(findTask(month(),selected)?.pp){
  const t=findTask(month(),selected);t.files??=[];t.files.push({...stored,sheet:v.sheet,ref:v.ref,proof,value:v.value});
  note(month(),t,db.actor,'Supporting file added · '+proof+' · '+gbp(v.value));persist();task(t.id);return
 }
 $('#source').value=amount(v.value);$('#proof').value=proof;
 $('#source').dispatchEvent(new Event('input',{bubbles:true}));
 excelChoice.applied={...stored,sheet:v.sheet,ref:v.ref,proof,value:v.value};

 excelStatus('Balance copied. Save evidence to commit the change.')
}

