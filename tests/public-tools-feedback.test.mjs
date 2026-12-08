import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {createHmac,randomUUID} from "node:crypto";
import {isIP} from "node:net";
const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),"utf8");
import {freeTools} from "../assets/kenji-free-tools.mjs";
import {toolIcons} from "../assets/kenji-tool-icons.mjs";
test("all twelve free tools have glass tile SVG icons",()=>{assert.equal(Object.keys(toolIcons).length,12);for(const tool of freeTools){assert.match(toolIcons[tool.id],/<svg\b/);assert.match(toolIcons[tool.id],/k3-shine/);assert.match(toolIcons[tool.id],/k3-g/);}});
const home=read("index.html"), local=read("browser-tools.html");
test("12 local utilities require verified account; AI retains gate",()=>{
 for(const p of ["browser-tools.html","age-calculator.html","case-converter.html","json-formatter.html","password-generator.html","percentage-calculator.html","tip-calculator.html","unit-converter.html","word-counter.html"]){
   const s=read(p);assert.match(s,/<main hidden inert>/);assert.match(s,/kenji-free-auth\.mjs/);
 }
 const ai=read("ai-customer-reply.html"), gate=read("assets/kenji-member-gate.js");
 assert.match(ai,/data-kenji-unlock hidden/);
 assert.match(ai,/data-kenji-locked aria-label/);
 assert.match(gate,/await f\.auth\.authStateReady\(\)/);
 assert.match(gate,/if\(accessState==="verified"\)return/);
 assert.match(gate,/if\(accessState==="checking"\)return/);
 assert.match(gate,/e\.preventDefault\(\);e\.stopImmediatePropagation\(\)/);
 assert.match(gate,/if\(preview&&user\?\.emailVerified\)\{paint\(true\);return;\}/);
 const workspace=read("assets/kenji-free-workspace.mjs");
 assert.match(workspace,/user=auth\.currentUser;if\(user\?\.emailVerified\)\{if\(gate\.open\)gate\.close\(\);return true;\}/);
 assert.doesNotMatch(workspace,/if\(updateHash&&!await requireTool\(tool\.id\)\)return/);
 assert.match(workspace,/user=ready\?\(auth\?\.currentUser\|\|null\):null/);
 assert.match(workspace,/if\(user\?\.emailVerified&&frame\.getAttribute\("src"\)!==src\)\{startLoading\(\);frame\.src=src;/);
 assert.match(workspace,/accessButton\.onclick=\(\)=>void requireTool\(select\.value\)/);
 assert.match(workspace,/if\(!ready\|\|!auth\?\.currentUser\?\.emailVerified\)\{e\.preventDefault\(\);void requireTool/);
 assert.ok(workspace.indexOf('show(location.hash.slice(1),false);')<workspace.indexOf('await (window.__kenjiWorkspaceAuthReady'));
 assert.match(workspace,/if\(!next\?\.emailVerified\)\{frame\.hidden=true;frame\.src="about:blank"/);
 assert.match(workspace,/frame\.hidden=!user\?\.emailVerified/);
 assert.match(read("api/generate-reply.js"),/verifyIdToken/);
 assert.match(local,/id="wa-phone"/);
 assert.doesNotMatch(home,/id="wa-phone"/);
 assert.equal(freeTools.length,12);
 assert.equal(new Set(freeTools.map(t=>t.id)).size,12);
 for(const tool of freeTools){assert.ok(home.includes("/workspace/?mode=free#"+tool.id),tool.id);const [page,anchor]=tool.href.slice(1).split("#");const source=read(page);if(anchor)assert.ok(source.includes(`id="${anchor}"`),tool.id);}
 assert.match(read("workspace/index.html"),/kenji-free-workspace\.mjs/);
 assert.doesNotMatch(home,/id="invoice-preview"|id="img-width"|id="qrcode"/);
 for(const id of ["qr","invoice","image"]) {assert.ok(home.includes("/workspace/?mode=free#"+id));assert.ok(local.includes('id="'+id+'"'));}
 assert.match(read("sitemap.xml"),/browser-tools\.html/);
 assert.match(home,/action:"public_submit"/);
 assert.doesNotMatch(home,/Submitting opens a pre-filled email/);
});
test("local tools script parses and tolerates absent image fields",()=>{
 const ctx=vm.createContext({document:{getElementById:()=>null}});
 vm.runInContext(read("assets/kenji-local-tools.js"),ctx);
 assert.equal(typeof ctx.makeWa,"function");
});
function fixture(verified=false){
 const records=new Map();
 const collection=path=>({doc:id=>ref(path+"/"+id),where(field,op,start){return {orderBy(){return {limit(n){return {async get(){const docs=[...records].filter(([k,v])=>k.startsWith(path+"/")&&v[field] instanceof Date&&v[field]>=start).slice(0,n).map(([k])=>snap(k));return {size:docs.length,docs};}};}};}};}});
 const ref=path=>({path,get:async()=>snap(path),collection:name=>collection(path+"/"+name)});
 const snap=path=>({exists:records.has(path),data:()=>{const v=structuredClone(records.get(path));if(v?.completedAt instanceof Date){const d=v.completedAt;v.completedAt={toDate:()=>d};}return v;}});
 let queue=Promise.resolve(),authChecks=0;
 const db={collection,runTransaction(fn){
   const run=queue.then(async()=>{const writes=[];
     const result=await fn({get:async r=>snap(r.path),create:(r,data)=>writes.push({r,data,create:true}),set:(r,data,options)=>writes.push({r,data,options})});
     for(const {r,data,create,options} of writes){if(create&&records.has(r.path))throw Error("duplicate");records.set(r.path,structuredClone(options?.merge?{...records.get(r.path),...data}:data));}return result;
   });queue=run.catch(()=>{});return run;
 }};
 const ctx=vm.createContext({createHmac,randomUUID,isIP,Date,process:{env:{VERCEL_ENV:"production"}},FieldValue:{serverTimestamp:()=>new Date()},mockServices:{db,secret:"mock-only",auth:{verifyIdToken:async()=>{authChecks++;if(verified)return {uid:"test-user",email_verified:true,email:"test@example.test"};throw Error("not authorized");},getUser:async()=>({uid:"test-user",emailVerified:true,email:"test@example.test"})}}});
 vm.runInContext(read("api/member-feedback.js").replace(/^import .*;\n/gm,"").replace("export default async function","async function"),ctx);
 vm.runInContext("services=()=>mockServices",ctx);
 const body={action:"public_submit",id:randomUUID(),rating:5,topic:"Existing tools",comment:"Very useful",device:"mobile",contactConsent:false,contact:""};
 async function send(b=body,headers={}){
   const res={setHeader(){},status(n){this.code=n;return this;},json(b){this.body=b;return this;}};
   await ctx.handler({method:"POST",headers:{host:"kenjismarttools.com",origin:"https://kenjismarttools.com","content-type":"application/json","x-vercel-forwarded-for":"192.0.2.1",...headers},body:b},res);
   return res;
 }
 return {records,body,send,authChecks:()=>authChecks};
}
test("guest feedback creates one record with no email and is idempotent",async()=>{
 const f=fixture();
 const responses=await Promise.all([f.send(),f.send()]);assert.ok(responses.every(r=>r.code===201));
 const record=f.records.get("memberFeedback/"+f.body.id);assert.equal(record.source,"guest");assert.equal(record.rating,5);assert.equal(record.ticketId,null);assert.ok(!("contact" in record));assert.equal(f.authChecks(),0);
 const daily=[...f.records].find(([k])=>k.startsWith("feedbackDaily/"))[1];assert.equal(daily.total,1);assert.equal(daily.guestTotal,1);
 assert.equal((await f.send({...f.body,comment:"changed"})).code,409);
});
test("guest validation, origin and daily limit reject abuse",async()=>{
 const f=fixture();
 assert.equal((await f.send({...f.body,rating:6})).code,400);
 assert.equal((await f.send({...f.body,topic:"__proto__"})).code,400);
 assert.equal((await f.send({...f.body,comment:"secret sk_live_example"})).code,400);
 assert.equal((await f.send(f.body,{origin:"https://example.org"})).code,403);
 assert.equal((await f.send(f.body,{"x-vercel-forwarded-for":"bad"})).code,503);
 for(let i=0;i<3;i++)assert.equal((await f.send({...f.body,id:randomUUID()})).code,201);
 assert.equal((await f.send({...f.body,id:randomUUID()})).code,429);
 assert.equal((await f.send({action:"list"})).code,401);
 assert.equal((await f.send({action:"submit"})).code,401);
});
test("contact requires consent; guest contact stays in linked support ticket",async()=>{
 const f=fixture();
 assert.equal((await f.send({...f.body,contact:"someone@example.com"})).code,201);
 assert.ok(![...f.records.keys()].some(k=>k.startsWith("supportTickets/")));
 const b={...f.body,id:randomUUID(),contactConsent:true,contact:"person@example.com"};
 assert.equal((await f.send(b)).code,201);
 const r=f.records.get("memberFeedback/"+b.id);const ticket=f.records.get("supportTickets/"+r.ticketId);
 assert.equal(ticket.contact,b.contact);assert.equal(ticket.verified,false);assert.ok(!("contact" in r));
});

test("embedded free tool shares parent auth and never initializes independent Firebase for valid workspace",async()=>{
 const code=read("assets/kenji-free-auth.mjs").split("// Embedded workspace displays")[0];
 const child={location:{origin:"https://example.test"}};
 const shared={auth:{currentUser:{emailVerified:true}}};
 child.parent={location:{origin:child.location.origin,pathname:"/workspace/"},document:{getElementById:()=>({contentWindow:child})},__kenjiWorkspaceAuthReady:Promise.resolve(shared)};
 const get=vm.runInNewContext(code+"\ngetAuthSource",{window:child,location:child.location});
 assert.equal(await get(),shared);
 child.parent.location.pathname="/workspace/index.html";
 assert.equal(await get(),shared);
});

test("tool views deduplicate by network and tool and reject invalid IDs",async()=>{
 const f=fixture();
 const results=await Promise.all([f.send({action:"tool_view",tool:"qr"}),f.send({action:"tool_view",tool:"qr"})]);
 assert.ok(results.every(r=>r.code===200&&r.body.views===1));
 assert.equal((await f.send({action:"tool_view",tool:"whatsapp"})).body.views,1);
 assert.equal((await f.send({action:"tool_view",tool:"__proto__"})).code,400);
 const counts=await f.send({action:"tool_counts"});assert.equal(counts.code,200);assert.equal(Object.keys(counts.body.tools).length,12);assert.equal(counts.body.tools.qr.views,1);assert.equal(counts.body.tools.invoice.views,0);
 assert.equal((await f.send({action:"tool_like",tool:"qr",liked:true})).code,401);
});
test("verified tool likes are idempotent and reversible",async()=>{
 const f=fixture(true),headers={authorization:"Bearer test-token"};
 const add={action:"tool_like",tool:"qr",liked:true};
 const results=await Promise.all([f.send(add,headers),f.send(add,headers)]);
 assert.ok(results.every(r=>r.code===200&&r.body.likes===1&&r.body.liked));
 assert.equal((await f.send({action:"tool_status",tool:"qr"},headers)).body.liked,true);
 assert.equal((await f.send({...add,liked:false},headers)).body.likes,0);
 assert.equal((await f.send({...add,liked:false},headers)).body.likes,0);
 assert.equal((await f.send({...add,liked:"true"},headers)).code,400);
});

test("weekly insights isolates member data and excludes refunded and old entries",async()=>{
 const f=fixture(true),headers={authorization:"Bearer test-token"},now=new Date();
 const entry={type:"ai_reply_usage",status:"completed",credits:-5,completedAt:now};
 f.records.set("users/test-user/creditLedger/a",entry);
 f.records.set("users/test-user/creditLedger/b",{...entry,status:"refunded"});
 f.records.set("users/test-user/creditLedger/c",{...entry,completedAt:new Date(Date.now()-8*86400000)});
 f.records.set("users/other/creditLedger/a",{...entry,credits:-99});
 assert.equal((await f.send({action:"member_tool_use",tool:"qr"},headers)).code,200);
 assert.equal((await f.send({action:"member_tool_use",tool:"qr"},headers)).code,200);
 assert.equal((await f.send({action:"member_tool_use",tool:"image"},headers)).code,200);
 assert.equal((await f.send({action:"member_tool_use",tool:"invalid"},headers)).code,400);
 const r=await f.send({action:"weekly_insights",uid:"other"},headers);
 assert.equal(r.code,200);assert.equal(r.body.days.length,7);assert.equal(r.body.requests,1);assert.equal(r.body.credits,5);assert.equal(r.body.tools,2);
 assert.equal((await f.send({action:"weekly_insights"})).code,401);
 assert.equal((await fixture().send({action:"weekly_insights"},headers)).code,403);
});
