import { telegramPilotAdmin } from "../lib/telegram-pilot-admin.js";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import Stripe from "stripe";
import { billingDb, assertStripeKey, assertStripeObject } from "../lib/billing-environment.js";
import { adminEmailConfigured, notifyAdmin } from "../lib/admin-email-alerts.js";
import { readCustomerTraffic7d } from "../lib/website-traffic.js";
import { orderCategory, orderSummary } from "../lib/order-status.js";
import { adminMarketingTestStatus, sendAdminMarketingTest } from "../lib/marketing-admin-test.js";

const allowedStatuses = new Set(["new", "in_progress", "delivered", "on_hold"]);
let services;
async function getServices(){
  if(!services) services=(async()=>{
    const raw=process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const account=JSON.parse(raw||"null");
    if(!account||account.project_id!==process.env.FIREBASE_PROJECT_ID) throw Error("Firebase server configuration missing");
    const app=getApps()[0]||initializeApp({credential:cert(account),projectId:account.project_id});
    return {auth:getAuth(app),db:billingDb(getFirestore(app))};
  })();
  return services;
}
const toISO=v=>typeof v?.toDate==="function"?v.toDate().toISOString():null;
const safeOrder=(id,data)=>({
  orderId:id,packageId:data.packageId||null,amount:data.amount||0,currency:data.currency||"usd",
  paymentStatus:data.status||"unknown",workflowStatus:data.workflowStatus||"new",
  customerEmail:data.buyerEmail||null,createdAt:toISO(data.createdAt),paidAt:toISO(data.paidAt),
  onboardingSubmittedAt:toISO(data.onboardingSubmittedAt),
  onboarding:data.onboarding?{
    businessName:data.onboarding.businessName||"",contactEmail:data.onboarding.contactEmail||"",
    projectDetails:data.onboarding.projectDetails||""
  }:null,
  adminNote:data.adminNote||"",
  stripeCheckoutSessionId:data.stripeCheckoutSessionId||null
});

 // Bounded read-only ledger summary. Never query cached reply text, send events to third
 // parties, or change balances. Missing/failed reads are not treated as zero.
// Read actual Stripe expiry without changing orders, subscriptions or balances.
async function readExpiredCheckoutIds(websiteDocs,billingDocs){
  const candidates=new Map();
  for(const [docs,website] of [[websiteDocs,true],[billingDocs,false]])for(const d of docs){
    const o=d.data();
    if(orderCategory(o.status)!=="awaiting"||typeof o.stripeCheckoutSessionId!=="string")continue;
    candidates.set(o.stripeCheckoutSessionId,{id:d.id,website,order:o});
  }
  if(!candidates.size)return {ids:new Set(),status:"ready"};
  try{
    assertStripeKey(process.env.STRIPE_SECRET_KEY);
    const stripe=new Stripe(process.env.STRIPE_SECRET_KEY,{timeout:6500,maxNetworkRetries:0});
    const page=await stripe.checkout.sessions.list({status:"expired",limit:100});
    const ids=new Set();
    for(const s of page.data){
      const match=candidates.get(s.id);if(!match)continue;
      assertStripeObject(s);
      const {id,website,order:o}=match;
      if(s.status!=="expired"||s.payment_status!=="unpaid"||s.currency!==o.currency||s.amount_total!==o.amount)continue;
      const m=s.metadata||{};
      if(website?(m.purchaseType!=="website_service"||m.websiteOrderId!==id||m.websitePackageId!==o.packageId):
        (m.orderId!==id||m.firebaseUID!==o.uid||
         (o.type==="credit_pack"?(m.purchaseType!=="credit_pack"||m.packId!==o.packId):m.planId!==o.planId)))continue;
      ids.add(s.id);
    }
    return {ids,status:page.has_more?"partial":"ready"};
  }catch{return {ids:new Set(),status:"unavailable"};}
}

