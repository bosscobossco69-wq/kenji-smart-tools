// Informational plan chooser; no checkout or unverified promotional claims.
export function mountMembershipOffer(trigger){
 if(!trigger)return;
 const dialog=document.createElement("dialog");
 dialog.className="kenji-offer compact-offer";
 dialog.setAttribute("aria-labelledby","compact-offer-title");
 const style=document.createElement("style");
 style.textContent=`
 html body dialog.compact-offer{box-sizing:border-box!important;position:fixed!important;inset:0!important;margin:auto!important;width:min(380px,calc(100% - 32px))!important;max-width:380px!important;height:auto!important;max-height:calc(100dvh - 32px)!important;overflow:auto!important;padding:20px!important;border:1px solid #36525B!important;border-radius:18px!important;background:#0D2027!important;color:#F4F7F8!important;box-shadow:0 18px 70px #0008!important;text-align:left!important;font:14px/1.5 system-ui,sans-serif!important}
 dialog.compact-offer::backdrop{background:rgba(0,0,0,.65)}
 html body dialog.compact-offer .offer-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
 html body dialog.compact-offer h2{font:700 21px/1.3 system-ui,sans-serif!important;color:#E5C58A!important;margin:0!important;letter-spacing:normal!important}
 html body dialog.compact-offer p{font:14px/1.5 system-ui,sans-serif!important;color:#B8CDD1!important;margin:8px 0!important}
 html body dialog.compact-offer .offer-close{position:static!important;width:36px!important;height:36px!important;min-height:0!important;padding:0!important;border:1px solid #36525B!important;border-radius:50%!important;background:#17343D!important;color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important;box-shadow:none!important;font:22px/1 system-ui!important}
 html body dialog.compact-offer .offer-card{padding:14px!important;background:#17343D!important;border:1px solid #36525B!important;border-radius:12px!important;margin:14px 0!important}
 html body dialog.compact-offer .offer-row{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:15px!important;color:#F4F7F8!important}
 html body dialog.compact-offer .offer-row strong{color:#E5C58A!important}
 html body dialog.compact-offer hr{border:0;border-top:1px solid #36525B;margin:12px 0}
 html body dialog.compact-offer .offer-primary,html body dialog.compact-offer .offer-secondary{display:block!important;width:100%!important;box-sizing:border-box!important;text-align:center!important;padding:12px!important;border-radius:10px!important;font:600 14px/1.4 system-ui!important;text-decoration:none!important;box-shadow:none!important}
 html body dialog.compact-offer .offer-primary{background:#E5C58A!important;color:#0D2027!important;-webkit-text-fill-color:#0D2027!important;border:0!important}
 html body dialog.compact-offer .offer-secondary{background:transparent!important;color:#B8CDD1!important;-webkit-text-fill-color:#B8CDD1!important;border:0!important;margin-top:5px!important}
 `;
 document.head.append(style);
 dialog.innerHTML='<div class="offer-top"><h2 id="compact-offer-title">✧ Unlock AI Mode</h2><form method="dialog"><button class="offer-close" aria-label="Close" type="submit">×</button></form></div><p>More possibilities with KenJi AI.</p><div class="offer-card"><div class="offer-row"><b>Free Mode</b><strong>$0</strong></div><p>12 free tools · Free account required</p><hr><div class="offer-row"><b>AI Mode</b><strong>✧</strong></div><p>Smart replies, translation and AI Credits.</p></div><a class="offer-primary" href="/workspace/billing.html">Explore AI Plans</a><form method="dialog"><button class="offer-secondary" type="submit">Continue with Free Mode</button></form>';
 document.body.append(dialog);
 trigger.addEventListener("click",event=>{if(typeof dialog.showModal==="function"){event.preventDefault();dialog.showModal();}});
 dialog.addEventListener("close",()=>trigger.focus());
}
mountMembershipOffer(document.querySelector("[data-membership-offer]"));
