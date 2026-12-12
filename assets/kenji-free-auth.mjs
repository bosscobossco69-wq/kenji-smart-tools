import "./tool-ui.mjs";
// Embedded workspace displays only the selected tool; standalone pages retain their layout.
if(window.parent!==window){
 document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a||a.hasAttribute("download")||a.target==="_blank")return;const u=new URL(a.href,location.href);if(!["http:","https:"].includes(u.protocol))return;if(u.origin!==location.origin||u.pathname!==location.pathname)a.target="_top";});
 const style=document.createElement("style");
 style.textContent="html body>header,html body>footer,html body>.mobile-dock,html body .seo-guide,html body .section-head,html body .tool-top,html body main>h1,html body main>.sub,html body .tool-card>h3,html body .tool-card>p,html body main>details{display:none!important}html body{margin:0!important;padding:0!important;background:#07182c!important}html body main:not([hidden]){width:100%!important;max-width:none!important;margin:0!important;padding:8px!important}html body .tools-grid{display:block!important}html body .tool-card[hidden]{display:none!important}html body .section.shell{width:100%!important;margin:0!important;padding:0!important}";
 style.textContent += "html body main .card,html body main .tool-card{background:#102846!important;color:#F4F7F8!important;border:1px solid #345d84!important;box-shadow:none!important;border-radius:14px!important;padding:16px!important}html body main label,html body main .card h2,html body main .card h3{color:#F4F7F8!important}html body main input:not([type=checkbox]):not([type=radio]),html body main textarea,html body main select{background:#07182c!important;color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important;border-color:#476f98!important;color-scheme:dark}html body main input::placeholder,html body main textarea::placeholder{color:#B8CDD1!important;-webkit-text-fill-color:#B8CDD1!important;opacity:1}html body main .result{background:#203247!important;color:#F4F7F8!important;border-color:#345d84!important}html body main .result b{color:#E5C58A!important}html body main input[type=checkbox]{accent-color:#75DDB5}";
 // Keep iOS from zooming to small controls while the keyboard opens.
 style.textContent += "@media(max-width:760px){html body main :is(textarea,input:not([type=checkbox]):not([type=radio]),select){font-size:16px!important}}";
 style.textContent += "html body main :is(button,.file-button){background:#C6FF00!important;color:#07182C!important;-webkit-text-fill-color:#07182C!important;border:1px solid #C6FF00!important;border-radius:9px!important;min-height:44px;box-shadow:none!important}html body main :is(button.alt,button.secondary){background:#102846!important;color:#E5C58A!important;-webkit-text-fill-color:#E5C58A!important;border-color:#E5C58A!important}html body main .result{background:#07182C!important;border-color:#34516D!important}html body main .result:empty,html body main #qrcode:empty{display:none!important}html body main input[type=checkbox]{accent-color:#C6FF00}html body main :focus-visible{outline:2px solid #C6FF00!important;outline-offset:3px}";
 document.head.append(style);

 const cards=[...document.querySelectorAll(".tools-grid > .tool-card")];
 if(cards.length){const select=()=>{const id=location.hash.slice(1);const selected=cards.find(c=>c.id===id)||cards[0];for(const card of cards){card.hidden=card!==selected;card.inert=card!==selected;}};select();window.addEventListener("hashchange",select);}
}

// Forward only successful operations after real user interaction, never initial defaults.
if(window.parent!==window&&new URLSearchParams(location.search).get("workspace")==="1"){
 const map={word:"word-counter",password:"password-generator",case:"case-converter",json:"json-formatter",percentage:"percentage-calculator",tip:"tip-calculator",age:"age-calculator",unit:"unit-converter",qr:"qr",whatsapp:"whatsapp",invoice:"invoice",image:"image"};
 let interacted=false;
 for(const type of ["click","input","change","keydown"])document.addEventListener(type,e=>{if(e.isTrusted)interacted=true;},true);
 window.addEventListener("kenji:feedback-success",e=>{const tool=map[e.detail?.feature];if(!interacted||!tool)return;window.parent.postMessage({type:"kenji-tool-completed",tool},location.origin);});
}

// Standalone tool offer: update the existing control, including late-rendered navigation.
if(window.parent===window&&document.body.classList.contains("smart-tool-unified")){
 const updateOffers=()=>{for(const a of document.querySelectorAll("a[href]")){
 const label=a.textContent.replace(/\s+/g," ").trim();
 if(!/^(?:[✧✦◇]\s*)?AI\s*\|?\s*(?:OFFERS|40% OFF)$/i.test(label))continue;
 if(a.dataset.kenjiOfferUpdated==="1")continue;
 a.dataset.kenjiOfferUpdated="1";a.textContent="AI | 40% OFF";a.href="/workspace/membership-intro.html";a.setAttribute("aria-label","View AI membership offer, subject to eligibility");
 for(const [key,value] of Object.entries({background:"#C6FF00",color:"#07182C","-webkit-text-fill-color":"#07182C","border-color":"#C6FF00","box-shadow":"none","font-weight":"700"}))a.style.setProperty(key,value,"important");
 }};updateOffers();new MutationObserver(updateOffers).observe(document.body,{childList:true,subtree:true});
}

// Standalone free tools share the workspace dock; embedded tools never add a second dock.
if(window.parent===window){
 const {getLocale}=await import("./kenji-locale.mjs");
 const lang=getLocale();
 const labels={en:["Home","Workspace","Membership","Account"],"zh-CN":["首页","工作台","会员","账户"],"zh-TW":["首頁","工作台","會員","帳戶"],es:["Inicio","Trabajo","Membresía","Cuenta"],th:["หน้าหลัก","พื้นที่ทำงาน","สมาชิก","บัญชี"],ms:["Utama","Ruang kerja","Keahlian","Akaun"]};
 const dock=document.createElement("nav");dock.className="kenji-unified-dock";dock.id="kenji-free-dock";dock.setAttribute("aria-label",(labels[lang]||labels.en)[1]);
 ["/","/workspace/","/workspace/billing.html","/workspace/account.html"].forEach((href,i)=>{const a=document.createElement("a");a.href=href;a.textContent=(labels[lang]||labels.en)[i];if(i===1)a.setAttribute("aria-current","page");dock.append(a);});
 const css=document.createElement("style");css.textContent=`
 @media screen and (max-width:760px){
 html body #kenji-free-dock{display:grid!important;position:fixed!important;inset:auto 0 0!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px))!important;z-index:1000!important;gap:4px!important}
 html body.smart-tool-unified main{padding-inline:16px!important;box-sizing:border-box!important}
 html body.smart-tool-unified{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}
 html body #kenji-free-dock a[aria-current=page]{background:#102846!important;color:#e5c58a!important;-webkit-text-fill-color:#e5c58a!important;outline:1px solid #00DFFF!important;outline-offset:-1px;box-shadow:0 0 8px #00DFFF40!important}
 }
 @media screen and (min-width:761px),print{#kenji-free-dock{display:none!important}}
 html body :is(.mobile-dock,.kenji-unified-dock):not(#kenji-free-dock){display:none!important}
 `;document.head.append(css);document.body.append(dock);
 await import("./kenji-nav-icons.mjs");
}