async function readUsage7d(db, users, cutoff, usersTruncated) {
  const limit=25, perUser=51;
  const ranked=[...users].sort((a,b)=>(b.lastSignInAt||b.createdAt||"").localeCompare(a.lastSignInAt||a.createdAt||""));
  const sample=ranked.slice(0,limit);
  try {
    const rows=await Promise.all(sample.map(async u=>{
      const ledger=db.collection("users").doc(u.uid).collection("creditLedger");
      const [trial,usage]=await Promise.all([
        ledger.doc("signup_trial_v1").get(),
        ledger.where("completedAt",">=",new Date(cutoff)).orderBy("completedAt","desc").limit(perUser).get()
      ]);
      const t=trial.data();
      const grant=t?.type==="signup_trial_grant"&&Number.isSafeInteger(t.credits)&&t.credits>0&&
        typeof t.createdAt?.toMillis==="function"&&t.createdAt.toMillis()>=cutoff;
      const completed=usage.docs.slice(0,perUser-1).filter(d=>{
        const v=d.data();return v.type==="ai_reply_usage"&&v.status==="completed";
      });
      return {grant,completed:completed.length,partial:usage.size>=perUser};
    }));
    return {status:"ready",sampledUsers:sample.length,partial:Boolean(usersTruncated)||ranked.length>limit||rows.some(r=>r.partial),
      trialRecipients:rows.filter(r=>r.grant).length,
      activeAiAccounts:rows.filter(r=>r.completed>0).length,
      completedAiReplies:rows.reduce((n,r)=>n+r.completed,0)};
  } catch {
    return {status:"unavailable",sampledUsers:sample.length};
  }
}

