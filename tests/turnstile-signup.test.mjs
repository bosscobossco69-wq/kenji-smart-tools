import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/turnstile-verify.js";
test("Turnstile rejects invalid requests and fails closed",async()=>{
 const old={...process.env}, originalFetch=globalThis.fetch;
 const host="kenjismarttools.com";
 process.env.VERCEL_ENV="production";
 process.env.TURNSTILE_SITE_KEY="unit-test-public";
 process.env.TURNSTILE_SECRET_KEY="unit-test-private";
 delete process.env.TURNSTILE_SERVER_SIGNUP_ENABLED;
 async function call(overrides={}){
  const req={method:"POST",headers:{host,origin:"https://"+host,"content-type":"application/json"},body:{token:"test"},...overrides};
  const res={code:0,data:null,setHeader(){},status(n){this.code=n;return this;},json(data){this.data=data;return this;}};
  await handler(req,res);return res;
 }
 try{
  const config=await call({method:"GET"});
  assert.equal(config.code,200);assert.equal(config.data.registrationEnabled,false);assert.equal(JSON.stringify(config.data).includes("unit-test-private"),false);
  assert.equal((await call({headers:{host:"evil.example"}})).code,403);
  assert.equal((await call({body:{}})).code,400);
  for(const result of [{success:false},{success:true,action:"login",hostname:host},{success:true,action:"signup",hostname:"evil.example"}]){
   globalThis.fetch=async()=>({ok:true,json:async()=>result});
   assert.equal((await call()).code,403);
  }
  globalThis.fetch=async()=>({ok:true,json:async()=>({success:true,action:"signup",hostname:host})});
  assert.equal((await call()).code,200);
  assert.equal((await call({body:{token:"test",operation:"create_account",name:"Test",email:"test@example.com",password:"test-password"}})).code,503);
  globalThis.fetch=async()=>{throw Error("network");};
  assert.equal((await call()).code,503);
 }finally{globalThis.fetch=originalFetch;for(const k of Object.keys(process.env))if(!(k in old))delete process.env[k];Object.assign(process.env,old);}
});
