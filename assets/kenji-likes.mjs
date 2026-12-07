import {auth,authReady,onAuthStateChanged} from "/workspace/firebase-auth.js";
const home=document.getElementById("kenji-like-panel");
let user=null,epoch=0,state=null,busy=false,timer,used=false;
const dialog=document.createElement("dialog");
dialog.id="kenji-like-dialog";
dialog.setAttribute("aria-labelledby","kenji-like-title");
const style=document.createElement("style");
style.textContent=`
#kenji-like-dialog{box-sizing:border-box!important;position:fixed!important;inset:0!important;margin:auto!important;width:min(340px,calc(100vw - 40px))!important;max-height:85dvh;overflow:auto;background:#17343D!important;color:#F4F7F8!important;border:1px solid #967B50!important;border-radius:22px!important;padding:24px!important;text-align:center;box-shadow:0 20px 70px #0007;font-family:inherit}
#kenji-like-dialog::backdrop{background:rgba(5,17,22,.76)}
#kenji-like-dialog h2{font-size:22px!important;line-height:1.25!important;letter-spacing:-.4px!important;color:#E5C58A!important;margin:14px 0 10px!important}
#kenji-like-dialog p{font-size:14px!important;line-height:1.55!important;color:#B8CDD1!important;margin:8px 0!important}
#kenji-like-dialog button{box-sizing:border-box!important;min-height:44px!important;box-shadow:none!important;transform:none!important;font:inherit!important;cursor:pointer}
#kenji-like-dialog button:focus-visible{outline:2px solid #F4F7F8!important;outline-offset:3px}
#kenji-like-dialog [data-like]{display:block!important;width:100%!important;background:#E5C58A!important;color:#0D2027!important;border:0!important;border-radius:12px!important;padding:13px 8px!important;font-size:14px!important;font-weight:700!important;margin:20px 0 8px!important}
#kenji-like-dialog [data-later],#kenji-like-dialog [data-close]{background:transparent!important;color:#B8CDD1!important;border:0!important;border-radius:10px!important;padding:8px!important;font-size:13px!important}
#kenji-like-dialog [data-close]{position:absolute;top:8px;right:8px;width:44px;font-size:23px!important}
#kenji-like-dialog .kl-heart{display:grid;place-items:center;margin:4px auto 0;width:58px;height:58px;border-radius:50%;background:#293E40;color:#E5C58A}
#kenji-like-dialog .kl-foot{border-top:1px solid #36525B;margin-top:12px;padding-top:12px;font-size:11px;color:#B8CDD1}
#kenji-like-dialog [role=status]:empty{display:none}
`;
document.head.append(style);
dialog.innerHTML='<button type="button" data-close aria-label="Close reminder">×</button><div class="kl-heart" aria-hidden="true"><svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg></div><h2 id="kenji-like-title">Your Support Matters</h2><p>Enjoying KenJi Smart Tools?</p><p>Your support inspires us to build better tools for everyone.</p><button type="button" data-like>♡ &nbsp; Like KenJi Smart Tools</button><button type="button" data-later>Maybe Later</button><p role="status"></p><div class="kl-foot">One like. A meaningful difference.</div>';
document.body.append(dialog);
async function call(action,u=user){const headers={"Content-Type":"application/json"};if(action!=="like_counts"){if(!u?.emailVerified)throw Error("Verified account required");headers.Authorization="Bearer "+await u.getIdToken();}const r=await fetch("/api/member-feedback",{method:"POST",headers,body:JSON.stringify({action}),cache:"no-store"});if(!r.ok)throw Error("Please try again later.");return r.json();}
function paint(d){if(!home)return;home.querySelector("[data-total]").textContent=d.total.toLocaleString("en-US");home.querySelector("[data-today]").textContent="+"+d.today.toLocaleString("en-US")+" likes today";const b=home.querySelector("[data-like]");b.disabled=!!state?.liked||busy;b.textContent=state?.liked?"Liked ✓":"Like Us";}
function close(){if(dialog.open)dialog.close();}
async function act(action){if(busy||!user?.emailVerified)return;busy=true;const v=epoch;try{const d=await call(action);if(v!==epoch)return;state=d;paint(d);close();}catch(e){if(v===epoch){dialog.querySelector('[role=status]').textContent=e.message;if(home)home.querySelector('[role=status]').textContent=e.message;}}finally{busy=false;if(state)paint(state);}}
function schedule(){clearTimeout(timer);if(!used||!state||state.liked||state.nextAt>Date.now()||!user?.emailVerified)return;timer=setTimeout(()=>{if(!state||state.liked||state.nextAt>Date.now()||!user?.emailVerified)return;if(document.hidden||document.querySelector("dialog[open],#mobileNavLinks.is-open")||document.activeElement?.matches("input,textarea,select,[contenteditable=true]")){schedule();return;}if(typeof dialog.showModal==="function")dialog.showModal();},5000);}
dialog.querySelector("[data-close]").onclick=()=>act("like_dismiss");dialog.querySelector("[data-like]").onclick=()=>act("like_add");dialog.querySelector("[data-later]").onclick=()=>act("like_dismiss");dialog.addEventListener("cancel",e=>{e.preventDefault();act("like_dismiss");});
home?.querySelector("[data-like]").addEventListener("click",()=>{if(!user?.emailVerified){location.href="/workspace/login.html";return;}act("like_add");});
window.addEventListener("kenji:feedback-success",()=>{used=true;schedule();});
if(home){call("like_counts").then(paint).catch(()=>{});setInterval(()=>{if(!document.hidden&&!busy)call("like_counts").then(paint).catch(()=>{});},60000);}
await authReady;
onAuthStateChanged(auth,async u=>{const v=++epoch;user=u;state=null;close();clearTimeout(timer);used=false;if(!u?.emailVerified){if(home){home.querySelector("[data-like]").disabled=false;home.querySelector("[data-like]").textContent="Like Us";}return;}try{const d=await call("like_status",u);if(v!==epoch)return;state=d;paint(d);if(home)used=true;schedule();}catch{}});