export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store, private");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(!["GET","POST"].includes(req.method)){res.setHeader("Allow","GET, POST");return res.status(405).json({error:"Method not allowed."});}
  try{
    const configuredEmail=(process.env.WEBSITE_ADMIN_EMAIL||"").trim().toLowerCase();
    if(!configuredEmail) return res.status(503).json({error:"Website order administration is not configured."});
    const h=req.headers.authorization||"";
    if(typeof h!=="string"||!h.startsWith("Bearer ")||h.length>8500)return res.status(401).json({error:"Sign in required."});
    const {auth,db}=await getServices();
    const identity=await auth.verifyIdToken(h.slice(7),true);
    if(!identity.email_verified||identity.email?.toLowerCase()!==configuredEmail) return res.status(403).json({error:"Administrator account required."});
    const currentUser=await auth.getUser(identity.uid);
    if(currentUser.disabled||!currentUser.emailVerified||currentUser.email?.toLowerCase()!==configuredEmail)return res.status(403).json({error:"Administrator verification failed."});
    // Auth was verified against the exact configured admin email above.
    if((req.method==="GET"&&req.query?.view==="telegram_pilot")||(req.method==="POST"&&req.body?.action==="connect_telegram_pilot")){
      const connect=req.method==="POST";
      if(connect&&(Object.keys(req.body).length!==1||req.headers["content-type"]?.split(";")[0]!=="application/json"||req.headers.origin!=="https://kenjismarttools.com"||req.headers.host!=="kenjismarttools.com"))return res.status(403).json({error:"Invalid Telegram connection request."});
      const result=await telegramPilotAdmin({auth,db,connect});
      return res.status(result.status).json(result.body);
    }
    // This endpoint never accepts a recipient address in the request.
    if(req.method==="GET"&&req.query?.view==="marketing_test_status"){
      const status=await adminMarketingTestStatus({db,person:currentUser,adminEmail:configuredEmail});
      return res.status(200).json(status);
    }
    if(req.method==="POST"&&req.body?.action==="marketing_test_email"){
      if(Object.keys(req.body).length!==1 || req.headers["content-type"]?.split(";")[0]!=="application/json")
        return res.status(400).json({error:"Only the single-recipient test action is allowed."});
      if(req.headers.origin!=="https://"+req.headers.host)
        return res.status(403).json({error:"Invalid request origin."});
      const outcome=await sendAdminMarketingTest({db,person:currentUser,adminEmail:configuredEmail});
      return res.status(outcome.sent?200:409).json(outcome);
    }
    // Read-only diagnostics: only the verified administrator may inspect isolated Test webhook processing.
    // Never return Firebase UIDs, Stripe customers, payment details or secrets.
    if(req.method==="GET" && req.query?.view==="sandbox_webhook"){
      const snapshot=await db.legacyDb.collection("billing_test_stripeWebhookEvents")
        .orderBy("receivedAt","desc").limit(12).get();
      return res.status(200).json({
        environment:"sandbox",count:snapshot.size,
        events:snapshot.docs.map(doc=>{
          const d=doc.data();
          return {
            id:doc.id,type:typeof d.type==="string"?d.type:null,
            processingStatus:typeof d.processingStatus==="string"?d.processingStatus:"unknown",
            processed:d.processed===true,
            attempts:Number.isSafeInteger(d.attempts)?d.attempts:0,
            receivedAt:toISO(d.receivedAt),processedAt:toISO(d.processedAt)
          };
        })
      });
    }
    // Unified live overview. Read-only; sampled limits are disclosed in the response.
    // Never count unfinished Checkout as a declined payment or test traffic as revenue.
    if(req.method==="GET" && req.query?.view==="customer_overview"){
      const isLive=process.env.VERCEL_ENV==="production";
      const [usersPage,websitePage,billingPage,webhookPage,traffic]=await Promise.all([
        auth.listUsers(1000),
        db.collection("websiteOrders").orderBy("createdAt","desc").limit(100).get(),
        db.collection("billingOrders").orderBy("createdAt","desc").limit(100).get(),
        db.collection("stripeWebhookEvents").orderBy("receivedAt","desc").limit(80).get(),
        readCustomerTraffic7d()
      ]);
      const users=usersPage.users.map(u=>({
        uid:u.uid,email:u.email||null,name:u.displayName||null,
        emailVerified:u.emailVerified===true,
        createdAt:u.metadata.creationTime?new Date(u.metadata.creationTime).toISOString():null,
        lastSignInAt:u.metadata.lastSignInTime?new Date(u.metadata.lastSignInTime).toISOString():null,
        disabled:u.disabled===true
      }));
      const sevenDaysAgo=Date.now()-7*24*60*60*1000;
      const recentUsers=users.filter(u=>u.createdAt && new Date(u.createdAt).getTime()>=sevenDaysAgo);
      const recentVerified=recentUsers.filter(u=>u.emailVerified).length;
      // Daily counters are approximate anonymous browser/day events, not unique people.
      const dayKeys=Array.from({length:7},(_,i)=>new Date(Date.now()-i*86400000).toISOString().slice(0,10));
      const eventSnaps=await Promise.all(dayKeys.map(day=>db.collection("conversionDaily").doc(day).get()));
      const conversion={signup_link:0,signup_page:0,signup_submit:0,signup_error:0};
      for(const doc of eventSnaps) if(doc.exists)for(const type of Object.keys(conversion)){
        const value=doc.data()?.[type];
        if(Number.isSafeInteger(value)&&value>=0)conversion[type]+=value;
      }
      const expiry=await readExpiredCheckoutIds(websitePage.docs,billingPage.docs);
      const visibleStatus=x=>expiry.ids.has(x.stripeCheckoutSessionId)?"checkout_expired":x.status||"unknown";
      const userMap=new Map(users.map(u=>[u.uid,u]));
      const website=websitePage.docs.map(d=>{
        const x=d.data();return {
          id:d.id,kind:"Website service",product:x.packageId||"Website service",
          email:x.buyerEmail||x.onboarding?.contactEmail||null,
          amount:Number.isSafeInteger(x.amount)?x.amount:null,currency:x.currency||"usd",
          status:visibleStatus(x),category:orderCategory(visibleStatus(x)),
          createdAt:toISO(x.createdAt),paidAt:toISO(x.paidAt),
          workflowStatus:x.workflowStatus||"new"
        };
      });
      const billing=billingPage.docs.map(d=>{
        const x=d.data();return {
          id:d.id,kind:x.type==="credit_pack"?"Credits": "Subscription",
          product:x.packId||x.planId||"Checkout",
          email:userMap.get(x.uid)?.email||null,
          amount:Number.isSafeInteger(x.amount)?x.amount:null,currency:x.currency||"usd",
          status:visibleStatus(x),category:orderCategory(visibleStatus(x)),
          createdAt:toISO(x.createdAt),paidAt:toISO(x.paidAt),
          workflowStatus:null
        };
      });
      const orders=[...website,...billing].sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||""));
      const totals=orderSummary(orders);
      const usage=await readUsage7d(db,users,sevenDaysAgo,Boolean(usersPage.pageToken));
      const recentPaid=billing.filter(o=>o.category==="paid"&&o.paidAt&&new Date(o.paidAt).getTime()>=sevenDaysAgo);
      const recentBilling={paidOrders:recentPaid.length,creditPackOrders:recentPaid.filter(o=>o.kind==="Credits").length,
        subscriptionOrders:recentPaid.filter(o=>o.kind==="Subscription").length,
        partial:billingPage.size===100||billing.some(o=>o.category==="paid"&&!o.paidAt)};
      const webhookFailures=webhookPage.docs.filter(d=>d.data().type==="invoice.payment_failed")
        .map(d=>({eventId:d.id,receivedAt:toISO(d.data().receivedAt),
          processed:d.data().processed===true}));
      const activity=[
        ...users.map(u=>({kind:"registration",email:u.email,time:u.createdAt,detail:u.emailVerified?"Email verified":"Email unverified"})),
        ...orders.map(o=>({kind:o.category==="paid"?"payment_success":o.category==="failed"?"payment_failed":o.category==="expired"?"checkout_expired":"checkout_created",
          email:o.email,time:o.category==="paid"?(o.paidAt||o.createdAt):o.createdAt,
          detail:o.kind+" · "+o.product+" · "+o.status})),
        ...webhookFailures.map(e=>({kind:"invoice_payment_failed",email:null,time:e.receivedAt,
          detail:"Stripe invoice payment failed; webhook "+(e.processed?"processed":"not confirmed")}))
      ].filter(x=>x.time).sort((a,b)=>b.time.localeCompare(a.time)).slice(0,60);
      return res.status(200).json({
        environment:isLive?"live":"preview_test",
        generatedAt:new Date().toISOString(),
        traffic,
        stripeExpiry:{status:expiry.status,confirmed:expiry.ids.size},
        usage,
        recentBilling,
        conversion:{...conversion,window:"7 UTC dates including today",unit:"approximate distinct browser/day per event; anonymous and non-authoritative"},
        scope:{firebaseUsers:users.length,usersTruncated:Boolean(usersPage.pageToken),
          websiteOrders:website.length,websiteOrdersTruncated:websitePage.size===100,
          billingOrders:billing.length,billingOrdersTruncated:billingPage.size===100,
          webhookEventsSampled:webhookPage.size},
        summary:{registrations:users.length,verifiedUsers:users.filter(u=>u.emailVerified).length,
          registrations7d:recentUsers.length,verifiedRegistrations7d:recentVerified,
          ...totals,invoiceFailureEvents:webhookFailures.length},
        users:users.sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||"")).slice(0,75),
        orders:orders.slice(0,100),activity
      });
    }
    // Use the existing protected administrator endpoint: no extra Vercel function.
    if(req.method==="POST" && req.body?.action==="test_email"){
      if(Object.keys(req.body).length!==1) return res.status(400).json({error:"Invalid test request."});
      if(!adminEmailConfigured()) return res.status(503).json({error:"Admin email is not configured."});
      const day=new Date().toISOString().slice(0,10);
      try{
        const result=await notifyAdmin(db,"admin_test","smoke:"+day,{
          source:"admin_dashboard",environment:process.env.VERCEL_ENV==="production"?"live":"test"
        });
        return res.status(200).json({status:result.status,message:result.status==="sent"
          ?"Test email accepted by Resend. Check delivery logs and inbox."
          :"Test already processed or currently sending. Check logs and inbox."});
      }catch(error){
        console.warn("[website-orders-admin] Email test not confirmed.",{code:typeof error?.code==="string"?error.code:"failed"});
        return res.status(503).json({error:"Test send not confirmed. Check Resend and Firestore before retrying."});
      }
    }
    const collection=db.collection("websiteOrders");
    if(req.method==="GET"){
      const snapshot=await collection.orderBy("createdAt","desc").limit(60).get();
      return res.status(200).json({orders:snapshot.docs.map(d=>safeOrder(d.id,d.data())),count:snapshot.size});
    }
    const body=req.body&&typeof req.body==="object"&&!Array.isArray(req.body)?req.body:{};
    const orderId=typeof body.orderId==="string"?body.orderId:"";
    const workflowStatus=typeof body.workflowStatus==="string"?body.workflowStatus:"";
    const adminNote=typeof body.adminNote==="string"?body.adminNote:"";
    if(!/^[a-z0-9-]{36}$/.test(orderId)||!allowedStatuses.has(workflowStatus)||adminNote.length>1500)
      return res.status(400).json({error:"Invalid order update."});
    const ref=collection.doc(orderId);
    await db.runTransaction(async tx=>{
      const old=await tx.get(ref);
      if(!old.exists)throw Object.assign(new Error("Order not found"),{statusCode:404});
      if(old.data().status!=="paid")throw Object.assign(new Error("Only paid orders can enter the delivery workflow."),{statusCode:409});
      tx.set(ref,{workflowStatus,adminNote:adminNote.trim(),workflowUpdatedAt:FieldValue.serverTimestamp(),
        updatedAt:FieldValue.serverTimestamp()}, {merge:true});
    });
    return res.status(200).json({updated:true,orderId,workflowStatus});
  }catch(e){
    const code=Number(e?.statusCode||0);
    if(code===404||code===409)return res.status(code).json({error:e.message});
    if(e?.code?.startsWith?.("auth/"))return res.status(401).json({error:"Sign in again."});
    console.error("[website-orders-admin]",{code:typeof e?.code==="string"?e.code:"server_error"});
    return res.status(503).json({error:"Order administration is unavailable. Please try again."});
  }
}
