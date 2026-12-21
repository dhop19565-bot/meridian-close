'use strict';
// Ledger lines kept as stored files instead of inside the workspace. Run: node test-ledger-files.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{gunzipSync}=require('node:zlib'),{DatabaseSync}=require('node:sqlite');
const {core,database,reviewChanges}=require('./worker.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-ledger-'));
try{
 let store=database(dir);const book=core.decodeBook(store.read().data),w=book.spaces[0],p=w.period,person=w.people[w.actor],rows=[...Array(3000)].map((_,i)=>({e:0,d:p+'-10',j:'V'+i,a:'1000',v:i,text:'Line '+i}));
 w.gl10={rev:1,data:{['0/'+p]:{id:1,e:0,p,rows}},imports:[],notes:{}};assert(store.save(core.encodeBook(book),1));const before=store.read().data.length;
 // An earlier version's workspace is moved once, when the worker opens it
 store.close();store=database(dir);const now=core.decodeBook(store.read().data),g=now.spaces[0].gl10.data['0/'+p],version=store.read().version;
 assert.equal(g.rows,undefined);assert(store.read().data.length<before-100000,'the workspace no longer carries the lines');assert.equal(store.auditRows(1)[0].action,'ledgers moved to files');
 const file=store.getFile(g.store);assert.equal(file.workspace,w.studio.id);assert.equal(file.sha256,g.sha256);assert.deepEqual(JSON.parse(gunzipSync(file.data)),rows);
 store.close();store=database(dir);assert.equal(store.read().version,version,'and not moved again');
 // Lines put back in memory never go back into a save
 g.rows=rows;assert.equal(core.encodeBook(now),store.read().data);
 // The month seal does not depend on whether the lines are loaded, and does notice another file
 const seal=x=>core.monthSeal(x,p),bare=core.decodeBook(store.read().data).spaces[0];assert.equal(seal(now.spaces[0]),seal({...bare,gl10:{...bare.gl10,data:{['0/'+p]:{...g}}}}));
 const save=edit=>{const next=structuredClone(bare);edit(next.gl10.data['0/'+p],next);return reviewChanges(bare,next,person,store.fileInfo).violations.map(v=>v.rule+' '+v.message)};
 assert.deepEqual(save(()=>{}),[]);
 for(const edit of [g=>{g.store=crypto.randomUUID()},g=>{g.sha256='0'},g=>{delete g.store;delete g.sha256}]){const v=save(edit);assert.equal(v.length,1);assert.match(v[0],/file-missing .*Import it again|file-missing .*import it again/)}
 const other=crypto.randomUUID();store.putFile({id:other,workspace:'elsewhere',name:'x',size:1,sha256:'a',at:'now',data:Buffer.from('x')});assert.equal(save(g=>{g.store=other;g.sha256='a'}).length,1,'another workspace’s file');
 store.close();const raw=new DatabaseSync(path.join(dir,'close.sqlite'));assert.equal(raw.prepare('SELECT count(*) n FROM files').get().n,2);raw.close();
 console.log('Ledger files: moved once, kept out of saves, sealed, checked and limited to their workspace.')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
