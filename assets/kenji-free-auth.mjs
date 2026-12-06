import {auth,authReady,onAuthStateChanged} from "/workspace/firebase-auth.js";
// Embedded workspace displays only the selected tool; standalone pages retain their layout.
if(window.parent!==window){
 const style=document.createElement("style");
 style.textContent="html body>header,html body>footer,html body>.mobile-dock,html body .seo-guide,html body .section-head,html body .tool-top,html body main>h1,html body main>.sub,html body .tool-card>h3,html body .tool-card>p,html body main>details{display:none!important}html body{margin:0!important;padding:0!important;background:#0D2027!important}html body main:not([hidden]){width:100%!important;max-width:none!important;margin:0!important;padding:8px!important}html body .tools-grid{display:block!important}html body .tool-card[hidden]{display:none!important}html body .section.shell{width:100%!important;margin:0!important;padding:0!important}";
 document.head.append(style);
 const cards=[...document.querySelectorAll(".tools-grid > .tool-card")];
 if(cards.length){const select=()=>{const id=location.hash.slice(1);const selected=cards.find(c=>c.id===id)||cards[0];for(const card of cards){card.hidden=card!==selected;card.inert=card!==selected;}};select();window.addEventListener("hashchange",select);}
}
const main=document.querySelector("main");
if(main){
 const gate=document.createElement("section");
 gate.style.cssText="max-width:560px;margin:32px auto;padding:24px;text-align:center;background:#17343d;color:#f4f7f8;border:1px solid #36525b;border-radius:16px";
 gate.innerHTML='<h2 style="font-size:18px;color:#F4F7F8">Sign in to use tools</h2><p style="font-size:13px;color:#B8CDD1">Free verified account · No payment</p><a style="display:block;padding:12px;border-radius:10px;background:#E5C58A!important;color:#0D2027!important;-webkit-text-fill-color:#0D2027!important;font-weight:700;text-decoration:none" href="/workspace/login.html" target="_top">Sign in</a><a style="display:block;padding:10px;color:#E5C58A" href="/workspace/signup.html" target="_top">Create free account</a><p id="freeGateStatus" role="status">Checking your account…</p>';
 main.before(gate);
 const status=gate.querySelector("#freeGateStatus");
 for(const link of gate.querySelectorAll("a"))link.addEventListener("click",()=>{try{sessionStorage.setItem("kenji-free-return",(()=>{try{if(window.parent!==window&&window.parent.location.pathname==="/workspace/")return window.parent.location.pathname+window.parent.location.search+window.parent.location.hash;}catch{}return location.pathname+location.search+location.hash;})());}catch{}});
 try{await authReady;onAuthStateChanged(auth,user=>{const allowed=!!user?.emailVerified;main.hidden=!allowed;main.inert=!allowed;gate.hidden=allowed;status.textContent=user&&!allowed?"Please verify your email before using tools.":"";});}catch{status.textContent="Account verification unavailable. Please try again.";}
}
