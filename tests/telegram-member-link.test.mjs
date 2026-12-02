import test from "node:test";
import assert from "node:assert/strict";
import { memberLinkEnabled, privateMemberChat, memberLinkAction, consumeMemberLink, memberBinding, bindingMatches } from "../lib/telegram-member-link.js";

const now=1800000000000,config={uid:"owner",chatId:"100"},code="a".repeat(32),other="b".repeat(32);
function fakeDb(){
 const records=new Map();
 const ref=key=>({key,async get(){return snap(this)}});
 const snap=r=>({ref:r,exists:records.has(r.key),data:()=>records.get(r.key)});
 return {collection:n=>({doc:id=>ref(n+"/"+id)}),runTransaction:async cb=>cb({
 get:async r=>snap(r),create:(r,d)=>{if(records.has(r.key))throw Error("duplicate");records.set(r.key,d)},
 set:(r,d,opt)=>records.set(r.key,opt?.merge?{...records.get(r.key),...d}:d)})};
}
const update=(chat,text,date=now/1000)=>({update_id:1,message:{chat:{type:"private",id:chat},from:{id:chat,is_bot:false},date,message_id:1,text}});
const issue=(db,uid="u",value=code,time=now)=>memberLinkAction({db,uid,action:"start",config,now:time,makeCode:()=>value});
const consume=(db,chat,value=code,time=now)=>consumeMemberLink({db,config,update:update(chat,"/start "+value),now:time});
test("member feature disabled by default and outside production",()=>{
 assert.equal(memberLinkEnabled({VERCEL_ENV:"production"}),false);
 assert.equal(memberLinkEnabled({VERCEL_ENV:"preview",TELEGRAM_MEMBER_LINK_ENABLED:"true"}),false);
 assert.equal(memberLinkEnabled({VERCEL_ENV:"production",TELEGRAM_MEMBER_LINK_ENABLED:"true"}),true);
});
test("private sender and chat must match",()=>{
 const u=update(200,"Hello");assert.equal(privateMemberChat(u),"200");
 assert.equal(privateMemberChat({...u,message:{...u.message,from:{id:201,is_bot:false}}}),null);
 assert.equal(privateMemberChat({...u,message:{...u.message,chat:{id:200,type:"group"}}}),null);
});
test("one-time challenge, rate limit, owner isolation and correct credit identity",async()=>{
 const db=fakeDb();
 assert.equal((await issue(db,"owner")).status,403);
 assert.equal((await issue(db)).status,200);
 assert.equal((await issue(db,"u",other,now+1000)).status,429);
 assert.equal(await consume(db,100),false);
 assert.equal(await consume(db,200),true);
 assert.equal(await consume(db,201),false);
 assert.equal(await memberBinding(db,config,update(200,"old")),null);
 const binding=await memberBinding(db,config,update(200,"new",now/1000+1));
 assert.equal(binding.uid,"u");
 assert.equal(bindingMatches((await binding.ref.get()).data(),binding),true);
 await memberLinkAction({db,uid:"u",action:"pause",config,now});
 assert.equal(bindingMatches((await binding.ref.get()).data(),binding),false);
 assert.equal(await memberBinding(db,config,update(200,"paused",now/1000+2)),null);
 assert.equal((await issue(db,"v",other)).status,200);
 assert.equal(await consume(db,200,other),false);
 assert.equal(await consume(db,201,other,now+300001),false);
});
