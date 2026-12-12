import {getLocale,languages,setLocale} from './kenji-locale.mjs';
import {terms,privacy} from './legal-copy.mjs';
const lang=getLocale();
const policy=location.pathname.includes('privacy');
const main=document.querySelector('main');
// Legal pages use the same solid brand canvas, including mobile overscroll.
document.documentElement.classList.add('kenji-legal-page');
const legalStyle=document.createElement('style');
legalStyle.textContent='html.kenji-legal-page,html.kenji-legal-page body,html.kenji-legal-page body main{background:#07182c!important;background-image:none!important}html.kenji-legal-page body{min-height:100vh}html.kenji-legal-page body main{box-shadow:none!important}';
document.head.append(legalStyle);
const menu=document.createElement('select');
menu.setAttribute('aria-label',languages[lang]);
for(const [key,name] of Object.entries(languages))menu.add(new Option(name,key,false,key===lang));
menu.onchange=()=>{setLocale(menu.value);location.reload()};
function text(tag,value){
 const el=document.createElement(tag);
 el.textContent=value;
 return el;
}
function link(url,label){
 const a=text('a',label);
 a.href=url;
 return a;
}
if(lang!=='en'){
 document.documentElement.lang=lang;
 const [head,...sections]=terms[lang].split('\n');
 const [termsTitle,updated,back,source,policyTitle]=head.split('|');
 const [date,...topics]=privacy[lang].split('\n');
 const original=document.createElement('details');
 original.append(text('summary',source));
 const english=document.createElement('div');
 english.lang='en';
 english.append(...main.childNodes);
 original.append(english);
 const title=policy?policyTitle:termsTitle;
 document.title=title+' | KENJI Smart Tools';
 main.append(text('h1',title),text('p',policy?date:updated));
 const rows=policy?topics:sections;
 rows.forEach((row,i)=>{
  const [name,body]=row.split('|');
  const target=policy?document.createElement('details'):main;
  const p=text('p',body);
  target.append(text(policy?'summary':'h2',policy?name:(i+1)+'. '+name),p);
  if(i===rows.length-1)p.append(' ',link('mailto:support@kenjismarttools.com','support@kenjismarttools.com'));
  if(policy){
   if(i===0)p.append(' ',link('https://www.cloudflare.com/privacypolicy/','Cloudflare'));
   if(i===0||i===13)p.append(' ',link('https://policies.google.com/privacy','Google'));
   main.append(target);
  }
 });
 main.append(original);
 const foot=text('p','');
 foot.append(link('/?lang='+lang,back),' · ',link((policy?'/terms.html':'/privacy.html')+'?lang='+lang,policy?termsTitle:policyTitle));
 main.append(foot);
}
main.prepend(menu);
