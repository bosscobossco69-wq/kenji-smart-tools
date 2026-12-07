/* AI access UI and safe account return routing; server-backed services keep their own ID-token checks. */
(()=>{
if(location.pathname!=="/ai-customer-reply.html"&&location.pathname!=="/workspace/account.html")return;
const locked=[...document.querySelectorAll("[data-kenji-locked]")],gates=[...document.querySelectorAll("[data-kenji-unlock]")];
const paths=new Set(["/","/index.html","/age-calculator.html","/tip-calculator.html","/percentage-calculator.html","/word-counter.html","/json-formatter.html","/password-generator.html","/unit-converter.html","/case-converter.html","/ai-customer-reply.html"]);
const key="kenji-return-to-tool";
const language=document.documentElement.lang||"en";const locale=/^zh-(TW|HK|Hant)/i.test(language)?"zh-TW":/^zh/i.test(language)?"zh-CN":["th","es","ms"].includes(language.split("-")[0])?language.split("-")[0]:"en";
const text={
en:["Unlock AI Customer Reply","Sign in with a verified email to use AI Customer Reply. Available AI Credits are required for generation.","Create free account","Sign in / Google","Checking member access…","Verify your email to continue.","Sign in to unlock.","Access check unavailable. Retry by refreshing this page."],
"zh-CN":["解锁 AI 客服回复","验证邮箱并登录后可使用 AI 客服回复，生成回复需要可用 AI Credits。","免费注册","登录 / Google","正在检查会员权限…","请验证邮箱后继续。","请登录解锁。","暂时无法验证权限，请刷新重试。"],
"zh-TW":["解鎖 AI 客服回覆","驗證信箱並登入後可使用 AI 客服回覆，生成回覆需要可用 AI Credits。","免費註冊","登入 / Google","正在檢查會員權限…","請驗證信箱後繼續。","請登入解鎖。","暫時無法驗證權限，請重新整理。"],
th:["ปลดล็อก AI Customer Reply","เข้าสู่ระบบด้วยอีเมลที่ยืนยันแล้วและใช้เครดิต AI ที่มีเพื่อสร้างข้อความตอบกลับ","สมัครฟรี","เข้าสู่ระบบ / Google","กำลังตรวจสอบสิทธิ์…","ยืนยันอีเมลเพื่อดำเนินการ","เข้าสู่ระบบเพื่อปลดล็อก","ตรวจสอบไม่ได้ โปรดรีเฟรช"],
es:["Desbloquea AI Customer Reply","Inicia sesión con un correo verificado. Generar respuestas requiere créditos de IA disponibles.","Crear cuenta gratis","Iniciar sesión / Google","Comprobando acceso…","Verifica tu correo para continuar.","Inicia sesión para desbloquear.","No se pudo comprobar. Actualiza la página."],
ms:["Buka AI Customer Reply","Log masuk dengan e-mel yang disahkan. Penjanaan jawapan memerlukan Kredit AI yang tersedia.","Daftar percuma","Log masuk / Google","Menyemak akses…","Sahkan e-mel untuk meneruskan.","Log masuk untuk membuka akses.","Semakan tidak tersedia. Muat semula halaman."]
}[locale];
const suffix=locale==="en"?"":"."+locale;
for(const gate of gates){gate.querySelector("h2").textContent=text[0];gate.querySelector(".ku-copy>p").textContent=text[1];gate.querySelector("[data-kenji-gate-status]").textContent=text[4];for(const [i,kind] of ["signup","login"].entries()){const a=gate.querySelector('[data-kenji-auth="'+kind+'"]');a.textContent=text[2+i];a.href="/workspace/"+kind+suffix+".html";a.target="_top";a.addEventListener("click",()=>{try{if(location.pathname==="/ai-customer-reply.html")sessionStorage.removeItem("kenji-free-return");if(paths.has(location.pathname))sessionStorage.setItem(key,location.pathname==="/ai-customer-reply.html"?"/workspace/?mode=ai":location.pathname+(location.pathname==="/"||location.pathname==="/index.html"?"#tools":""));}catch{}});}}
let epoch=0,lastUid=null,unlocked=false;
const preview=location.pathname==="/ai-customer-reply.html";
let accessState="checking",dialogOpen=false;
if(preview){
 for(const gate of gates){
  Object.assign(gate.style,{position:"fixed",inset:"0",zIndex:"10000",margin:"0",padding:"24px",overflow:"auto",background:"#102830"});
  gate.setAttribute("role","dialog");gate.setAttribute("aria-modal","true");
  const close=document.createElement("button");close.type="button";close.textContent="×";close.setAttribute("aria-label","Close");close.style.cssText="position:absolute;right:16px;top:12px;z-index:1";gate.append(close);
  close.onclick=()=>{dialogOpen=false;gate.hidden=true;};
 }
 const intercept=e=>{if(accessState==="verified")return;const target=e.target.closest?.("#chat-input,#send-chat,#voice-input,#chat-form");if(!target)return;e.preventDefault();e.stopImmediatePropagation();if(accessState==="checking")return;dialogOpen=true;for(const gate of gates)gate.hidden=false;};
 for(const type of ["pointerdown","focusin","click","keydown","submit"])document.addEventListener(type,intercept,true);
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&dialogOpen){dialogOpen=false;for(const gate of gates)gate.hidden=true;}});
}

