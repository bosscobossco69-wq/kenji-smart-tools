import { configuredTelegramPilot } from "./telegram-pilot.js";
import { assertLegacyReviewed } from "./billing-environment.js";
export const PILOT_URL="https://kenjismarttools.com/api/generate-reply?channel=telegram";
export async function telegramPilotAdmin({auth,db,connect=false,env=process.env,doFetch=fetch,review=assertLegacyReviewed}){
 if(env.VERCEL_ENV!=="production")return {status:403,body:{error:"Production only."}};
 const cfg=configuredTelegramPilot(env);
 if(!cfg||!env.GROQ_API_KEY)return {status:409,body:{error:"Telegram or AI configuration incomplete."}};
 try{const owner=await auth.getUser(cfg.uid);if(owner.disabled||!owner.email||owner.emailVerified!==true)throw Error("owner");await review(db,cfg.uid);}
 catch{return {status:409,body:{error:"Pilot owner verification or billing review not ready."}};}
 async function call(method,body={}){
  const response=await doFetch("https://api.telegram.org/bot"+cfg.token+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(5000)});
  const data=await response.json();if(!response.ok||data.ok!==true)throw Error("telegram_failed");return data.result;
 }
 try{
  const bot=await call("getMe");
  if(bot?.is_bot!==true||String(bot.username||"").toLowerCase()!=="kenjismartsupportbot")return {status:409,body:{error:"Token is not for the expected KENJI bot."}};
  const chat=await call("getChat",{chat_id:cfg.chatId});
  if(chat?.type!=="private"||String(chat.id)!==cfg.chatId)return {status:409,body:{error:"Expected private chat not confirmed."}};
  let info=await call("getWebhookInfo");
  if(typeof info?.url!=="string")throw Error("invalid_info");
  if(info.url&&info.url!==PILOT_URL)return {status:409,body:{error:"Different webhook exists; no overwrite performed."}};
  if(connect){
   // Explicit administrator action; pending test messages may consume Credits.
   if(await call("setWebhook",{url:PILOT_URL,secret_token:cfg.secret,allowed_updates:["message"],max_connections:1,drop_pending_updates:false})!==true)throw Error("not_set");
   info=await call("getWebhookInfo");if(info?.url!==PILOT_URL)throw Error("not_confirmed");
  }
  return {status:200,body:{connected:info.url===PILOT_URL,pendingUpdates:Number.isSafeInteger(info.pending_update_count)?info.pending_update_count:null,lastErrorAt:Number.isSafeInteger(info.last_error_date)?info.last_error_date:null,privatePilot:true}};
 }catch{return {status:503,body:{error:"Telegram operation not confirmed. Check status before retrying."}};}
}
