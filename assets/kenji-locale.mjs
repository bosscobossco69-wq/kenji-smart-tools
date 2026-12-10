/* Shared locale preference. No authentication or customer data is stored here. */
export const languages = Object.freeze({"en":"English","zh-CN":"简体中文","zh-TW":"繁體中文","es":"Español","th":"ไทย","ms":"Bahasa Melayu"});
const key="kenji.locale";
export function normalizeLocale(value){return Object.hasOwn(languages,value)?value:"en";}
export function getLocale(){const query=new URLSearchParams(location.search).get("lang");if(Object.hasOwn(languages,query))return query;try{return normalizeLocale(localStorage.getItem(key));}catch{return "en";}}
export function setLocale(value){const lang=normalizeLocale(value);try{localStorage.setItem(key,lang);}catch{}const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(history.state,"",url);document.documentElement.lang=lang;return lang;}
