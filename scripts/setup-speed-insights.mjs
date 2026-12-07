// Static HTML deployment: no framework, npm dependency or external build download.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const pdfAssets = "assets/pdfjs";
mkdirSync(pdfAssets, { recursive: true });
for (const file of ["pdf.min.mjs", "pdf.worker.min.mjs"]) {
  cpSync("node_modules/pdfjs-dist/build/" + file, pdfAssets + "/" + file);
}
cpSync("node_modules/pdfjs-dist/cmaps", pdfAssets + "/cmaps", { recursive: true });
cpSync("node_modules/pdfjs-dist/LICENSE", pdfAssets + "/LICENSE");
const pages=["index.html","age-calculator.html","tip-calculator.html","percentage-calculator.html","word-counter.html","json-formatter.html","password-generator.html","unit-converter.html","case-converter.html","website-services.html","pricing.html","privacy.html","terms.html"];
let config={};
try { config=JSON.parse(process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG||"{}").speedInsights||{}; } catch {}
// Vercel supports its original route as well as a per-deployment v2 route.
// Only use a relative, same-origin JS path, never serialize the full environment.
const candidate=typeof config.scriptSrc==="string"?config.scriptSrc:"";
const safe=/^\/[A-Za-z0-9_/-]+\/script\.js$/.test(candidate)&&!candidate.startsWith("//");
const src=safe?candidate:"/_vercel/speed-insights/script.js";
const marker="<!-- KENJI_SPEED_INSIGHTS -->";
const snippet=marker+"\n<script>\n(function(){\n  if(location.search||location.hash)return;\n  window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments);};\n  var s=document.createElement('script');s.defer=true;s.src="+JSON.stringify(src)+";document.head.appendChild(s);\n})();\n</script>\n";
for(const path of pages){
 let html=readFileSync(path,"utf8");
 if(html.includes(marker))continue;
 if(!/<\/head>/i.test(html))throw Error("Missing head in "+path);
 html=html.replace(/<\/head>/i,snippet+"</head>");
 writeFileSync(path,html,"utf8");
}
console.log("Speed Insights loader prepared for "+pages.length+" public pages; "+(safe?"deployment-provided route":"standard legacy route"));



