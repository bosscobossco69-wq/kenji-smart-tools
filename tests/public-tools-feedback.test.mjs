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
test("Guests can use the 12 local utilities; AI retains its verified account gate",()=>{
 for(const p of ["browser-tools.html","age-calculator.html","case-converter.html","json-formatter.html","password-generator.html","percentage-calculator.html","tip-calculator.html","unit-converter.html","word-counter.html"]){
   const s=read(p);assert.match(s,/<main\b/);assert.doesNotMatch(s,/<main\b[^>]*\b(?:hidden|inert)\b[^>]*>/);assert.match(s,/kenji-free-auth\.mjs/);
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
 assert.doesNotMatch(workspace,/authReady|requireTool|emailVerified/);
 assert.match(workspace,/frame\.src = src/);
 assert.doesNotMatch(home,/toolDialog|toolAuthReady/);
 assert.match(read("api/generate-reply.js"),/verifyIdToken/);
 assert.match(local,/id="wa-phone"/);
 assert.doesNotMatch(home,/id="wa-phone"/);
 assert.equal(freeTools.length,12);
 assert.equal(new Set(freeTools.map(t=>t.id)).size,12);
 const standalone = {
   qr: "qr-code-generator",
   whatsapp: "whatsapp-link-generator",
   invoice: "invoice-generator",
   image: "image-resizer",
 };
 for (const tool of freeTools) {
   const [page, anchor] = tool.href.slice(1).split("#");
   const publicPage = standalone[tool.id] ? standalone[tool.id] + ".html" : page;
   assert.ok(home.includes(`data-tool="${tool.id}" href="/${publicPage}"`), tool.id);
   assert.match(read(publicPage), /<main\b/);
   if (anchor) assert.ok(read(page).includes(`id="${anchor}"`), tool.id);
 }
 assert.match(read("workspace/index.html"),/kenji-free-workspace\.mjs/);
 assert.doesNotMatch(home,/id="invoice-preview"|id="img-width"|id="qrcode"/);
 assert.match(read("sitemap.xml"),/browser-tools\.html/);
 assert.match(home,/action:"public_submit"/);
 assert.doesNotMatch(home,/Submitting opens a pre-filled email/);
});
test("local tools script parses and tolerates absent image fields",()=>{
 const ctx=vm.createContext({document:{getElementById:()=>null}});
 vm.runInContext(read("assets/kenji-local-tools.js"),ctx);
 assert.equal(typeof ctx.makeWa,"function");
});
function fixture(){
 const records=new Map();
 const ref=path=>({path});
 const snap=path=>({exists:records.has(path),data:()=>structuredClone(records.get(path))});
 let queue=Promise.resolve(),authChecks=0;
 const db={collection:name=>({doc:id=>ref(name+"/"+id)}),runTransaction(fn){
   const run=queue.then(async()=>{const writes=[];
     const result=await fn({get:async r=>snap(r.path),create:(r,data)=>writes.push({r,data,create:true}),set:(r,data,options)=>writes.push({r,data,options})});
     for(const {r,data,create,options} of writes){if(create&&records.has(r.path))throw Error("duplicate");records.set(r.path,structuredClone(options?.merge?{...records.get(r.path),...data}:data));}return result;
   });queue=run.catch(()=>{});return run;
 }};
 const ctx=vm.createContext({createHmac,randomUUID,isIP,Date,process:{env:{VERCEL_ENV:"production"}},FieldValue:{serverTimestamp:()=>new Date()},mockServices:{db,secret:"mock-only",auth:{verifyIdToken:async()=>{authChecks++;throw Error("not authorized");}}}});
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

test("AI and free tools share the verified parent session, including both workspace URLs",async()=>{
 const {getToolSession}=await import("../assets/kenji-tool-session.mjs");
 const child={location:{origin:"https://example.test"}};
 let frameId="tool-frame";
 let localCalls=0;
 const local=()=>{localCalls++;return {auth:{currentUser:null}};};
 const shared={auth:{currentUser:{emailVerified:true}}};
 child.parent={location:{origin:child.location.origin,pathname:"/workspace/"},document:{getElementById:id=>id===frameId?{contentWindow:child}:null},__kenjiWorkspaceAuthReady:Promise.resolve(shared)};
 for(const path of ["/workspace/","/workspace/index.html"]){
  child.parent.location.pathname=path;
  for(const id of ["tool-frame","ai-tool-frame"]){
   frameId=id;
   assert.equal(await getToolSession(id,child,local),shared);
  }
 }
 child.parent.__kenjiWorkspaceAuthReady=Promise.reject(new Error("workspace unavailable"));
 await assert.rejects(getToolSession("ai-tool-frame",child,local),/workspace unavailable/);
 assert.equal(localCalls,0);
 child.parent=child;
 assert.equal((await getToolSession("ai-tool-frame",child,local)).auth.currentUser,null);
 assert.equal(localCalls,1);
 assert.match(read("ai-customer-reply.html"),/getToolSession\("ai-tool-frame"\)/);
 assert.match(read("assets/kenji-member-gate.js"),/getToolSession\("ai-tool-frame"\)/);
 assert.doesNotMatch(read("assets/kenji-free-auth.mjs"),/getToolSession|emailVerified/);
});


test("guest account stays open after sign-out and paid flows prompt before checkout", () => {
  const account = read("workspace/account.html");
  const billing = read("workspace/billing.html");
  assert.match(account, /id="guestAccount"/);
  assert.match(account, /data-private-account hidden/);
  assert.doesNotMatch(account, /if\(!user\)\{location\.replace/);
  assert.match(billing, /paidGate\.showModal\(\)/);
  assert.match(billing, /if\(!currentUser\)\{signInFor\(/);
  for (const path of ["workspace/login.html", "workspace/signup.html"]) {
    const source = read(path);
    assert.match(source, /class="auth-privacy"><a href="\/privacy\.html"/);
    assert.ok(source.includes("plan-(?:lite|pro|pro_plus|ultra)"));
  }
});
