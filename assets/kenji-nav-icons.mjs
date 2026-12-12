import {iconDefs,iconCss,toolIcons} from "./kenji-tool-icons.mjs";
const glyphs={"/":'<path d="M11 23L24 12l13 11M15 21v15h18V21M21 36V26h6v10"/>',"/workspace/":'<rect x="13" y="13" width="9" height="9" rx="2"/><rect x="26" y="13" width="9" height="9" rx="2"/><rect x="13" y="26" width="9" height="9" rx="2"/><rect x="26" y="26" width="9" height="9" rx="2"/>',"/workspace/billing.html":'<path d="M12 17l7 6 5-11 5 11 7-6-3 16H15zM16 37h16"/>',"/workspace/account.html":'<circle cx="24" cy="18" r="6"/><path d="M13 36v-3a11 11 0 0 1 22 0v3z"/>'};
if(!document.getElementById("k3-defs"))document.body.insertAdjacentHTML("afterbegin",iconDefs);
const style=document.createElement("style");style.textContent=iconCss.replaceAll("#tool-list button[aria-current=true]","[aria-current=page]")+".kenji-nav-icon{display:inline-flex;flex:none;vertical-align:middle}.kenji-nav-icon svg{width:28px;height:28px;display:block;filter:drop-shadow(0 2px 2px #0008)}.kenji-unified-dock a,.mobile-dock a{gap:3px}";document.head.append(style);
for(const a of document.querySelectorAll(".kenji-unified-dock a,.mobile-dock a")){const p=glyphs[a.getAttribute("href")];if(!p||a.querySelector(".kenji-nav-icon"))continue;const old=a.querySelector("span");if(old)old.remove();else if(a.firstChild?.nodeType===3)a.firstChild.textContent=a.firstChild.textContent.replace(/^[⌂▦♔◎]\s*/,"");const icon=document.createElement("span");icon.className="kenji-nav-icon";icon.setAttribute("aria-hidden","true");icon.innerHTML=toolIcons.qr.replace(/<g class="k3-sh"[^>]*>[\s\S]*?<\/g>/,'<g class="k3-sh" transform="translate(0 1.6)">'+p+'</g>').replace(/<g class="k3-g">[\s\S]*?<\/g>/,'<g class="k3-g">'+p+'</g>');a.prepend(icon);}

const sidebarGlyphs={"side-new-chat":'<path d="M12 13h24v18H23l-8 6v-6h-3zM24 17v10M19 22h10"/>',"project-new":'<path d="M11 17h11l4 4h11v15H11zM24 24v9M19.5 28.5h9"/>',"project-general":'<path d="M12 13h24v18H23l-8 6v-6h-3zM18 20h12M18 25h8"/>',"memory-open":'<rect x="15" y="15" width="18" height="18" rx="4"/><path d="M20 11v4M28 11v4M20 33v4M28 33v4M11 20h4M11 28h4M33 20h4M33 28h4"/><rect x="21" y="21" width="6" height="6" rx="1"/>',"settings-open":'<path d="M21 11h6l1 5 4 2 5-1 3 5-4 3v4l3 3-3 5-5-2-4 2-1 4h-6l-1-5-4-2-5 1-3-5 4-3v-4l-3-3 3-5 5 2 4-2z" transform="translate(3 1) scale(.88)"/><circle cx="24" cy="24" r="5"/>',"plugins-open":'<path d="M19 12v9M29 12v9M15 21h18v5a9 9 0 0 1-18 0zM24 35v4"/>'};
function addGlassIcon(el,svg){if(!el||el.querySelector(".kenji-nav-icon"))return;const icon=document.createElement("span");icon.className="kenji-nav-icon";icon.setAttribute("aria-hidden","true");icon.innerHTML=svg;el.prepend(icon);}
for(const [id,p] of Object.entries(sidebarGlyphs)){const el=document.getElementById(id);if(!el)continue;if(el.firstChild?.nodeType===3)el.firstChild.textContent=el.firstChild.textContent.replace(/^＋\s*/,"");addGlassIcon(el,toolIcons.qr.replace(/<g class="k3-sh"[^>]*>[\s\S]*?<\/g>/,'<g class="k3-sh" transform="translate(0 1.6)">'+p+'</g>').replace(/<g class="k3-g">[\s\S]*?<\/g>/,'<g class="k3-g">'+p+'</g>'));}
for(const a of document.querySelectorAll(".tool-directory .tool-launch")){const id=a.getAttribute("href")?.split("#")[1];if(!toolIcons[id])continue;const order=a.querySelector(".tool-order");if(order){order.textContent="";addGlassIcon(order,toolIcons[id]);}}
style.textContent+=".tool-order .kenji-nav-icon svg{width:40px;height:40px}.tool-order:has(.kenji-nav-icon){background:none;border:0}#side-new-chat .kenji-nav-icon,#project-new .kenji-nav-icon,#project-general .kenji-nav-icon,#memory-open .kenji-nav-icon,#settings-open .kenji-nav-icon,#plugins-open .kenji-nav-icon{margin-inline-end:8px}";

