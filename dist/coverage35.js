
'use strict';
const map35=[
 ['Month-end close','Local','Recurring checklists, import and bulk edits, dependencies, sign-off, review notes, information requests, month lock and close performance.','nav:0'],
 ['Account reconciliation','Partial','Excel support, roll-forward, open items, accepted-difference limits, matching between any two sources and up to two reviewers. No cloud drive sync.','deskGo:X26'],
 ['General ledger','Local','Import CSV or Excel, drill down to vouchers, compare accounts and review posting metadata.','nav:13'],
 ['Variance analysis','Partial','Period movements, driver explanations and review notes. No autonomous investigation across external systems.','nav:13'],
 ['Transaction monitoring','Partial','Custom rules on refreshed ledger lines. No continuous cross-system policy service.','deskGo:X30'],
 ['Journals','Partial','Write, propose, review and export. Reversing and monthly journals. Check imported postings and reversals. No ERP write-back.','deskGo:X25'],
 ['Billing & revenue','Partial','Contracts, usage tiers, draft invoices and monthly releases. CSV usage reconciliation. No invoice delivery, live event feed or complex performance obligations.','deskGo:X27'],
 ['Cash management','Partial','Statement CSV matching, splits, draft cash entries and a 13-week forecast. No direct bank feeds or payments.','deskGo:X31'],
 ['Bills & prepayments','Partial','Bills, payments and due dates entered manually. Invoice detection and prepayment workpapers run separately.','deskGo:X35B'],
 ['Invoice review','Local','Extract service dates, review proposed deferrals and update schedules. Scanned image OCR is unavailable.','nav:6'],
 ['Fixed assets','Partial','Cost, depreciation and disposal calculations. No revaluation history or book and tax ledgers.','deskGo:X28'],
 ['Lease accounting','Partial','Level monthly payments in arrears and a discounted liability. No changes of terms or indexed rents.','deskGo:X35L'],
 ['Intercompany','Partial','Reciprocal and split matches, draft counter-entries and selected GBP eliminations. Foreign currency balances can be revalued. A group trial balance translates foreign companies and applies typed eliminations. No minority interests or acquisition accounting.','deskGo:X32'],
 ['Treasury','Partial','Interest and valuation movements from supplied values. No pricing feed.','deskGo:X29'],
 ['Reporting','Partial','Filter by dimensions, calculate two account groups, compare budgets and export Excel. No live spreadsheet add-in.','deskGo:X33'],
 ['Allocations','Partial','Reviewed weighted cost splits. Source tagging and accounting entries remain manual.','deskGo:X35S'],
 ['Custom apps & ledgers','Partial','Create user-defined records, calculations, workflows and workpapers. No general posting engine.','nav:11'],
 ['Workflow automation','Partial','Plain-language rules, visual editing and optional local worker. Only supported triggers and actions can run.','nav:7'],
 ['AI review & agent access','Partial','Personal work queue, optional AI extraction and prioritisation, four read-only local MCP tools. No hosted agent service.','nav:9'],
 ['ERP connectivity','Partial','File imports and a configurable read-only Dynamics adapter. Live tenant validation outstanding.','nav:13'],
 ['ERP replacement','Gap','No authoritative multi-currency books, posting periods, complete subledgers or tax engine.'],
 ['Connected systems','Partial','The local worker can post to one Slack or Teams channel. No NetSuite, CRM, payroll, banking or document-drive connectors.'],
 ['Production controls','Partial','The local worker enforces sign-in, roles, approvals and month locks, with a tamper-evident audit log. No hosting, tenant isolation or SSO.'],
 ['Controls testing','Partial','Controls library, random samples, review and issues. No framework mapping, risk register or certifications.','deskGo:X43']
];
function coverage35(){
 return `<div class="intro9 pair"><div><strong>V35 · Product map</strong><p>Comparison with Numeric’s public descriptions. Local means the listed workflow runs here. Partial means a narrower implementation. A gap is unavailable. No production equivalence has been verified.</p></div>${btn15('Download map','X35CSV','download')}</div><div class="surface">${map35.map(([title,state,detail,cmd])=>`<div class="coverage35"><div><strong>${esc(title)}</strong><small class="badge s${state==='Local'?3:state==='Gap'?5:1}">${state}</small></div><span>${esc(detail)}</span>${cmd?b('Open',cmd,'right','link'):''}</div>`).join('')}</div>`
}
modules16.push({id:'X35',name:'Product map',body:coverage35,handle:()=>csv10('Meridian-V35-coverage',[['Area','Status','Scope'],...map35.map(r=>r.slice(0,3))])})

