
'use strict';
const btn15=(label,key,icon='',cl='')=>b(label,'desk'+key,icon,cl);
function ask15(d,input){
 const q=input.trim().toLowerCase();
 if(!q)throw Error('Ask a question about this ledger.');
 const name=x=>String(x||'').toLowerCase();
 const has=s=>s&&(' '+q.replace(/[?!,]/g,'')+' ').includes(' '+name(s)+' ');
 const account=d.accounts.filter(a=>has(a.a)||has(a.n));
 const rules=[[/duplicat/,'dup'],[/unbalanced/,'balance'],[/weekend/,'weekend'],[/no approv|without approv|missing approv/,'missing'],[/self.approv|same poster/,'self'],[/large manual/,'large']];
 const k=rules.find(([pattern])=>pattern.test(q))?.[1];
 const voucher=d.rows.find(r=>has(r.j));
 let rows=d.rows,filter=false;
 if(voucher){rows=rows.filter(r=>r.j===voucher.j);filter=true}
 if(k){rows=rows.filter(r=>d.flags.get(r).includes(k));filter=true}
 const named=d.rows.find(r=>has(r.party)||has(r.by)||has(r.ok));
 if(named){
  const field=has(named.party)?'party':/approved by/.test(q)?'ok':'by';
  rows=rows.filter(r=>has(r[field]));filter=true
 }
 const limit=q.match(/(?:above|over|more than)\s*£?([\d,.]+)(k)?\b/);
 if(limit){const min=money10(limit[1])*(limit[2]?1000:1);rows=rows.filter(r=>Math.abs(r.v)>min);filter=true}
 if(account.length&&!filter)return {accounts:account};
 if(account.length)rows=rows.filter(r=>account.includes(d.accounts.find(a=>a.e===r.e&&a.a===r.a)));
 if(!filter&&/largest|biggest|changes|movements/.test(q))return {accounts:d.accounts.filter(a=>a.delta!=null&&a.delta).slice(0,5)};
 if(!filter&&!/^(?:show )?(?:all )?(?:postings|vouchers|totals|transactions)$/.test(q))throw Error('Try an account name, exact supplier, voucher, poster name or a check listed below.');
 return {rows,totals:totals10(rows)}
}
function askPanel15(q=''){
 const d=data11;
 if(!d?.rows.length)throw Error('Load a general ledger first.');
 show('Ask the ledger',`<div class="wp9"><strong>${esc(entity<0?'All imported companies':entities[entity])} · ${fmt(d.p,true)}</strong>
 ${input('deskQ','Question',q,'placeholder="Why did repairs change?" maxlength="200"')}
 ${btn15('Show answer','Answer','search','primary')}
 <div id="reply15" aria-live="polite"></div><h3>Try a question</h3>
 ${questions15().map((t,i)=>`<div>${btn15(t,'Question:'+i,'','link')}</div>`).join('')}
 <p>Local keyword and exact-name matching. Uses the selected GL month and entity. Review the matched rows. Unsupported wording may be ignored.</p></div>`)
}
function questions15(){
 const a=data11.accounts.find(a=>a.a==='6100')||data11.accounts[0];
 return ['Why did '+a.a+' change?','Show possible duplicates','Show weekend postings','Which postings are over £10,000?','Largest changes','Who posted '+data11.rows[0].j+'?']
}
function answer15(){
 const d=data11,el=$('#reply15');el.innerHTML='';$('.error').textContent='';
 const result=ask15(d,val('deskQ'));
 if(result.accounts){
  el.innerHTML=result.accounts.slice(0,10).map(a=>`<div class="log"><strong>${esc(entities[a.e])}</strong><p>${esc(narrative13(a,d))}</p>${btn15('Trace movement','Trace:'+d.accounts.indexOf(a),'right','link')}</div>`).join('')||'<p>No comparable activity.</p>';return
 }
 const s=result.totals;
 el.innerHTML=`<h3>${result.rows.length} lines · ${issueCount11(d,result.rows)} vouchers</h3><p>Debits ${gbp(s.dr)} · Credits ${gbp(s.cr)} · Net ${gbp(s.net)}</p>`+result.rows.slice(0,40).map(r=>`<div class="log">${glb(r.j,'Journal:'+d.index.get(r),'','link')} · ${esc(label11(r))} · ${gbp(r.v)}<small>${esc(entities[r.e])} · ${esc(r.text)} · Posted by ${esc(r.by||'unknown')} · Approved by ${esc(r.ok||'unknown')}</small></div>`).join('')+(result.rows.length>40?'<small>Showing the first 40 matches.</small>':'')
}
async function handle15(a,x){
 switch(a){
 case 'deskAsk':return askPanel15();
 case 'deskAnswer':return answer15();
 case 'deskQuestion':$('#deskQ').value=questions15()[+x];return answer15();
 case 'deskTrace':return account11(+x);
 default:if(typeof handle16==='function')return handle16(a,x)
 }
}

