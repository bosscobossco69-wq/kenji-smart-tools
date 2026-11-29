import test from "node:test";
import assert from "node:assert/strict";
import {telegramPilotAdmin,PILOT_URL} from "../lib/telegram-pilot-admin.js";
const env={VERCEL_ENV:"production",TELEGRAM_BOT_TOKEN:"123456789:abcdefghijklmnopqrstuvwxyzABCDE",TELEGRAM_WEBHOOK_SECRET:"s".repeat(64),TELEGRAM_OWNER_UID:"owner",TELEGRAM_ALLOWED_CHAT_ID:"12345",GROQ_API_KEY:"mock"};
function fixture(opts={}){
 const calls=[];let bound=opts.url||"";
 const auth={getUser:async()=>({email:"owner@example.com",emailVerified:!opts.unverified})};
 const doFetch=async(url,req)=>{const method=url.split("/").pop(),body=JSON.parse(req.body);calls.push({method,body});let result;
 if(method==="getMe")result={is_bot:true,username:opts.bot||"KenjiSmartSupportBot"};
 if(method==="getChat")result={type:opts.chatType||"private",id:12345};
 if(method==="getWebhookInfo")result={url:bound,pending_update_count:2};
 if(method==="setWebhook"){bound=body.url;result=true;}
 return {ok:true,json:async()=>({ok:true,result})};};
 return {calls,run:(connect=false,overrides={})=>telegramPilotAdmin({auth,db:{},env,connect,doFetch,review:async()=>{},...overrides})};
}
test("preview blocked",async()=>{const a=fixture();assert.equal((await a.run(true,{env:{...env,VERCEL_ENV:"preview"}})).status,403);assert.equal(a.calls.length,0);});
test("unverified owner blocked",async()=>{const a=fixture({unverified:true});assert.equal((await a.run(true)).status,409);assert.equal(a.calls.length,0);});
test("legacy review blocked",async()=>{const a=fixture();assert.equal((await a.run(true,{review:async()=>{throw Error("review")}})).status,409);assert.equal(a.calls.length,0);});
test("wrong bot/chat and foreign webhook blocked",async()=>{for(const o of [{bot:"otherbot"},{chatType:"group"},{url:"https://elsewhere.example/hook"}]){const a=fixture(o);assert.equal((await a.run(true)).status,409);assert.ok(!a.calls.some(c=>c.method==="setWebhook"));}});
test("status read-only",async()=>{const a=fixture();assert.equal((await a.run()).body.connected,false);assert.ok(!a.calls.some(c=>c.method==="setWebhook"));});
test("binding uses fixed URL and secret without dropping updates",async()=>{const a=fixture();const x=await a.run(true);assert.equal(x.body.connected,true);assert.deepEqual(a.calls.find(c=>c.method==="setWebhook").body,{url:PILOT_URL,secret_token:env.TELEGRAM_WEBHOOK_SECRET,allowed_updates:["message"],max_connections:1,drop_pending_updates:false});assert.ok(!JSON.stringify(x).includes(env.TELEGRAM_BOT_TOKEN));assert.ok(!JSON.stringify(x).includes(env.TELEGRAM_WEBHOOK_SECRET));});
test("provider errors sanitized",async()=>{const a=fixture();const x=await a.run(true,{doFetch:async()=>{throw Error(env.TELEGRAM_BOT_TOKEN)}});assert.equal(x.status,503);assert.ok(!JSON.stringify(x).includes(env.TELEGRAM_BOT_TOKEN));});
