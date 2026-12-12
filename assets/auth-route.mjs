import {getLocale,setLocale,languages} from './kenji-locale.mjs';
const page=location.pathname.match(/\/(login|signup|forgot-password)(?:\.(zh-CN|zh-TW|es|th|ms))?\.html$/);
if(page){
 const url=new URL(location.href);
 const selected=page[2]||getLocale();
 if(page[1]==='forgot-password' && !page[2] && selected!=='en'){
  url.pathname='/workspace/forgot-password.'+selected+'.html';
  location.replace(url.href);
 }else{
  setLocale(selected);
  for(const a of document.querySelectorAll('a[hreflang]')){
   if(!Object.hasOwn(languages,a.hreflang))continue;
   const dest=new URL(a.href);
   dest.searchParams.set('lang',a.hreflang);
   a.href=dest.href;
  }
 }
}
