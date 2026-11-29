import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {createHash,randomUUID} from "node:crypto";
const source=fs.readFileSync(new URL("../lib/welcome-email.js",import.meta.url),"utf8").replace(/^import .*;\n/gm,"").replace(/^export /gm,"");
function fixture(){
 const records=new Map(),calls=[];
 let queue=Promise.resolve();
 const db={collection:n=>({doc:id=>({path:n+"/"+id})}),runTransaction(fn){const run=queue.then(async()=>{const writes=[];const result=await fn({get:async r=>({exists:records.has(r.path),data:()=>records.get(r.path)}),set:(r,d,o)=>writes.push([r,d,o])});for(const [r,d,o] of writes)records.set(r.path,o?.merge?{...records.get(r.path),...d}:d);return result;});queue=run.catch(()=>{});return run;}};
 const env={VERCEL_ENV:"production",RESEND_API_KEY:"fake",RESEND_FROM_EMAIL:"alerts@kenjismarttools.com"};
 const ctx=vm.createContext({createHash,randomUUID,Date,AbortSignal,FieldValue:{serverTimestamp:()=>new Date()},process:{env},fetch:()=>{throw Error("unexpected network");}});
 vm.runInContext(source,ctx);
 const now=Date.parse("2026-11-30T00:00:00Z"),user={uid:"new-uid",email:"new@example.com",emailVerified:true,disabled:false,metadata:{creationTime:"2026-11-29T09:00:00Z"}};
 const send=async(url,o)=>{calls.push({url,o});return {ok:true,json:async()=>({id:"mock-message"})};};
 const run=opts=>ctx.sendWelcomeEmail({db,user,now,send,env,...opts});
 return {records,calls,run,user,now,env};
}
test("one verified new account sends branded email once, even concurrently",async()=>{
 const f=fixture();await Promise.all([f.run(),f.run()]);assert.equal((await f.run()).status,"sent");assert.equal(f.calls.length,1);
 const p=JSON.parse(f.calls[0].o.body);assert.match(p.subject,/Welcome to the AI World/);assert.equal(p.to[0],f.user.email);assert.equal(p.reply_to,"support@kenjismarttools.com");assert.match(p.html,/Account successfully verified/);assert.match(p.from,/KENJI Smart Tools/);assert.ok(!p.html.includes("free AI Credits"));
});
test("preview, existing, disabled and unverified accounts do not send",async()=>{
 const f=fixture();for(const user of [{...f.user,emailVerified:false},{...f.user,disabled:true},{...f.user,metadata:{creationTime:"2026-01-01T00:00:00Z"}}])assert.equal((await f.run({user})).status,"ineligible");
 assert.equal((await f.run({env:{...f.env,VERCEL_ENV:"preview"}})).status,"disabled");assert.equal(f.calls.length,0);
 assert.equal((await f.run({env:{...f.env,RESEND_FROM_EMAIL:"personal@gmail.com"}})).status,"not_configured");
});
test("ambiguous provider failure can retry with same key only inside provider window",async()=>{
 const f=fixture();let key;const send=async(u,o)=>{key=o.headers["Idempotency-Key"];throw Error("timeout");};assert.equal((await f.run({send})).status,"pending");
 await f.run();assert.equal(f.calls[0].o.headers["Idempotency-Key"],key);
 const g=fixture();await g.run({send});assert.equal((await g.run({now:g.now+21*3600000})).status,"review");assert.equal(g.calls.length,0);
});
test("server uses verified token and account record; optional marketing stays separate",()=>{
 const api=fs.readFileSync(new URL("../api/account-billing.js",import.meta.url),"utf8");assert.match(api,/verifyIdToken\(token, true\)/);assert.match(api,/person\.email\.toLowerCase\(\) !== identity\.email\.toLowerCase\(\)/);
 const m=fs.readFileSync(new URL("../lib/marketing-followups.js",import.meta.url),"utf8");assert.match(m,/x\.id!=="welcome"\|\|born<WELCOME_CUTOFF/);
});
