// Proposed tier ceilings; not active entitlements until server enforcement and cost validation.
export const AI_CAPACITY = Object.freeze(Object.fromEntries(Object.entries({
 free:[10,20,2000,6000,3000,2,20],
 lite:[30,100,5000,15000,5000,5,100],
 pro:[100,200,10000,30000,10000,10,500],
 "pro+":[300,500,20000,60000,20000,20,2048],
 ultra:[1000,1000,40000,120000,40000,50,5120]
}).map(([tier,v])=>[tier,Object.freeze(Object.fromEntries(["chats","turns","inputChars","contextChars","memoryChars","fileMiB","storageMiB"].map((k,i)=>[k,v[i]])))])));
export function capacityForTier(tier){return Object.hasOwn(AI_CAPACITY,tier)?AI_CAPACITY[tier]:AI_CAPACITY.free;}
export function capacityUsage(used,limit){if(!Number.isSafeInteger(used)||used<0||!Number.isSafeInteger(limit)||limit<=0)throw new RangeError("Invalid capacity");return {used,limit,remaining:Math.max(0,limit-used),warning:used>=limit?"full":used>=limit*0.8?"near":"normal"};}

// Resolve only trusted server-side subscription records, never client claims.
export function subscriptionCapacityTier(billing,now=Date.now()){
 if(!billing||!["active","trialing"].includes(billing.status)||!Number.isFinite(now))return "free";
 const raw=billing.currentPeriodEnd;const end=raw instanceof Date?raw.getTime():typeof raw?.toMillis==="function"?raw.toMillis():NaN;
 if(!Number.isFinite(end)||end<=now)return "free";
 const tier=({lite:"lite",pro:"pro",pro_plus:"pro+",ultra:"ultra"})[billing.planId];
 return typeof tier==="string"&&Object.hasOwn(AI_CAPACITY,tier)?tier:"free";
}
