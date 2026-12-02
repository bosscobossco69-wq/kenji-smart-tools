import { createHash, randomBytes } from "node:crypto";

export const memberLinkEnabled = (env=process.env) => env.VERCEL_ENV==="production" && env.TELEGRAM_MEMBER_LINK_ENABLED==="true";
const codeHash = code => createHash("sha256").update(code).digest("hex");
const codePattern = /^[A-Za-z0-9_-]{32}$/;
const userRef=(db,uid)=>db.collection("telegramMemberLinks").doc(uid);
const chatRef=(db,chat)=>db.collection("telegramMemberChats").doc(chat);
const tokenRef=(db,hash)=>db.collection("telegramLinkChallenges").doc(hash);
export function privateMemberChat(update){
 const m=update?.message;
 if(!Number.isSafeInteger(update?.update_id)||update.update_id<0||m?.chat?.type!=="private"||
    m.from?.is_bot!==false||!Number.isSafeInteger(m.chat.id)||m.chat.id<=0||m.from.id!==m.chat.id||
    !Number.isSafeInteger(m.date)||!Number.isSafeInteger(m.message_id))return null;
 return String(m.chat.id);
}
export async function memberLinkAction({db,uid,action,config,now=Date.now(),makeCode=()=>randomBytes(24).toString("base64url")}){
 if(!uid||uid===config.uid)return {status:403,error:"Private pilot account is separate."};
 const ref=userRef(db,uid);
 if(action==="status"){
  const u=(await ref.get()).data()||{};
  return {status:200,linked:typeof u.chatId==="string",active:u.active===true};
 }
 if(action==="pause"){
  return db.runTransaction(async tx=>{
   const u=(await tx.get(ref)).data()||{};
   const c=u.chatId?await tx.get(chatRef(db,u.chatId)):null;
   if(c&&c.data()?.uid!==uid)return {status:409,error:"Binding requires administrator review."};
   if(c)tx.set(c.ref,{active:false},{merge:true});
   tx.set(ref,{active:false,pendingHash:null},{merge:true});
   return {status:200,linked:!!u.chatId,active:false};
  });
 }
 if(action!=="start")return {status:400,error:"Invalid action."};
 const code=makeCode();
 if(!codePattern.test(code))throw Error("Invalid challenge generator");
 const hash=codeHash(code);
 return db.runTransaction(async tx=>{
  const u=(await tx.get(ref)).data()||{};
  if(u.active===true)return {status:409,error:"Already connected."};
  if(Number(u.lastIssuedAt||0)>now-60000)return {status:429,error:"Wait one minute before requesting another link."};
  tx.create(tokenRef(db,hash),{uid,expiresAt:new Date(now+300000),expiresAtMs:now+300000,issuedAtMs:now,used:false});
  tx.set(ref,{pendingHash:hash,lastIssuedAt:now},{merge:true});
  return {status:200,url:"https://t.me/KenjiSmartSupportBot?start="+code,expiresIn:300};
 });
}
export async function consumeMemberLink({db,config,update,now=Date.now()}){
 const chat=privateMemberChat(update);
 const code=/^\/start ([A-Za-z0-9_-]{32})$/.exec(update?.message?.text||"")?.[1];
 if(!chat||chat===config.chatId||!code)return false;
 const hash=codeHash(code),t=tokenRef(db,hash);
 return db.runTransaction(async tx=>{
  const challenge=(await tx.get(t)).data();
  if(!challenge||challenge.used!==false||!Number.isSafeInteger(challenge.expiresAtMs)||challenge.expiresAtMs<=now||
     update.message.date*1000<Math.floor(challenge.issuedAtMs/1000)*1000||
     typeof challenge.uid!=="string"||!challenge.uid||challenge.uid===config.uid)return false;
  const u=userRef(db,challenge.uid),c=chatRef(db,chat);
  const [us,cs]=await Promise.all([tx.get(u),tx.get(c)]);
  const user=us.data()||{},existing=cs.data()||{};
  if(user.pendingHash!==hash||user.active===true||(user.chatId&&user.chatId!==chat)||
     (cs.exists&&existing.uid!==challenge.uid))return false;
  // A chat never changes owners through self-service. Old updates cannot charge another user.
  const linkedAtMs=now;
  tx.set(u,{chatId:chat,active:true,pendingHash:null,linkedAtMs},{merge:true});
  tx.set(c,{uid:challenge.uid,active:true,linkedAtMs},{merge:true});
  tx.set(t,{used:true},{merge:true});
  return true;
 });
}
export async function memberBinding(db,config,update){
 const chat=privateMemberChat(update);
 if(!chat||chat===config.chatId)return null;
 const ref=chatRef(db,chat),d=(await ref.get()).data();
 if(!d||d.active!==true||typeof d.uid!=="string"||!d.uid||d.uid===config.uid||
    !Number.isSafeInteger(d.linkedAtMs)||update.message.date*1000<=d.linkedAtMs)return null;
 return {ref,uid:d.uid,linkedAtMs:d.linkedAtMs};
}
export function bindingMatches(data,binding){
 return !!data&&data.active===true&&data.uid===binding.uid&&data.linkedAtMs===binding.linkedAtMs;
}
