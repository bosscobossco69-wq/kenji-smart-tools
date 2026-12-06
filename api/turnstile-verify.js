// Verification foundation only; never treat this response as authorization to create an account.
const allowedHosts = new Set(["kenjismarttools.com","kenji-smart-tools.vercel.app"]);
export default async function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  const preview=process.env.VERCEL_ENV==="preview";
  const host=String(req.headers.host||"");
  if(preview ? host!==process.env.VERCEL_URL : !allowedHosts.has(host)) return res.status(403).json({error:"Invalid host."});
  const sitekey=process.env.TURNSTILE_SITE_KEY, secret=process.env.TURNSTILE_SECRET_KEY;
  if(!sitekey||!secret) return res.status(503).json({error:"Verification unavailable."});
  if(req.method==="GET") return res.status(200).json({sitekey});
  if(req.method!=="POST"){res.setHeader("Allow","GET, POST");return res.status(405).json({error:"Method not allowed."});}
  if(req.headers.origin!=="https://"+host||req.headers["content-type"]?.split(";")[0]!=="application/json") return res.status(403).json({error:"Invalid request."});
  const token=req.body?.token;
  if(typeof token!=="string"||!token||token.length>2048) return res.status(400).json({error:"Verification required."});
  try {
    const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(8000)});
    if(!response.ok) return res.status(503).json({error:"Verification unavailable."});
    const result=await response.json();
    if(result.success!==true||result.action!=="signup"||(result.hostname!==host && !(preview && process.env.TURNSTILE_TEST_MODE==="true" && result.hostname==="localhost"))) return res.status(403).json({error:"Verification failed. Please try again."});
    return res.status(200).json({verified:true});
  }catch{return res.status(503).json({error:"Verification unavailable."});}
}
