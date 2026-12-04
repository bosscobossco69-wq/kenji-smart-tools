// Informational plan chooser; no checkout or unverified promotional claims.
export function mountMembershipOffer(trigger){
 if(!trigger)return;
 const dialog=document.createElement("dialog");
 dialog.className="kenji-offer";
 dialog.innerHTML='<form method="dialog"><button class="offer-close" aria-label="Close">×</button></form><h2>Work smarter with AI</h2><p>Keep using our free tools, or explore AI membership for more capabilities.</p><div class="offer-options"><section><h3>Free tools</h3><strong>$0</strong><p>No account required.</p></section><section><h3>AI membership</h3><p>Compare available plans, credits and billing terms on our pricing page.</p><a class="cta" href="/pricing.html">Compare AI plans</a></section></div><p>Review the final price and renewal terms before subscribing.</p>';
 document.body.append(dialog);
 trigger.addEventListener("click",event=>{if(typeof dialog.showModal==="function"){event.preventDefault();dialog.showModal();}});
 dialog.addEventListener("close",()=>trigger.focus());
}
mountMembershipOffer(document.querySelector("[data-membership-offer]"));