const internalGlyphs={
"#mode-free":glyphs["/workspace/"],
"#mode-ai":'<path d="M24 10l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM35 10v8M31 14h8"/>',
'[data-setting="personalization"]':'<path d="M13 17h22M13 24h22M13 31h22"/><circle cx="20" cy="17" r="3"/><circle cx="29" cy="24" r="3"/><circle cx="19" cy="31" r="3"/>',
'[data-setting="memory"]':sidebarGlyphs["memory-open"],
'[data-setting="language"]':'<circle cx="24" cy="24" r="13"/><ellipse cx="24" cy="24" rx="6" ry="13"/><path d="M11 24h26M14 17h20M14 31h20"/>'
};
for(const [selector,p] of Object.entries(internalGlyphs)){for(const el of document.querySelectorAll(selector)){if(el.firstChild?.nodeType===3)el.firstChild.textContent=el.firstChild.textContent.replace(/^[▦✧]\s*/,"");addGlassIcon(el,toolIcons.qr.replace(/<g class="k3-sh"[^>]*>[\s\S]*?<\/g>/,'<g class="k3-sh" transform="translate(0 1.6)">'+p+'</g>').replace(/<g class="k3-g">[\s\S]*?<\/g>/,'<g class="k3-g">'+p+'</g>'));}}
style.textContent+=' .mode-switch .kenji-nav-icon,[data-setting] .kenji-nav-icon{margin-inline-end:6px}.mode-switch [aria-pressed=true] .k3-tile{fill:url(#k3-goldtile)}.mode-switch [aria-pressed=true] .k3-edge{stroke:#fff2d1}.mode-switch [aria-pressed=true] .k3-g{stroke:#0b203b}';

const accountGlyphs={
"Buy Credits":'<rect x="12" y="16" width="24" height="19" rx="4"/><path d="M12 19l19-7v4M27 24h9v7h-9z"/>',
"Workspace plans · Subscribe":glyphs["/workspace/billing.html"],
"Billing support":'<path d="M13 25v-3a11 11 0 0 1 22 0v3M13 23h5v9h-5zM30 23h5v9h-5zM35 32c0 4-4 5-10 5"/>',
"Payment methods":'<rect x="11" y="15" width="26" height="19" rx="4"/><path d="M11 22h26M16 29h7"/>',
"Account email":'<rect x="11" y="15" width="26" height="19" rx="3"/><path d="M12 17l12 10 12-10"/>',
"Email verification":'<path d="M24 11l12 5v9c0 7-7 11-12 14-5-3-12-7-12-14v-9zM18 24l4 4 8-9"/>',
"Workspace plan":glyphs["/workspace/billing.html"],
"AI Credits":'<circle cx="24" cy="24" r="13"/><path d="M26 14l-9 12h7l-2 8 9-12h-7z"/>',
"Profile":glyphs["/workspace/account.html"],
"Email preferences":internalGlyphs['[data-setting="personalization"]'],
"Security":'<rect x="14" y="22" width="20" height="15" rx="3"/><path d="M18 22v-5a6 6 0 0 1 12 0v5M24 28v4"/>'
};
if(["/workspace/billing.html","/workspace/account.html"].includes(location.pathname)){for(const el of document.querySelectorAll("h2")){const p=accountGlyphs[el.textContent.trim()];if(!p)continue;addGlassIcon(el,toolIcons.qr.replace(/<g class="k3-sh"[^>]*>[\s\S]*?<\/g>/,'<g class="k3-sh" transform="translate(0 1.6)">'+p+'</g>').replace(/<g class="k3-g">[\s\S]*?<\/g>/,'<g class="k3-g">'+p+'</g>'));}style.textContent+="h2>.kenji-nav-icon{margin-inline-end:8px}h2>.kenji-nav-icon svg{width:32px;height:32px}";}

