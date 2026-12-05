// Informational plan chooser; no checkout or unverified promotional claims.
export function mountMembershipOffer(trigger){
 if(!trigger)return;
 const dialog=document.createElement("dialog");
 dialog.className="kenji-offer";
 dialog.innerHTML='<form method="dialog"><button class="offer-close" aria-label="Close">×</button></form><h2>Work smarter with AI</h2><p>Keep using our free tools, or explore AI membership for more capabilities.</p><div class="offer-options"><section><h3>Free tools</h3><strong>$0</strong><p>No account required.</p></section><section><h3>AI membership</h3><p>For users who regularly draft customer replies and want AI-assisted workflows.</p><a class="cta" href="/workspace/billing.html">Compare AI plans &amp; Credits</a><p><a href="/pricing.html">View public pricing</a></p></section></div><p>Choose a plan based on your usage. Available billing periods, eligible offers and final renewal prices are shown at checkout.</p>';
 document.body.append(dialog);
 trigger.addEventListener("click",event=>{if(typeof dialog.showModal==="function"){event.preventDefault();dialog.showModal();}});
 dialog.addEventListener("close",()=>trigger.focus());
}
mountMembershipOffer(document.querySelector("[data-membership-offer]"));
