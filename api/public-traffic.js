import {createHash} from "node:crypto";
import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getFirestore,FieldValue} from "firebase-admin/firestore";
import {validateTrafficEvent,summarizeTraffic} from "../lib/public-traffic.mjs";
function collection(){
 const projectId=process.env.FIREBASE_PROJECT_ID,account=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON||"null");
 if(!projectId||account?.project_id!==projectId)throw Error("Unavailable");
 const app=getApps()[0]||initializeApp({credential:cert(account),projectId});
 return getFirestore(app).collection("traffic_"+(process.env.VERCEL_ENV==="production"?"live":"test"));
}
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 try{
 if(req.method==="GET"&&req.query?.action==="cleanup"){
  const secret=process.env.CRON_SECRET;
  if(!secret||req.headers.authorization!=="Bearer "+secret)return res.status(401).end();
  const col=collection();const cutoff=new Date(Date.now()-2*86400000).toISOString().slice(0,10);
  const cursor=req.query?.cursor;
  if(cursor!==undefined&&(typeof cursor!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(cursor)))return res.status(400).end();
  let query=col.where("date","<",cutoff).orderBy("date");if(cursor)query=query.startAfter(cursor);
  const days=await query.limit(7).get();
  let deleted=0, nextCursor=cursor||null, repeat=false;
  for(const day of days.docs){const markers=await day.ref.collection("dedup").where("expiresAt","<=",new Date()).limit(100).get();if(markers.empty){nextCursor=day.id;continue;}const batch=col.firestore.batch();for(const marker of markers.docs)batch.delete(marker.ref);await batch.commit();deleted+=markers.size;if(markers.size===100){repeat=true;break;}nextCursor=day.id;}
  return res.status(200).json({deleted,nextCursor,more:repeat||days.size===7});
 }
 if(req.method==="GET"){
  const col=collection(),today=new Date().toISOString().slice(0,10);
  const [total,days]=await Promise.all([col.doc("total").get(),col.where("date",">=",new Date(Date.now()-29*86400000).toISOString().slice(0,10)).orderBy("date").limit(30).get()]);
  const summary=summarizeTraffic(days.docs.map(d=>d.data()));
  const all=summarizeTraffic([total.data()||{}]);
  res.setHeader("Cache-Control","public, s-maxage=60");
  return res.status(200).json({...summary,totals:all.totals,popular:all.popular,likes:all.likes,today:summary.trend.find(d=>d.date===today)||{date:today,visits:0,toolOpens:0},scope:"daily anonymous browser visits and tool opens since tracking began",dailyLimit:10000,limited:days.docs.some(d=>(d.data().acceptedEvents||0)>=10000)});
 }
 if(req.method!=="POST")return res.status(405).end();
 if(req.headers.origin!=="https://"+req.headers.host)return res.status(403).end();
 const event=validateTrafficEvent(req.body);
 if(!event)return res.status(400).end();
 if(req.headers["content-type"]?.split(";")[0]!=="application/json")return res.status(415).end();
 if(req.headers["sec-fetch-site"]&&req.headers["sec-fetch-site"]!=="same-origin")return res.status(403).end();
 const col=collection(),date=new Date().toISOString().slice(0,10);
 const key=createHash("sha256").update((event.kind==="tool_like"?"lifetime":date)+":"+event.visitor+":"+event.kind+":"+(event.tool||"")).digest("hex");
 const day=col.doc(date),total=col.doc("total"),marker=event.kind==="tool_like"?total.collection("likes").doc(key):day.collection("dedup").doc(key);
 // Bound anonymous writes per UTC day; reject further new markers at the ceiling.
 const ceiling=10000;
 const accepted=await col.firestore.runTransaction(async tx=>{
  if((await tx.get(marker)).exists)return true;
  const current=await tx.get(day);
  if((current.data()?.acceptedEvents||0)>=ceiling)return false;
  const increment=event.kind==="visit"?{visits:FieldValue.increment(1)}:event.kind==="tool_like"?{likes:{[event.tool]:FieldValue.increment(1)}}:{tools:{[event.tool]:FieldValue.increment(1)}};
  tx.set(marker,event.kind==="tool_like"?{liked:true}:{expiresAt:new Date(Date.now()+2*86400000)});
  tx.set(day,{date,...increment,acceptedEvents:FieldValue.increment(1)},{merge:true});
  tx.set(total,increment,{merge:true});return true;
 });
 return res.status(accepted?204:429).end();
 }catch{return res.status(503).json({error:"Traffic statistics unavailable"});}
}
