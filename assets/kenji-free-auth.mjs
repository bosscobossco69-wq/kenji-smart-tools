import {auth,authReady,onAuthStateChanged} from "/workspace/firebase-auth.js";
const main=document.querySelector("main");
if(main){
 const gate=document.createElement("section");
 gate.style.cssText="max-width:560px;margin:32px auto;padding:24px;text-align:center;background:#17343d;color:#f4f7f8;border:1px solid #36525b;border-radius:16px";
 gate.innerHTML='<h2>Sign in to use free tools</h2><p>Create a free account and verify your email. No payment required.</p><p><a style="color:#e5c58a" href="/workspace/signup.html" target="_top">Create free account</a> · <a style="color:#e5c58a" href="/workspace/login.html" target="_top">Sign in</a></p><p id="freeGateStatus" role="status">Checking your account…</p>';
 main.before(gate);
 const status=gate.querySelector("#freeGateStatus");
 for(const link of gate.querySelectorAll("a"))link.addEventListener("click",()=>{try{sessionStorage.setItem("kenji-free-return",(()=>{try{if(window.parent!==window&&window.parent.location.pathname==="/workspace/")return window.parent.location.pathname+window.parent.location.search+window.parent.location.hash;}catch{}return location.pathname+location.search+location.hash;})());}catch{}});
 try{await authReady;onAuthStateChanged(auth,user=>{const allowed=!!user?.emailVerified;main.hidden=!allowed;main.inert=!allowed;gate.hidden=allowed;status.textContent=user&&!allowed?"Please verify your email before using tools.":"";});}catch{status.textContent="Account verification unavailable. Please try again.";}
}
