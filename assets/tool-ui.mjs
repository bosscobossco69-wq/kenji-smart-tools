import {localizeGuide} from "./tool-faq.mjs";
import {getLocale,languages,setLocale} from './kenji-locale.mjs';
import {getToolGuide} from './kenji-tool-guides.mjs';
import {freeTools} from './kenji-free-tools.mjs';
import {toolName} from './tool-names.mjs';
import {translator} from './tool-labels.mjs';

const lang=getLocale();
document.documentElement.lang=lang;
const t=translator(lang);
const slug=location.pathname.split('/').pop().replace(/\.html$/,'');
const id=({'qr-code-generator':'qr','whatsapp-link-generator':'whatsapp','invoice-generator':'invoice','image-resizer':'image'})[slug]||slug;
const guideLang=({'zh-CN':'zh-Hans','zh-TW':'zh-Hant'})[lang]||lang;
const main=document.querySelector('main');
const tool=freeTools.find(item=>item.id===id);
const footer=document.querySelector('body>footer');
if(window===window.top && footer){
 const select=document.createElement('select');
 for(const [value,label] of Object.entries(languages))select.add(new Option(label,value,false,value===lang));
 select.setAttribute('aria-label',languages[lang]);
 select.className='tool-language';
 select.onchange=()=>{setLocale(select.value);location.reload()};
 (document.querySelector('body>header')||main).append(select);
}
if(footer){
 const nav=document.createElement('nav');
 for(const [href,label] of [['/#all-tools','All tools'],['/privacy.html','Privacy'],['/terms.html','Terms']]){
  const link=document.createElement('a');
  link.href=href;
  link.textContent=t(label);
  nav.append(link);
 }
 footer.replaceChildren('© 2026 KENJI Smart Tools',nav,...footer.querySelectorAll('.kf-links'));
}
for(const a of document.querySelectorAll('a[href^="/"]')){
 const url=new URL(a.href);
 if(url.origin!==location.origin)continue;
 url.searchParams.set('lang',lang);
 a.href=url.href;
}
if(lang!=='en' && main){
 const title=tool?toolName(tool,lang):t('Free browser tools');
 document.title=title+' | KENJI Smart Tools';
 const heading=main.querySelector('h1');
 if(heading)heading.textContent=title;
 const intro=main.querySelector('.sub,.section-head p');
 if(intro)intro.textContent=tool?getToolGuide(id,guideLang).join(' '):'';
 for(const card of main.querySelectorAll('.tool-card')){
  const item=freeTools.find(x=>x.id===card.id);
  if(!item)continue;
  const name=card.querySelector('h3');
  if(name)name.textContent=toolName(item,lang);
  const summary=card.querySelector(':scope>p');
  if(summary)summary.textContent=getToolGuide(item.id,guideLang).join(' ');
  card.querySelector('.badge')?.remove();
 }
 for(const el of document.querySelectorAll('[placeholder],[aria-label]')){
  for(const attr of ['placeholder','aria-label'])if(el.hasAttribute(attr))el.setAttribute(attr,t(el.getAttribute(attr)));
 }
 if(id==='unit-converter')for(const option of main.querySelectorAll('option'))option.textContent=option.value;
 for(const guide of main.querySelectorAll('.seo-guide')){
  const links=[...guide.querySelectorAll('a[href]')].flatMap(a=>{
   const url=new URL(a.href);
   const other=freeTools.find(x=>x.href===url.pathname || url.pathname.startsWith('/'+x.id+'-'));
   return other?[[url.href,toolName(other,lang)]]:[];
  });
  localizeGuide(guide,lang,id,getToolGuide(id,guideLang),links);
 }
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 for(let node;node=walker.nextNode();){
  if(node.parentElement.closest('script,style,textarea,pre,code,dialog,.seo-guide,#out,#invoice-preview strong'))continue;
  const key=node.data.trim();
  if(key && t(key)!==key)node.data=node.data.replace(key,t(key));
 }
 // Only observe application-owned status fields. Never rewrite generated passwords, JSON or user input.
 const status=new MutationObserver(records=>{
  for(const {target} of records){
   if(target.id==='invoice-preview' && target.children.length)continue;
   for(const node of target.childNodes){
    if(node.nodeType!==Node.TEXT_NODE)continue;
    const key=node.data.trim();
    let value=t(key);
    if(key.startsWith('Invalid JSON:'))value=t('Invalid JSON')+(key.match(/position (\d+)/)?.[1] ? ' (#'+key.match(/position (\d+)/)[1]+')' : '');
    if(key.startsWith('QR library'))value=t('QR unavailable');
    if(key.startsWith('This image could not'))value=t('Please choose a valid image file.');
    if(key.startsWith('Copy is unavailable')||key.startsWith('Clipboard access'))value=t('Unable to copy. Please select the output manually.');
    for(const prefix of ['Image ready:','Resized image ready:','Link copied:','Copy was blocked by the browser. Select and copy this link:']){
     if(key.startsWith(prefix))value=(prefix.startsWith('Link')?t('Copied successfully!'):prefix.startsWith('Copy')?t('Unable to copy. Please select the output manually.'):t(prefix))+key.slice(prefix.length);
    }
    if(value!==key)node.data=node.data.replace(key,value);
   }
  }
 });
 for(const el of main.querySelectorAll('#msg,#copy-status,#qr-result,#wa-result,#image-result,#invoice-preview,#r1,#r2,#r3,#r,#next'))status.observe(el,{childList:true});
}
window.kenjiToolText=t;

if(id==='word-counter')window.count();