// Shared dock palette overrides legacy page-specific icon styles.
style.textContent+=`@media(max-width:760px){html body :is(.kenji-unified-dock,.mobile-dock){background:#07182c!important;border-top:1px solid #345d84!important;grid-template-columns:repeat(4,minmax(0,1fr))!important}html body :is(.kenji-unified-dock,.mobile-dock) a{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;min-height:48px!important;font:500 11px/1.3 system-ui!important;white-space:nowrap!important;background:transparent!important;color:#f4f7f8!important;-webkit-text-fill-color:#f4f7f8!important;border-radius:8px!important}html body :is(.kenji-unified-dock,.mobile-dock) a[aria-current=page]{background:#102846!important;color:#e5c58a!important;-webkit-text-fill-color:#e5c58a!important;outline:1px solid #00DFFF!important;outline-offset:-1px;box-shadow:0 0 8px #00DFFF40!important}html body :is(.kenji-unified-dock,.mobile-dock) .kenji-nav-icon svg{width:28px!important;height:28px!important}html body :is(.kenji-unified-dock,.mobile-dock) .k3-tile{fill:url(#k3-teal)!important}html body :is(.kenji-unified-dock,.mobile-dock) .k3-edge{stroke:url(#k3-edge)!important}html body :is(.kenji-unified-dock,.mobile-dock) .k3-g{stroke:url(#k3-gold)!important}html body :is(.kenji-unified-dock,.mobile-dock) a[aria-current=page] .k3-tile{fill:url(#k3-goldtile)!important}html body :is(.kenji-unified-dock,.mobile-dock) a[aria-current=page] .k3-edge{stroke:#fff2d1!important}html body :is(.kenji-unified-dock,.mobile-dock) a[aria-current=page] .k3-g{stroke:#07182c!important}}`;
for(const dock of document.querySelectorAll(".kenji-unified-dock,.mobile-dock"))dock.dataset.iconsReady="true";

// Billing dock labels use the shared display locale; preserve icons and hrefs.
if(document.querySelector(".kenji-unified-dock,.mobile-dock")){
 const {getLocale}=await import("./kenji-locale.mjs");
 const labels={en:["Home","Workspace","Membership","Account"],"zh-CN":["首页","工作台","会员","账户"],"zh-TW":["首頁","工作台","會員","帳戶"],es:["Inicio","Trabajo","Membresía","Cuenta"],th:["หน้าหลัก","พื้นที่ทำงาน","สมาชิก","บัญชี"],ms:["Utama","Ruang kerja","Keahlian","Akaun"]};
 const render=lang=>{for(const a of document.querySelectorAll(".kenji-unified-dock a,.mobile-dock a")){const i=Object.keys(glyphs).indexOf(a.getAttribute("href"));if(i<0)continue;const node=[...a.childNodes].find(n=>n.nodeType===3);if(node)node.textContent=(labels[lang]||labels.en)[i];}};
 render(getLocale());document.addEventListener("kenji:display-locale",e=>render(e.detail));
}
