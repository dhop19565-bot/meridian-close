
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
const xml=txt=>({getElementsByTagNameNS(ns,k){
 const re=new RegExp('<'+k+'(?=[ />])([^>]*?)(?:/>|>([\\s\\S]*?)</'+k+'>)','g');
 return [...txt.matchAll(re)].map(m=>({...xml(m[2]||''),getAttribute(n){return new RegExp('(?:^| )'+n+'="([^"]+)"').exec(m[1])?.[1]??null},textContent:m[2]}))
}});
Object.assign(ctx,{File,xml,DecompressionStream});
async function signIn(handler,login,password){
 const res={writeHead(code,h){this.code=code;this.headers=h||{}},end(text){this.text=text}};
 await handler({headers:{host:'localhost',origin:'http://localhost','content-type':'application/x-www-form-urlencoded'},url:'/sign-in',method:'POST',async *[Symbol.asyncIterator](){yield Buffer.from(new URLSearchParams({login,password}).toString())}},res);
 return {...res,cookie:res.headers['Set-Cookie']?.split(';')[0]}
}
async function test20(){
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'meridian-access-'));
 const access=path.join(dir,'access.json'),book=core.create(),w=book.spaces[0];core.studioFor(w);
 const extra=structuredClone(w);extra.studio.id='separate';extra.label='Private workspace';book.spaces.push(extra);
 const users=['editor','viewer'].map(role=>({login:role,password:crypto.randomUUID(),workspace:w.studio.id,role}));
 fs.writeFileSync(access,JSON.stringify(users));
 let data=core.encodeBook(book),v=1;
 const handler=createHandler({read:()=>({data,version:v}),save:s=>{data=s;v++;return true}},html,'localhost',{},{MERIDIAN_ACCESS_FILE:access});
 async function call(user,url='/',method='GET',body='',session=''){
 const headers={host:'localhost','x-meridian':session,'content-type':'application/json','if-match':String(v)};
 if(user)headers.cookie=user.cookie??=(await signIn(handler,user.login,user.password)).cookie;
 const res={writeHead(code){this.code=code},end(text){this.text=text}};
 await handler({headers,url,method,async *[Symbol.asyncIterator](){yield Buffer.from(body)}},res);return res
 }
 assert((await call(null)).text.includes('action="/sign-in"'));assert.equal((await call(null,'/state')).code,401);
 for(const u of users){
 const result=await call(u);assert.equal(result.code,200);
 const meta=JSON.parse(result.text.match(/id="local4" type="application\/json">([^<]*)</)[1]);
 assert(!meta.data.includes('Private workspace'));
 assert.equal((await call(u,'/state','POST',data,meta.session)).code,403);
 assert.equal((await call(u,'/state','POST',meta.data,meta.session)).code,u.role==='editor'?200:403);
 assert.equal(core.decodeBook(data).spaces.length,2)
 }
 fs.rmSync(dir,{recursive:true});console.log('Scoped state, login and server-side viewer restrictions passed.')
}
test20().catch(e=>{console.error(e);process.exitCode=1})
