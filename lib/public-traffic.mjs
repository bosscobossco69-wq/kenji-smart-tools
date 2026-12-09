import {freeTools} from "../assets/kenji-free-tools.mjs";
const ids=new Set(freeTools.map(t=>t.id));
export function validateTrafficEvent(body){
 if(!body||typeof body!=="object"||Array.isArray(body))return null;
 const {kind,visitor,tool}=body;
 if(typeof visitor!=="string"||!/^[a-f0-9]{32}$/.test(visitor))return null;
 if(kind==="visit"&&Object.keys(body).length===2)return {kind,visitor};
 if((kind==="tool_open"||kind==="tool_like")&&ids.has(tool)&&Object.keys(body).length===3)return {kind,visitor,tool};
 return null;
}
export function summarizeTraffic(days){
 const totals={visits:0,toolOpens:0,toolCount:ids.size};
 const trend=[],popular=Object.fromEntries([...ids].map(id=>[id,0]));
 const likes=Object.fromEntries([...ids].map(id=>[id,0]));
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 for(const day of days){
  const visits=count(day.visits);let toolOpens=0;
  for(const id of ids){const n=count(day.tools?.[id]);popular[id]+=n;toolOpens+=n;likes[id]+=count(day.likes?.[id]);}
  totals.visits+=visits;totals.toolOpens+=toolOpens;
  trend.push({date:day.date,visits,toolOpens});
 }
 return {totals,trend,popular,likes};
}
