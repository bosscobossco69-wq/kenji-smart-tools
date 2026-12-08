import {createHmac,randomUUID} from "node:crypto";
import {isIP} from "node:net";
import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
import {getFirestore,FieldValue} from "firebase-admin/firestore";
import {billingDb,billingMode} from "../lib/billing-environment.js";
import {notifyAdmin} from "../lib/admin-email-alerts.js";
const DAY=86400000;
const categories=["overall","design","usability","ai","speed","login","payment","support","feature","other"];
const features=["workspace","account","ai_reply","ai_support","credits","payment","website_service","age","tip","percentage","word","json","password","unit","case","qr","whatsapp","invoice","image"];
const placements=["home","footer","account","workspace","support","feedback","tools","services"];
const locales=["en","zh-CN","zh-TW","th","es","ms"];
const devices=["mobile","desktop"];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const err=(status,message)=>Object.assign(Error(message),{status});
function services(){const a=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON||"null");if(!a||a.project_id!==process.env.FIREBASE_PROJECT_ID||!a.private_key)throw Error("configuration");const app=getApps()[0]||initializeApp({credential:cert(a),projectId:a.project_id});return {auth:getAuth(app),db:billingDb(getFirestore(app)),secret:a.private_key};}
function origin(req){const h=req.headers.host;return typeof h==="string"&&req.headers.origin==="https://"+h&&(["kenjismarttools.com","www.kenjismarttools.com","kenji-smart-tools.vercel.app"].includes(h)||(process.env.VERCEL_ENV!=="production"&&[process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL].includes(h)));}
async function identify(req,auth){const h=req.headers.authorization;if(typeof h!=="string"||!h.startsWith("Bearer ")||h.length>8500)throw err(401,"Sign in first.");try{const t=await auth.verifyIdToken(h.slice(7),true),u=await auth.getUser(t.uid);if(u.disabled||!u.emailVerified||!t.email_verified||!u.email||typeof t.email!=="string"||t.email.toLowerCase()!==u.email.toLowerCase())throw Error("unverified");return {uid:u.uid,email:u.email,createdAt:Date.parse(u.metadata?.creationTime||"")};}catch{throw err(403,"Verified account required.");}}
function admin(u){const email=(process.env.WEBSITE_ADMIN_EMAIL||"").trim().toLowerCase();if(!email||u.email.toLowerCase()!==email)throw err(403,"Administrator required.");}
function clean(v,max){if(typeof v!=="string"||v.length>max)throw err(400,"Invalid feedback text.");const s=v.trim();if(/(?:sk_(?:live|test)_|rk_(?:live|test)_|whsec_|-----BEGIN .*PRIVATE KEY-----|Bearer\s+[A-Za-z0-9._-]+|\b(?:\d[ -]?){13,19}\b|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i.test(s))throw err(400,"Remove credentials, email addresses and card numbers.");return s;}
const dateKey=t=>new Date(t).toISOString().slice(0,10);
const stamp=v=>typeof v?.toDate==="function"?v.toDate().toISOString():null;
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
function add(map,key,delta=1){map[key]=count(map[key])+delta;}
function ratingMap(map,key,rating){const item=map[key]||{};map[key]={count:count(item.count)+1,sum:count(item.sum)+rating};}
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store, private");res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Vary","Authorization, Origin");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed."});}
 if(!origin(req)||req.headers["content-type"]?.split(";")[0]!=="application/json")return res.status(403).json({error:"Invalid request origin."});
 const b=req.body;if(!b||typeof b!=="object"||Array.isArray(b)||JSON.stringify(b).length>5000)return res.status(400).json({error:"Invalid request."});
 try{
  const {auth,db,secret}=services(),now=Date.now(),day=dateKey(now),daily=db.collection("feedbackDaily").doc(day);
  if(b.action==="member_tool_use"){
   const u=await identify(req,auth);
   const ids=["qr","whatsapp","invoice","image","age-calculator","case-converter","json-formatter","password-generator","percentage-calculator","tip-calculator","unit-converter","word-counter"];
   if(!ids.includes(b.tool))throw err(400,"Invalid tool.");
   const ref=db.collection("users").doc(u.uid).collection("toolActivityDays").doc(day);
   await db.runTransaction(async tx=>{const snap=await tx.get(ref);const tools=ids.filter(id=>snap.data()?.tools?.[id]===true||id===b.tool);if(snap.data()?.tools?.[b.tool]!==true)tx.set(ref,{tools:Object.fromEntries(tools.map(id=>[id,true]))},{merge:true});});
   return res.status(200).json({recorded:true});
  }
  if(b.action==="weekly_insights"){
   const u=await identify(req,auth);
   const start=new Date(day+"T00:00:00.000Z").getTime()-6*DAY;
   const days=Array.from({length:7},(_,i)=>({date:dateKey(start+i*DAY),requests:0,credits:0,tools:null}));
   const snapshot=await db.collection("users").doc(u.uid).collection("creditLedger").where("completedAt",">=",new Date(start)).orderBy("completedAt","desc").limit(2001).get();
   if(snapshot.size>2000)throw err(503,"Weekly report exceeds the current reporting limit.");
   for(const doc of snapshot.docs){const v=doc.data();if(v.type!=="ai_reply_usage"||v.status!=="completed"||!Number.isSafeInteger(v.credits)||v.credits>=0)continue;const key=stamp(v.completedAt)?.slice(0,10);const row=days.find(d=>d.date===key);if(row){row.requests++;row.credits-=v.credits;}}
   const activity=await Promise.all(days.map(d=>db.collection("users").doc(u.uid).collection("toolActivityDays").doc(d.date).get()));
   days.forEach((d,i)=>{d.tools=Object.values(activity[i].data()?.tools||{}).filter(v=>v===true).length;});
   return res.status(200).json({timezone:"UTC",days,requests:days.reduce((a,d)=>a+d.requests,0),credits:days.reduce((a,d)=>a+d.credits,0),tools:days.reduce((a,d)=>a+d.tools,0)});
  }
  // Anonymous click estimates: one counted click per network/day/placement; no Facebook API or pixel.
  if(b.action==="click"||b.action==="visit"){
   const visit=b.action==="visit",placement=visit?"visit":b.placement;
   if(!visit&&!placements.includes(placement))throw err(400,"Invalid placement.");
   const ip=String(req.headers["x-vercel-forwarded-for"]||"").trim();if(!isIP(ip))throw err(503,"Click count unavailable.");
   const key=createHmac("sha256",secret).update("feedback-click:"+day+":"+ip+":"+placement).digest("hex");
   const marker=db.collection("feedbackClickDays").doc(day+"_"+key);
   let recorded=false;
   await db.runTransaction(async tx=>{recorded=false;const [m,d]=await Promise.all([tx.get(marker),tx.get(daily)]);if(m.exists)return;const data=d.data()||{};if(count(visit?data.visits:data.clickTotal)>=1000)return;tx.set(marker,{expiresAt:new Date(now+3*DAY)});if(visit){tx.set(daily,{visits:count(data.visits)+1},{merge:true});}else{const clicks={...(data.clicks||{})};add(clicks,placement);tx.set(daily,{clicks,clickTotal:count(data.clickTotal)+1},{merge:true});}recorded=true;});
   return res.status(200).json({recorded});
  }
  if(["tool_counts","tool_view","tool_like","tool_status"].includes(b.action)){
   const ids=["qr","whatsapp","invoice","image","age-calculator","case-converter","json-formatter","password-generator","percentage-calculator","tip-calculator","unit-converter","word-counter"];
   const stats=db.collection("toolPublicStats");
   if(b.action==="tool_counts"){const docs=await Promise.all(ids.map(id=>stats.doc(id).get()));return res.status(200).json({tools:Object.fromEntries(ids.map((id,i)=>[id,{views:count(docs[i].data()?.views),likes:count(docs[i].data()?.likes)}]))});}
   if(!ids.includes(b.tool))throw err(400,"Invalid tool.");
   const ref=stats.doc(b.tool);
   if(b.action==="tool_view"){
    const ip=String(req.headers["x-vercel-forwarded-for"]||"").trim();if(!isIP(ip))throw err(503,"View count unavailable.");
    const key=createHmac("sha256",secret).update("tool-view:"+day+":"+ip+":"+b.tool).digest("hex");
    const marker=db.collection("toolViewDays").doc(day+"_"+key);
    const result=await db.runTransaction(async tx=>{const [m,t,d]=await Promise.all([tx.get(marker),tx.get(ref),tx.get(daily)]);let views=count(t.data()?.views);const likes=count(t.data()?.likes),n=count(d.data()?.toolViews);if(!m.exists&&n<1000){tx.create(marker,{expiresAt:new Date(now+3*DAY)});tx.set(ref,{views:++views},{merge:true});tx.set(daily,{toolViews:n+1},{merge:true});}return {views,likes};});return res.status(200).json(result);
   }
   const u=await identify(req,auth),marker=db.collection("toolMemberLikes").doc(b.tool+"_"+u.uid);
   if(b.action==="tool_like"&&typeof b.liked!=="boolean")throw err(400,"Invalid like state.");
   const result=await db.runTransaction(async tx=>{const [m,t]=await Promise.all([tx.get(marker),tx.get(ref)]);let liked=m.data()?.liked===true,likes=count(t.data()?.likes);const views=count(t.data()?.views);if(b.action==="tool_like"&&liked!==b.liked){liked=b.liked;likes=Math.max(0,likes+(liked?1:-1));tx.set(marker,{liked});tx.set(ref,{likes},{merge:true});}return {liked,likes,views};});return res.status(200).json(result);
  }
  if(b.action==="public_submit"){
   const topics={"WhatsApp Business integration":"feature","Telegram integration":"feature","Existing tools":"usability","Feature request":"feature","Bug report":"other","General experience":"overall"};
   if(typeof b.id!=="string"||!uuid.test(b.id)||!Number.isInteger(b.rating)||b.rating<1||b.rating>5||typeof b.topic!=="string"||!Object.hasOwn(topics,b.topic)||!devices.includes(b.device)||typeof b.contactConsent!=="boolean"||typeof b.contact!=="string")throw err(400,"Invalid feedback.");
   const comment=clean(b.comment,1000);
   if(!comment)throw err(400,"Enter feedback.");
   const contact=b.contactConsent?b.contact.trim():"";
   if(contact&&(contact.length>254||!/^([^\s@]+)@[^\s@]+\.[^\s@]+$/.test(contact)))throw err(400,"Enter a valid email.");
   const ip=String(req.headers["x-vercel-forwarded-for"]||"").trim();
   if(!isIP(ip))throw err(503,"Guest feedback temporarily unavailable.");
   const network=createHmac("sha256",secret).update("public-feedback:"+day+":"+ip).digest("hex");
   const requestHash=createHmac("sha256",secret).update(JSON.stringify([b.id,b.rating,b.topic,comment,b.device,b.contactConsent,contact])).digest("hex");
   const record=db.collection("memberFeedback").doc(b.id),limit=db.collection("feedbackClickDays").doc("public_"+day+"_"+network),ticketId=contact?randomUUID():null,category=topics[b.topic];
   await db.runTransaction(async tx=>{
    const [existing,l,d]=await Promise.all([tx.get(record),tx.get(limit),tx.get(daily)]);
    if(existing.exists){if(existing.data()?.source==="guest"&&existing.data()?.requestHash===requestHash)return;throw err(409,"Feedback request already exists.");}
    const n=count(l.data()?.count),data=d.data()||{};
    if(n>=3||count(data.guestTotal)>=50)throw err(429,"Daily guest feedback limit reached.");
    const ratings={...(data.ratings||{})},byFeature={...(data.byFeature||{})},byDevice={...(data.byDevice||{})},byLanguage={...(data.byLanguage||{})},byCategory={...(data.byCategory||{})};
    add(ratings,String(b.rating));ratingMap(byFeature,"workspace",b.rating);ratingMap(byDevice,b.device,b.rating);ratingMap(byLanguage,"en",b.rating);add(byCategory,category);
    tx.create(record,{source:"guest",requestHash,rating:b.rating,category,feature:"workspace",language:"en",device:b.device,comment,topic:b.topic,status:b.rating<=2?"needs_attention":b.rating===3?"needs_improvement":"received",contactConsent:b.contactConsent,ticketId,createdAt:FieldValue.serverTimestamp()});
    tx.set(limit,{count:n+1,expiresAt:new Date(now+3*DAY)});
    tx.set(daily,{guestTotal:count(data.guestTotal)+1,total:count(data.total)+1,sum:count(data.sum)+b.rating,ratings,byFeature,byDevice,byLanguage,byCategory},{merge:true});
    if(ticketId)tx.create(db.collection("supportTickets").doc(ticketId),{uid:null,contact,verified:false,message:"Guest feedback "+b.id+" · "+b.topic+" · "+b.rating+"/5\n"+comment,status:"open",createdAt:FieldValue.serverTimestamp(),feedbackId:b.id});
   });
   return res.status(201).json({id:b.id});
  }
  const likeDay=dateKey(now+8*3600000),likeTotal=db.collection("siteLikeStats").doc("total"),likeDaily=db.collection("siteLikeDays").doc(likeDay);
  if(b.action==="like_counts"){
   const [t,d]=await Promise.all([likeTotal.get(),likeDaily.get()]);
   return res.status(200).json({total:count(t.data()?.count),today:count(d.data()?.count),day:likeDay});
  }
  const u=await identify(req,auth);
  if(["like_status","like_dismiss","like_add"].includes(b.action)){
   const legacy=db.collection("siteLikes").doc(u.uid),marker=db.collection("users").doc(u.uid).collection("meta").doc("like"),reminder=db.collection("siteLikeReminders").doc(u.uid);
   const result=await db.runTransaction(async tx=>{
    const [m,r,t,d,old]=await Promise.all([tx.get(marker),tx.get(reminder),tx.get(likeTotal),tx.get(likeDaily),tx.get(legacy)]);
    let liked=m.data()?.hasLiked===true||old.exists,nextAt=count(r.data()?.nextAt),total=count(t.data()?.count),today=count(d.data()?.count);
    if(old.exists&&m.data()?.hasLiked!==true)tx.set(marker,{hasLiked:true,likedAt:old.data()?.createdAt||FieldValue.serverTimestamp()},{merge:true});
    if(b.action==="like_add"&&!liked){
     tx.set(marker,{hasLiked:true,likedAt:FieldValue.serverTimestamp()},{merge:true});
     tx.create(legacy,{createdAt:FieldValue.serverTimestamp(),day:likeDay});
     tx.set(likeTotal,{count:++total});tx.set(likeDaily,{count:++today});liked=true;
    }
    if(b.action==="like_dismiss"&&!liked){nextAt=Math.max(nextAt,now+DAY);tx.set(reminder,{nextAt});}
    return {liked,nextAt,total,today,day:likeDay};
   });
   return res.status(200).json(result);
  }
  const state=db.collection("feedbackState").doc(u.uid);
  if(b.action==="member_seen"||b.action==="member_active"){
   const active=b.action==="member_active",member=db.collection("feedbackMembers").doc(u.uid),marker=db.collection("feedbackMemberDays").doc(day+"_"+u.uid+"_"+(active?"active":"seen"));
   let recorded=false;await db.runTransaction(async tx=>{recorded=false;const [m,s,d]=await Promise.all([tx.get(marker),tx.get(member),tx.get(daily)]);if(m.exists)return;const data=d.data()||{};if(count(active?data.activeMembers:data.verifiedMembers)>=1000)return;const update={};if(active)update.activeMembers=count(data.activeMembers)+1;else {update.verifiedMembers=count(data.verifiedMembers)+1;if(!s.exists){update.firstVerifiedMembers=count(data.firstVerifiedMembers)+1;if(Number.isFinite(u.createdAt)&&dateKey(u.createdAt)===day)update.newAccountsSeen=count(data.newAccountsSeen)+1;tx.create(member,{firstSeenAt:FieldValue.serverTimestamp()});}}tx.create(marker,{expiresAt:new Date(now+3*DAY)});tx.set(daily,update,{merge:true});recorded=true;});return res.status(200).json({recorded});
  }
  if(b.action==="eligibility"){const s=(await state.get()).data()||{};return res.status(200).json({eligible:count(s.nextAt)<=now,nextAt:count(s.nextAt)});}
  if(b.action==="dismiss"){let nextAt=now+7*DAY;await db.runTransaction(async tx=>{const s=(await tx.get(state)).data()||{};nextAt=Math.max(count(s.nextAt),now+7*DAY);tx.set(state,{nextAt},{merge:true});});return res.status(200).json({nextAt});}
  if(b.action==="submit"){
   if(!Number.isInteger(b.rating)||b.rating<1||b.rating>5||!categories.includes(b.category)||!features.includes(b.feature)||!locales.includes(b.language)||!devices.includes(b.device)||typeof b.contactConsent!=="boolean")throw err(400,"Invalid feedback.");
   const comment=clean(b.comment??"",1000),id=randomUUID(),ticketId=b.rating<=2&&b.contactConsent?randomUUID():null;
   const status=b.rating<=2?"needs_attention":b.rating===3?"needs_improvement":"received";
   await db.runTransaction(async tx=>{
    const [s,d]=await Promise.all([tx.get(state),tx.get(daily)]);
    if(count(s.data()?.nextAt)>now)throw err(409,"Feedback invitation is on cooldown.");
    const data=d.data()||{};if(Math.max(0,count(data.total)-count(data.guestTotal))>=100)throw err(429,"Daily feedback limit reached.");
    const ratings={...(data.ratings||{})},byFeature={...(data.byFeature||{})},byDevice={...(data.byDevice||{})},byLanguage={...(data.byLanguage||{})},byCategory={...(data.byCategory||{})};
    add(ratings,String(b.rating));ratingMap(byFeature,b.feature,b.rating);ratingMap(byDevice,b.device,b.rating);ratingMap(byLanguage,b.language,b.rating);add(byCategory,b.category);
    tx.create(db.collection("memberFeedback").doc(id),{uid:u.uid,rating:b.rating,category:b.category,feature:b.feature,language:b.language,device:b.device,comment,status,contactConsent:b.contactConsent,ticketId,createdAt:FieldValue.serverTimestamp()});
    tx.set(state,{nextAt:now+30*DAY,lastFeedbackId:id},{merge:true});
    tx.set(daily,{total:count(data.total)+1,sum:count(data.sum)+b.rating,ratings,byFeature,byDevice,byLanguage,byCategory},{merge:true});
    if(ticketId)tx.create(db.collection("supportTickets").doc(ticketId),{uid:u.uid,contact:u.email,verified:true,message:"Member feedback "+id+" · "+b.rating+" star(s) · "+b.feature+(comment?"\n"+comment:""),status:"open",createdAt:FieldValue.serverTimestamp(),feedbackId:id});
   });
   let notification="not_required";if(b.rating<=2){try{const r=await notifyAdmin(db,"feedback_low",id,{orderId:ticketId||id,category:b.category,source:"member_feedback",stage:"rating_"+b.rating,environment:billingMode()});notification=r.status;}catch{notification="pending";}}
   return res.status(201).json({id,ticketId,notification,nextAt:now+30*DAY});
  }
  admin(u);
  if(b.action==="summary"){
   const days=[7,30,90].includes(b.days)?b.days:30;
   const keys=Array.from({length:days},(_,i)=>dateKey(now-i*DAY));
   const [docs,funnel]=await Promise.all([Promise.all(keys.map(k=>db.collection("feedbackDaily").doc(k).get())),Promise.all(keys.map(k=>db.collection("conversionDaily").doc(k).get()))]);
   return res.status(200).json({environment:billingMode(),days,series:docs.map((d,i)=>({date:keys[i],...(d.data()||{}),signupAttempts:count(funnel[i].data()?.signup_submit)}))});
  }
  if(b.action==="list"){
   const days=[7,30,90].includes(b.days)?b.days:30;
   const start=new Date(dateKey(now-(days-1)*DAY)+"T00:00:00Z");
   let q=db.collection("memberFeedback").where("createdAt",">=",start).orderBy("createdAt","desc");
   if(b.cursor!==undefined&&b.cursor!==null){if(typeof b.cursor!=="string"||!uuid.test(b.cursor))throw err(400,"Invalid cursor.");const marker=await db.collection("memberFeedback").doc(b.cursor).get();if(!marker.exists)throw err(400,"Invalid cursor.");q=q.startAfter(marker);}
   const page=await q.limit(51).get(),docs=page.docs.slice(0,50);
   return res.status(200).json({nextCursor:page.docs.length>50?docs[49].id:null,records:docs.map(d=>{const x=d.data();return {id:d.id,source:x.source==="guest"?"guest":"member",topic:x.topic||"",rating:x.rating,category:x.category,feature:x.feature,language:x.language,device:x.device,comment:x.comment,status:x.status,note:x.note||"",contactConsent:x.contactConsent===true,ticketId:x.ticketId||null,createdAt:stamp(x.createdAt)};})});
  }
  if(b.action==="resolve"){
   if(typeof b.id!=="string"||!uuid.test(b.id))throw err(400,"Invalid feedback ID.");
   const note=clean(b.note??"",1000),ref=db.collection("memberFeedback").doc(b.id);
   await db.runTransaction(async tx=>{const d=await tx.get(ref);if(!d.exists)throw err(404,"Feedback not found.");tx.update(ref,{status:"resolved",note,resolvedAt:FieldValue.serverTimestamp()});});
   return res.status(200).json({ok:true});
  }
  throw err(400,"Invalid action.");
 }catch(e){const status=[400,401,403,404,409,429,503].includes(e.status)?e.status:503;return res.status(status).json({error:status===503?"Feedback temporarily unavailable.":e.message});}
}