// Optional GA4 on public, non-account pages. No Google Analytics network
// request or cookies until the visitor explicitly enables analytics.
const gaPages=[...pages,"browser-tools.html","ai-customer-reply.html"];
const gaMarker="<!-- KENJI_GA4_OPT_IN -->";
function kenjiAnalytics(){
  if(location.hostname!=="kenjismarttools.com"||location.search||location.hash)return;
  const id="G-G6Y9CTG64J",key="kenji-ga4-preference-v1",disable="ga-disable-"+id;
  const safeLocation=location.origin+location.pathname;
  let referrer="";
  try{const u=new URL(document.referrer);if(["http:","https:"].includes(u.protocol))referrer=u.origin+"/";}catch{}
  let preference=null,loaded=false;
  try{preference=localStorage.getItem(key);}catch{}
  window[disable]=preference!=="allow";
  function enable(){
    window[disable]=false;
    if(loaded)return;
    loaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("consent","update",{analytics_storage:"granted"});
    window.gtag("js",new Date());
    const page={page_location:safeLocation,page_referrer:referrer,page_title:document.title};
    window.gtag("config",id,{...page,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.gtag("event","page_view",{...page,send_to:id});
    const s=document.createElement("script");
    s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+id;
    document.head.appendChild(s);
  }
  if(preference==="allow")enable();
  function mount(){
    const panel=document.createElement("section");
    panel.setAttribute("aria-label","Optional website analytics");
    panel.style.cssText="position:fixed;bottom:12px;left:12px;z-index:9999;max-width:min(340px,calc(100vw - 24px));background:#142a32;color:#fff;border:1px solid #b69a61;border-radius:12px;padding:12px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 4px 20px #0005";
    const info=document.createElement("p");info.style.margin="0 0 10px";info.textContent="Allow optional Google Analytics to help us understand website visits? You can decline and use all tools.";
    const link=document.createElement("a");link.href="/privacy.html";link.textContent="Privacy policy";link.style.cssText="color:#e7ca87;text-decoration:underline;display:block;margin-bottom:10px";
    const controls=document.createElement("div");controls.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
    const makeButton=(label,handler)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="font:inherit;color:#fff;background:#24424a;border:1px solid #b69a61;border-radius:6px;padding:8px 12px;cursor:pointer";b.addEventListener("click",handler);return b;};
    const settings=makeButton("Analytics preferences",()=>{panel.hidden=false;});
    settings.style.cssText+=";display:block;margin:12px auto;background:#142a32";
    function choose(value){
      preference=value;
      try{localStorage.setItem(key,value);}catch{}
      if(value==="allow"){
        if(loaded){window[disable]=false;window.gtag("consent","update",{analytics_storage:"granted"});}
        else enable();
      }else{
        window[disable]=true;
        if(loaded)window.gtag("consent","update",{analytics_storage:"denied"});
        for(const item of document.cookie.split(";")){
          const name=item.split("=")[0].trim();
          if(/^_ga(?:_|$)/.test(name)){
            for(const domain of ["","; Domain="+location.hostname,"; Domain=."+location.hostname])
              document.cookie=name+"=; Max-Age=0; Path=/"+domain+"; SameSite=Lax; Secure";
          }
        }
      }
      panel.hidden=true;
    }
    controls.append(makeButton("Allow analytics",()=>choose("allow")),makeButton("Decline",()=>choose("deny")));
    panel.append(info,link,controls);
    panel.hidden=preference==="allow"||preference==="deny";
    document.body.append(panel,settings);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
}
const gaSnippet=gaMarker+"\n<script>("+kenjiAnalytics.toString()+")();</script>\n";
for(const path of gaPages){
  let html=readFileSync(path,"utf8");
  if(html.includes(gaMarker))continue;
  if(!/<\/head>/i.test(html))throw Error("Missing head in "+path);
  if(/googletagmanager\.com\/(?:gtag\/js|gtm\.js)/i.test(html))throw Error("Existing Google tag in "+path);
  writeFileSync(path,html.replace(/<\/head>/i,gaSnippet+"</head>"),"utf8");
}
console.log("GA4 opt-in loader prepared for "+gaPages.length+" public pages.");

// Shared free-tool membership entry; never alter tool inputs or require login.
const offerPages=["browser-tools.html","age-calculator.html","tip-calculator.html","percentage-calculator.html","word-counter.html","json-formatter.html","password-generator.html","unit-converter.html","case-converter.html"];
const offerMarker="<!-- KENJI_TOOL_MEMBERSHIP -->";
const previewOffer=process.env.VERCEL_ENV==="preview" && process.env.STRIPE_FIRST_PERIOD_COUPON==="kenji_first40_sandbox" && process.env.STRIPE_QUARTERLY_ENABLED==="true";
const offerHtml=offerMarker+`<style>html body #kenji-tool-offer{display:flex;justify-content:center;margin:8px auto 20px;padding:0;border:0;background:none}html body #kenji-tool-offer a{display:inline-flex!important;align-items:center;gap:6px;min-height:36px;padding:5px 10px!important;border:1px solid #e5c58a!important;border-radius:10px!important;background:#17343d!important;color:#e5c58a!important;-webkit-text-fill-color:#e5c58a!important;font:700 12px/1.2 system-ui!important;text-decoration:none!important;white-space:nowrap}html body #kenji-tool-offer strong{font-size:16px;color:#e5c58a!important;-webkit-text-fill-color:#e5c58a!important;border-right:1px solid #a48b5e;padding-right:6px}html body #kenji-tool-offer a:focus-visible{outline:2px solid #fff;outline-offset:3px}html body .related-tools{border:0!important;border-top:1px solid #36525b!important;padding-top:12px!important}</style><aside id="kenji-tool-offer" aria-label="Optional AI membership"><a data-membership-offer href="/workspace/billing.html?plan=pro" target="_top" aria-label="${previewOffer?'Preview 40% off first paid period':'Explore AI membership'}"><strong>✧ AI</strong>${previewOffer?'40% OFF':'OFFERS'}</a></aside><script type="module">import {mountMembershipOffer} from '/assets/kenji-membership-offer.mjs';</script>`;
for(const path of offerPages){let html=readFileSync(path,"utf8");if(html.includes(offerMarker))continue;if(!/<\/body>/i.test(html))throw Error("Missing body in "+path);writeFileSync(path,html.replace(/<\/body>/i,offerHtml+"</body>"),"utf8");}

/* Compact guides and responsive standalone tool surfaces. */
const quickSteps={
"age-calculator.html":["Enter your birth date.","Choose the reference date if needed.","Calculate your age."],
"tip-calculator.html":["Enter the bill amount.","Choose a tip percentage and party size.","Review the total and share per person."],
"percentage-calculator.html":["Choose a calculation.","Enter the numbers.","Review the result."],
"word-counter.html":["Paste or type your text.","Review the live statistics.","Copy statistics if needed."],
"json-formatter.html":["Paste your JSON.","Choose a formatting action.","Review and copy the output."],
"password-generator.html":["Choose length and character options.","Generate a password.","Copy it securely."],
"unit-converter.html":["Choose the units.","Enter a value.","Read the converted result."],
"case-converter.html":["Paste your text.","Choose a letter case.","Copy the converted text."]};
const compactMarker="<!-- KENJI_COMPACT_TOOL -->";
const compactCss=`<style>
html body.kenji-compact-tool:has(main>.seo-guide) main>.card{background:#17343d!important;background-image:none!important;border:1px solid #36525b!important;box-shadow:none!important;color:#f4f7f8!important}
html body.kenji-compact-tool:has(main>.seo-guide) main>.card :is(h1,h2,h3,label,p,span,small,strong,b,.hint,output,.value){color:#f4f7f8!important;-webkit-text-fill-color:#f4f7f8!important}
html body.kenji-compact-tool:has(main>.seo-guide) main>.card :is(input:not([type=checkbox]):not([type=radio]),select,textarea){background:#0d2027!important;color:#f4f7f8!important;-webkit-text-fill-color:#f4f7f8!important;border-color:#59747b!important;color-scheme:dark}
html body.kenji-compact-tool:has(main>.seo-guide) main>.card :is(input,textarea)::placeholder{color:#b8cdd1!important}
html body.kenji-compact-tool:has(main>.seo-guide) main>.card .result{background:#102a32!important;color:#f4f7f8!important;border-color:#36525b!important}
html body.kenji-compact-tool:has(main>.seo-guide) main>.card .result :is(b,strong,output,.value){color:#e5c58a!important;-webkit-text-fill-color:#e5c58a!important}
html body.kenji-compact-tool .seo-guide{padding:16px!important;margin:16px 0!important}
html body.kenji-compact-tool .seo-guide summary{cursor:pointer;color:#e5c58a!important;padding:12px 0;font-weight:700}
html body.kenji-compact-tool .seo-guide details{border-top:1px solid #36525b}
html body.kenji-compact-tool .seo-guide h2{font-size:18px!important}
html body.kenji-compact-tool .seo-guide li{line-height:1.5}
#kenji-standalone-dock{display:none}
@media(max-width:760px){html body.kenji-compact-tool{width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}html body.kenji-compact-tool main{width:calc(100% - 24px)!important;max-width:none!important;min-width:0!important;margin:16px auto!important;padding:0!important;box-sizing:border-box!important}html body.kenji-compact-tool main>.card{padding:16px!important}#kenji-standalone-dock{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));position:fixed;bottom:0;left:0;right:0;z-index:30;background:#102a32;border-top:1px solid #36525b;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px))}#kenji-standalone-dock a{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:48px;color:#b8cdd1!important;font-size:12px;text-decoration:none}#kenji-standalone-dock a[aria-current]{color:#e5c58a!important;background:#25434a;border-radius:8px}}
</style>`;
for(const path of offerPages){
 let html=readFileSync(path,"utf8");if(html.includes(compactMarker))continue;
 html=html.replace(/<body([^>]*)>/i,(_,attrs)=>'<body'+(/class="/.test(attrs)?attrs.replace(/class="/,'class="kenji-compact-tool '):attrs+' class="kenji-compact-tool"')+'>');
 const steps=quickSteps[path];
 if(steps)html=html.replace(/(<section class="seo-guide"[^>]*>)([\s\S]*?)(<\/section>)/,(_,open,body,close)=>{
 const related=body.match(/<p class="related-tools"[\s\S]*?<\/p>/);
 const content=related?body.replace(related[0],""):body;
 const faqIndex=content.search(/<h2[^>]*>Frequently asked questions<\/h2>/i);
 const guide=faqIndex<0?content:content.slice(0,faqIndex);
 const faq=faqIndex<0?"":content.slice(faqIndex);
 return open+'<h2>How to use</h2><ol>'+steps.map(s=>'<li>'+s+'</li>').join("")+'</ol><details><summary>Detailed guide</summary>'+guide+'</details>'+(faq?'<details><summary>FAQ</summary>'+faq+'</details>':'')+(related?related[0]:'')+close;
 });
 const dock='<nav id="kenji-standalone-dock" aria-label="Workspace navigation"><a href="/" target="_top">⌂<span>Home</span></a><a href="/free-workspace.html" target="_top" aria-current="page">▦<span>Tools</span></a><a href="/workspace/" target="_top">✧<span>AI Mode</span></a><a href="/workspace/account.html" target="_top">◎<span>Account</span></a></nav><script>if(window.self!==window.top){document.getElementById("kenji-standalone-dock").remove();document.body.style.setProperty("padding-bottom","0","important");}</script>';
 html=html.replace(/<\/head>/i,compactMarker+compactCss+"</head>").replace(/<\/body>/i,dock+"</body>");
 writeFileSync(path,html,"utf8");
}
