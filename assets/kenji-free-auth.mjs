// Embedded tools use the parent Firebase instance; standalone tools initialize their own.
async function getAuthSource(){
 if(window.parent!==window){try{const p=window.parent;if(p.location.origin===location.origin&&["/workspace/","/workspace/index.html"].includes(p.location.pathname)&&p.document.getElementById("tool-frame")?.contentWindow===window&&p.__kenjiWorkspaceAuthReady)return await p.__kenjiWorkspaceAuthReady;}catch{}}
 return import("/workspace/firebase-auth.js");
}
// Embedded workspace displays only the selected tool; standalone pages retain their layout.
if(window.parent!==window){
 document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a||a.hasAttribute("download")||a.target==="_blank")return;const u=new URL(a.href,location.href);if(!["http:","https:"].includes(u.protocol))return;if(u.origin!==location.origin||u.pathname!==location.pathname)a.target="_top";});
 const style=document.createElement("style");
 style.textContent="html body>header,html body>footer,html body>.mobile-dock,html body .seo-guide,html body .section-head,html body .tool-top,html body main>h1,html body main>.sub,html body .tool-card>h3,html body .tool-card>p,html body main>details{display:none!important}html body{margin:0!important;padding:0!important;background:#0D2027!important}html body main:not([hidden]){width:100%!important;max-width:none!important;margin:0!important;padding:8px!important}html body .tools-grid{display:block!important}html body .tool-card[hidden]{display:none!important}html body .section.shell{width:100%!important;margin:0!important;padding:0!important}";
 style.textContent += "html body main .card,html body main .tool-card{background:#17343D!important;color:#F4F7F8!important;border:1px solid #36525B!important;box-shadow:none!important;border-radius:14px!important;padding:16px!important}html body main label,html body main .card h2,html body main .card h3{color:#F4F7F8!important}html body main input:not([type=checkbox]):not([type=radio]),html body main textarea,html body main select{background:#0D2027!important;color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important;border-color:#52717A!important;color-scheme:dark}html body main input::placeholder,html body main textarea::placeholder{color:#B8CDD1!important;-webkit-text-fill-color:#B8CDD1!important;opacity:1}html body main .result{background:#203E47!important;color:#F4F7F8!important;border-color:#36525B!important}html body main .result b{color:#E5C58A!important}html body main input[type=checkbox]{accent-color:#75DDB5}";
 document.head.append(style);
 const cards=[...document.querySelectorAll(".tools-grid > .tool-card")];
 if(cards.length){const select=()=>{const id=location.hash.slice(1);const selected=cards.find(c=>c.id===id)||cards[0];for(const card of cards){card.hidden=card!==selected;card.inert=card!==selected;}};select();window.addEventListener("hashchange",select);}
}
// A direct tool hash opens only that utility; the unfiltered legacy directory remains available.
if(window.parent===window){
 const cards=[...document.querySelectorAll(".tools-grid > .tool-card")];
 if(cards.length){
  const select=()=>{const selected=cards.find(c=>c.id===location.hash.slice(1));for(const card of cards){card.hidden=!!selected&&card!==selected;card.inert=card.hidden;}document.body.classList.toggle("single-tool",!!selected);};
  const style=document.createElement("style");style.textContent="html body.single-tool .tools-grid{display:block!important;max-width:720px;margin-inline:auto}html body.single-tool .tool-card[hidden]{display:none!important}";document.head.append(style);select();window.addEventListener("hashchange",select);
 }
}
// Keep the same neon identity on standalone and embedded utilities.
const neonColors=Object.freeze({qr:"#00F5D4",whatsapp:"#39FF14",invoice:"#FFD700",image:"#FF4FD8","age-calculator":"#38BDF8","case-converter":"#B794FF","json-formatter":"#FF963F","password-generator":"#FF526B","percentage-calculator":"#C6FF00","tip-calculator":"#FF85A2","unit-converter":"#638CFF","word-counter":"#00E5FF"});
const neonStyle=document.createElement("style");
neonStyle.textContent="html body main .tool-card,html body main .card{border-color:var(--tool-neon,#36525B)!important;box-shadow:0 0 12px color-mix(in srgb,var(--tool-neon,#36525B) 18%,transparent)!important}html body main :is(input,textarea,select):focus-visible{outline:2px solid var(--tool-neon,#00F5D4);outline-offset:2px}";
document.head.append(neonStyle);
function applyToolNeon(){const id=location.pathname.endsWith("browser-tools.html")?location.hash.slice(1):location.pathname.split("/").pop().replace(/\\.html$/,"");const main=document.querySelector("main");if(main)main.style.setProperty("--tool-neon",neonColors[id]||"#36525B");for(const card of document.querySelectorAll(".tools-grid > .tool-card"))if(neonColors[card.id])card.style.setProperty("--tool-neon",neonColors[card.id]);}
applyToolNeon();window.addEventListener("hashchange",applyToolNeon);
const main=document.querySelector("main");
if(main){

// Public guide is outside the gated interactive main.
if(window.parent===window){
 const guide=document.createElement("section");guide.setAttribute("aria-label","Tool guide");guide.style.cssText="max-width:720px;margin:20px auto;padding:20px;border:1px solid #36525b;border-radius:16px;background:#17343d;color:#f4f7f8";
 const heading=document.createElement("h2"),steps=document.createElement("ol");heading.style.cssText="font-size:18px;color:inherit";steps.style.cssText="padding-inline-start:24px;line-height:1.9";guide.append(heading,steps);main.after(guide);
 const labels={"zh-Hans":"使用方法","zh-Hant":"使用方法",es:"Cómo usar",ms:"Cara penggunaan",th:"วิธีใช้งาน",id:"Cara menggunakan",fr:"Mode d’emploi",de:"Anleitung",pt:"Como usar",vi:"Cách sử dụng",ja:"使い方",ko:"사용 방법",ar:"طريقة الاستخدام",hi:"उपयोग कैसे करें"};
 let epoch=0;async function renderGuide(){const e=++epoch,id=location.pathname.endsWith("browser-tools.html")?location.hash.slice(1):location.pathname.split("/").pop().replace(/\.html$/,"");guide.hidden=true;guide.style.display="none";if(!Object.hasOwn(neonColors,id))return;try{const {getToolGuide}=await import("./kenji-tool-guides.mjs");if(e!==epoch)return;const raw=document.documentElement.lang||"en",locale=/^zh-(CN|SG|Hans)$/i.test(raw)?"zh-Hans":/^zh-(TW|HK|Hant)$/i.test(raw)?"zh-Hant":raw.split("-")[0];const items=getToolGuide(id,locale);if(!items.length)return;heading.textContent=labels[locale]||"How to use";steps.replaceChildren(...items.map(text=>{const li=document.createElement("li");li.textContent=text;return li;}));guide.style.borderColor=neonColors[id];guide.hidden=false;guide.style.display="block";}catch{}}
 window.addEventListener("hashchange",renderGuide);new MutationObserver(renderGuide).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});renderGuide();
}

 // Standalone statistics remain visible to guests; only verified accounts may change likes.
 if(window.parent===window){
 const panel=document.createElement("section"),label=document.createElement("span"),button=document.createElement("button");
 panel.style.cssText="max-width:720px;margin:16px auto;padding:12px;display:flex;gap:16px;align-items:center;justify-content:center;color:inherit";
 label.setAttribute("role","status");button.type="button";button.disabled=true;button.textContent="♡ Like";button.setAttribute("aria-pressed","false");panel.append(label,button);main.before(panel);
 let epoch=0,current="",liked=false,source=null,busy=false;
 const request=async(action,extra={},token)=>{const r=await fetch("/api/member-feedback",{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify({action,...extra})});if(!r.ok)throw Error("Statistics unavailable");return r.json();};
 const fmt=n=>Number.isSafeInteger(n)&&n>=0?n.toLocaleString():"—";
 const paint=t=>{label.textContent="Views "+fmt(t?.views)+" · Likes "+fmt(t?.likes);};
 const paintLike=t=>{liked=t?.liked===true;button.textContent=liked?"♥ Liked":"♡ Like";button.setAttribute("aria-pressed",String(liked));};
 async function refresh(){const id=location.pathname.endsWith("browser-tools.html")?location.hash.slice(1):location.pathname.split("/").pop().replace(/\.html$/,"");const e=++epoch;current=id;panel.hidden=!Object.hasOwn(neonColors,id);panel.style.display=panel.hidden?"none":"flex";if(panel.hidden)return;button.disabled=true;button.style.borderColor=neonColors[id];paint();paintLike();try{const t=await request("tool_view",{tool:id});if(e===epoch)paint(t);}catch{}try{source=await getAuthSource();await source.authReady;await source.auth.authStateReady();if(e!==epoch||!source.auth.currentUser?.emailVerified)return;const t=await request("tool_status",{tool:id},await source.auth.currentUser.getIdToken());if(e!==epoch)return;paint(t);paintLike(t);button.disabled=busy;}catch{}}
 button.addEventListener("click",async()=>{if(busy||!source?.auth.currentUser?.emailVerified)return;const e=epoch,id=current;busy=true;button.disabled=true;try{const t=await request("tool_like",{tool:id,liked:!liked},await source.auth.currentUser.getIdToken());if(e===epoch){paint(t);paintLike(t);}}catch{}finally{busy=false;if(e===epoch)button.disabled=!source.auth.currentUser?.emailVerified;else refresh();}});
 window.addEventListener("hashchange",refresh);refresh();
 }

 const gate=document.createElement("section");
 gate.style.cssText="max-width:560px;margin:32px auto;padding:24px;text-align:center;background:#17343d;color:#f4f7f8;border:1px solid #36525b;border-radius:16px";
 gate.innerHTML='<h2 style="font-size:18px;color:#F4F7F8">Sign in to use tools</h2><p style="font-size:13px;color:#B8CDD1">Free verified account · No payment</p><a style="display:block;padding:12px;border-radius:10px;background:#E5C58A!important;color:#0D2027!important;-webkit-text-fill-color:#0D2027!important;font-weight:700;text-decoration:none" href="/workspace/login.html" target="_top">Sign in</a><a style="display:block;padding:10px;color:#E5C58A" href="/workspace/signup.html" target="_top">Create free account</a><p id="freeGateStatus" role="status">Checking your account…</p>';
 gate.hidden=true;gate.style.setProperty("display","none","important");
 const pending=document.createElement("p");pending.setAttribute("role","status");pending.style.cssText="text-align:center;color:#B8CDD1;padding:16px;font-size:14px";pending.textContent="Loading tool…";main.before(pending,gate);
 const status=gate.querySelector("#freeGateStatus");
 for(const link of gate.querySelectorAll("a"))link.addEventListener("click",()=>{try{sessionStorage.setItem("kenji-free-return",(()=>{try{if(window.parent!==window&&window.parent.location.pathname==="/workspace/")return window.parent.location.pathname+window.parent.location.search+window.parent.location.hash;}catch{}return location.pathname+location.search+location.hash;})());}catch{}});
 try{const source=await getAuthSource();await source.authReady;await source.auth.authStateReady();const sent=new Set();async function record(user){if(!user?.emailVerified||main.hidden)return;const id=location.pathname.endsWith("browser-tools.html")?location.hash.slice(1):location.pathname.split("/").pop().replace(/\.html$/,"");if(!Object.hasOwn(neonColors,id))return;const key=user.uid+":"+id+":"+new Date().toISOString().slice(0,10);if(sent.has(key))return;sent.add(key);try{const r=await fetch("/api/member-feedback",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await user.getIdToken()},body:JSON.stringify({action:"member_tool_use",tool:id})});if(!r.ok)throw Error();}catch{sent.delete(key);}}window.addEventListener("hashchange",()=>record(source.auth.currentUser));const paint=user=>{const allowed=!!user?.emailVerified;main.hidden=!allowed;main.inert=!allowed;pending.remove();gate.hidden=allowed;gate.style.setProperty("display",allowed?"none":"block","important");status.textContent=user&&!allowed?"Please verify your email before using tools.":"";if(allowed)record(user);};paint(source.auth.currentUser);const unsubscribe=source.onAuthStateChanged(source.auth,paint);window.addEventListener("pagehide",unsubscribe,{once:true});}catch{pending.remove();gate.hidden=false;gate.style.setProperty("display","block","important");status.textContent="Account verification unavailable. Please try again.";}
}
