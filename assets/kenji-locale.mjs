/* Shared locale preference. No authentication or customer data is stored here. */
export const languages = Object.freeze({"en":"English","zh-CN":"简体中文","zh-TW":"繁體中文","es":"Español","th":"ไทย","ms":"Bahasa Melayu"});
const key="kenji.locale";
export function normalizeLocale(value){return Object.hasOwn(languages,value)?value:"en";}
export function getLocale(){const query=new URLSearchParams(location.search).get("lang");if(query!==null&&Object.hasOwn(languages,query))return query;try{return normalizeLocale(localStorage.getItem(key));}catch{return "en";}}
export function setLocale(value){const lang=normalizeLocale(value);try{localStorage.setItem(key,lang);}catch{}const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(history.state,"",url);document.documentElement.lang=lang;return lang;}

export function bindLocaleMenu(root,apply){
 if(!root)return;
 const links=[...root.querySelectorAll("a[hreflang]")];
 for(const a of links){const url=new URL(location.href);url.searchParams.set("lang",normalizeLocale(a.hreflang));a.href=url.href;}
 function render(value){const lang=setLocale(value);for(const a of links){if(a.hreflang===lang)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");}const summary=root.querySelector("summary");if(summary)summary.textContent=languages[lang];apply(lang);}
 for(const a of links){a.addEventListener("click",event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;event.preventDefault();render(a.hreflang);const details=root.querySelector("details");if(details)details.open=false;});}
 render(getLocale());
}
