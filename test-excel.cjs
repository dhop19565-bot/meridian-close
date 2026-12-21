
const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const read=Function(fs.readFileSync(__dirname+'/dist/excel.js','utf8')+'\nreturn workbook')();
// Narrow adapter for this XML fixture. Browser code uses DOMParser.
const xml=txt=>({getElementsByTagNameNS(ns,k){
 const re=new RegExp('<'+k+'(?=[ />])([^>]*?)(?:/>|>([\\s\\S]*?)</'+k+'>)','g');
 return [...txt.matchAll(re)].map(m=>({...xml(m[2]||''),getAttribute(n){return new RegExp('(?:^| )'+n+'="([^"]+)"').exec(m[1])?.[1]??null},textContent:m[2]}))
}});
async function check(){
 const fixture=require('node:child_process').execFileSync('python3',['-c',`
from zipfile import ZipFile,ZIP_DEFLATED
from io import BytesIO
import sys
b=BytesIO()
with ZipFile(b,'w',ZIP_DEFLATED) as z:
 z.writestr('xl/workbook.xml','<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Bank" sheetId="1" r:id="rId1"/></sheets></workbook>')
 z.writestr('xl/_rels/workbook.xml.rels','<Relationships><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
 z.writestr('xl/worksheets/sheet1.xml','<worksheet><sheetData><row r="4"><c r="A4"><v>-15.34</v></c><c r="B4"><f>184000+250</f><v>184250</v></c><c r="C4"><f>1+1</f></c><c r="D4" t="s"><v>1</v></c><c r="E4"><v>123.456</v></c></row></sheetData></worksheet>')
sys.stdout.buffer.write(b.getvalue())
`]);
 const wb=await read(Uint8Array.from(fixture).buffer,xml);
 assert.equal(wb.sheets[0].name,'Bank');
 assert.deepEqual(await wb.cell(0,'$b$4'),{sheet:'Bank',ref:'B4',value:18425000,formula:true});
 assert.equal((await wb.cell(0,'A4')).value,-1534);
 for(const id of ['C4','D4','E4','F4','A4:D4'])await assert.rejects(wb.cell(0,id));
 await assert.rejects(read(new ArrayBuffer(10),xml));
 console.log('Deflated XLSX fixtures passed for cached results, signed balances, missing cells, invalid types and precision.')
}
check().catch(e=>{console.error(e);process.exitCode=1});

