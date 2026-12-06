// Verification foundation only; never treat this response as authorization to create an account.
import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
const allowedHosts = new Set(["kenjismarttools.com","kenji-smart-tools.vercel.app"]);
export default async function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  const preview=process.env.VERCEL_ENV==="preview";
  const host=String(req.headers.host||"");
  if(preview ? host!==process.env.VERCEL_URL : !allowedHosts.has(host)) return res.status(403).json({error:"Invalid host."});
  const sitekey=process.env.TURNSTILE_SITE_KEY, secret=process.env.TURNSTILE_SECRET_KEY;
  if(!sitekey||!secret) return res.status(503).json({error:"Verification unavailable."});
  if(req.method==="GET") return res.status(200).json({sitekey,registrationEnabled:process.env.TURNSTILE_SERVER_SIGNUP_ENABLED==="true"});
  if(req.method!=="POST"){res.setHeader("Allow","GET, POST");return res.status(405).json({error:"Method not allowed."});}
  if(req.headers.origin!=="https://"+host||req.headers["content-type"]?.split(";")[0]!=="application/json") return res.status(403).json({error:"Invalid request."});
  const token=req.body?.token;
  if(typeof token!=="string"||!token||token.length>2048) return res.status(400).json({error:"Verification required."});
  try {
    const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(8000)});
    if(!response.ok) return res.status(503).json({error:"Verification unavailable."});
    const result=await response.json();
    if(result.success!==true||result.action!=="signup"||(result.hostname!==host && !(preview && process.env.TURNSTILE_TEST_MODE==="true" && result.hostname==="localhost"))) return res.status(403).json({error:"Verification failed. Please try again."});
    if(req.body?.operation!=="create_account")return res.status(200).json({verified:true});
    const {email,password,name}=req.body;
    if(typeof email!=="string"||email.length>254||typeof password!=="string"||password.length<6||password.length>128||typeof name!=="string"||!name.trim()||name.length>100)return res.status(400).json({error:"Invalid registration details."});
    if(process.env.TURNSTILE_SERVER_SIGNUP_ENABLED!=="true")return res.status(503).json({error:"Registration unavailable."});
    const projectId=process.env.FIREBASE_PROJECT_ID;
    const account=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON||"{}");
    if(!projectId||account.project_id!==projectId)throw Error("Invalid configuration");
    const app=getApps()[0]||initializeApp({credential:cert(account),projectId});
    try{await getAuth(app).createUser({email,password,displayName:name.trim(),emailVerified:false});}
    catch(error){if(error.code==="auth/email-already-exists")return res.status(409).json({error:"Unable to register. Try signing in or resetting your password."});throw error;}
    return res.status(201).json({created:true});
  }catch{return res.status(503).json({error:"Verification unavailable."});}
}
