import {auth,authReady,onAuthStateChanged} from "/workspace/firebase-auth.js";
const home=document.getElementById("kenji-like-panel");
let user=null,epoch=0,state=null,busy=false,timer,used=false;
const dialog=document.createElement("dialog");
dialog.style.cssText="background:#17343D;color:#F4F7F8;border:1px solid #E5C58A;border-radius:18px;padding:24px;width:min(340px,85vw);text-align:center";
dialog.innerHTML='<h2 style="color:#E5C58A">Your Support Matters</h2><p>Enjoying KenJi Smart Tools? Your like motivates us to keep improving.</p><button type="button" data-like style="background:#E5C58A;color:#0D2027;padding:12px;border:0;border-radius:8px;width:100%;font-weight:bold">Like KenJi Smart Tools</button><button type="button" data-later style="background:transparent;color:#B8CDD1;border:0;padding:12px">Maybe Later</button><p role="status"></p>';
document.body.append(dialog);
async function call(action,u=user){const headers={"Content-Type":"application/json"};if(action!=="like_counts"){if(!u?.emailVerified)throw Error("Verified account required");headers.Authorization="Bearer "+await u.getIdToken();}const r=await fetch("/api/member-feedback",{method:"POST",headers,body:JSON.stringify({action}),cache:"no-store"});if(!r.ok)throw Error("Please try again later.");return r.json();}
function paint(d){if(!home)return;home.querySelector("[data-total]").textContent=d.total.toLocaleString("en-US");home.querySelector("[data-today]").textContent="+"+d.today.toLocaleString("en-US")+" likes today";const b=home.querySelector("[data-like]");b.disabled=!!state?.liked||busy;b.textContent=state?.liked?"Liked ✓":"Like Us";}
function close(){if(dialog.open)dialog.close();}
async function act(action){if(busy||!user?.emailVerified)return;busy=true;const v=epoch;try{const d=await call(action);if(v!==epoch)return;state=d;paint(d);close();}catch(e){if(v===epoch){dialog.querySelector('[role=status]').textContent=e.message;if(home)home.querySelector('[role=status]').textContent=e.message;}}finally{busy=false;if(state)paint(state);}}
function schedule(){clearTimeout(timer);if(!used||!state||state.liked||state.nextAt>Date.now()||!user?.emailVerified)return;timer=setTimeout(()=>{if(!state||state.liked||state.nextAt>Date.now()||!user?.emailVerified)return;if(document.hidden||document.querySelector("dialog[open]")||document.activeElement?.matches("input,textarea,select,[contenteditable=true]")){schedule();return;}if(typeof dialog.showModal==="function")dialog.showModal();},5000);}
dialog.querySelector("[data-like]").onclick=()=>act("like_add");dialog.querySelector("[data-later]").onclick=()=>act("like_dismiss");dialog.addEventListener("cancel",e=>{e.preventDefault();act("like_dismiss");});
home?.querySelector("[data-like]").addEventListener("click",()=>{if(!user?.emailVerified){location.href="/workspace/login.html";return;}act("like_add");});
window.addEventListener("kenji:feedback-success",()=>{used=true;schedule();});
if(home){call("like_counts").then(paint).catch(()=>{});setInterval(()=>{if(!document.hidden&&!busy)call("like_counts").then(paint).catch(()=>{});},60000);}
await authReady;
onAuthStateChanged(auth,async u=>{const v=++epoch;user=u;state=null;close();clearTimeout(timer);used=false;if(!u?.emailVerified){if(home){home.querySelector("[data-like]").disabled=false;home.querySelector("[data-like]").textContent="Like Us";}return;}try{const d=await call("like_status",u);if(v!==epoch)return;state=d;paint(d);if(home)used=true;schedule();}catch{}});