function paint(ok,message){unlocked=ok;if(preview){accessState=ok?"verified":message===text[4]?"checking":"guest";if(ok)dialogOpen=false;}for(const el of locked){el.hidden=preview?false:!ok;el.inert=preview?false:!ok;}for(const gate of gates){gate.hidden=preview?(ok||!dialogOpen||message===text[4]):ok;const checking=!ok&&message===text[4];gate.setAttribute("aria-busy",String(checking));gate.querySelector("h2").hidden=checking;gate.querySelector(".ku-copy>p").hidden=checking;gate.querySelector(".ku-mark").hidden=checking;gate.querySelector(".ku-actions").hidden=checking||(!preview&&!!lastUid);gate.querySelector("[data-kenji-gate-status]").textContent=message||"";}}
paint(false,text[4]);
(async()=>{try{const f=await import("/workspace/firebase-auth.js");await f.authReady;await f.auth.authStateReady();f.onAuthStateChanged(f.auth,async user=>{const v=++epoch;if(!user&&!lastUid&&!preview){paint(false,text[4]);await new Promise(resolve=>setTimeout(resolve,1200));if(v!==epoch)return;user=f.auth.currentUser;}const uid=user?.uid||null;if(lastUid&&lastUid!==uid&&unlocked){paint(false,text[6]);location.reload();return;}lastUid=uid;if(preview&&user?.emailVerified){paint(true);return;}paint(false,user?.emailVerified?text[4]:user?text[5]:text[6]);for(const gate of gates){const actions=gate.querySelector(".ku-actions");if(actions)actions.hidden=(!preview&&!!user)||gate.getAttribute("aria-busy")==="true";}if(!user?.emailVerified)return;
 try{const token=await user.getIdToken();const r=await fetch("/api/account-billing",{headers:{Authorization:"Bearer "+token},cache:"no-store"});if(!r.ok)throw Error("Access unavailable");if(v!==epoch||f.auth.currentUser?.uid!==uid)return;
 if(location.pathname==="/workspace/account.html"){let dest=null;try{dest=sessionStorage.getItem(key);sessionStorage.removeItem(key);if(dest==="/ai-customer-reply.html"||dest==="/workspace/")dest="/workspace/?mode=ai";}catch{}if(typeof dest==="string"&&(paths.has(dest)||dest==="/workspace/?mode=ai"||dest==="/#tools"||dest==="/index.html#tools"||/^\/workspace\/billing\.html#(?:plan-(?:lite|pro|pro_plus|ultra)-(?:monthly|yearly)|pack-(?:mini|basic|pro|business))$/.test(dest))){if(window.parent!==window)window.top.location.replace(dest);else location.replace(dest);return;}}
 paint(true);
 }catch{if(v===epoch)paint(false,text[7]);}
 });}catch{paint(false,text[7]);}})();
})();