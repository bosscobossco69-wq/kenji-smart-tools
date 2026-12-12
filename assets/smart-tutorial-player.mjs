import {getLocale} from './kenji-locale.mjs';
import {freeTools} from './kenji-free-tools.mjs';
import {toolName} from './tool-names.mjs';
import {tutorial} from './tutorial-locales.mjs';
const root=document.querySelector("#tutorial-tv");
if(root){
const sourceScenes=[
["QR Code Generator","https://example.com","Generate QR code","QR code ready — download PNG"],
["WhatsApp Link Generator","15551234567 · Hello","Create link","https://wa.me/15551234567?text=Hello"],
["Invoice Generator","2 × USD 50","Update invoice","Total: USD 100.00"],
["Image Resizer","1200 × 800 → 600 × 400","Resize image","600 × 400 pixels"],
["Word Counter","Smart tools save time.","Count words","4 words · 22 characters"],
["Case Converter","hello world","Uppercase","HELLO WORLD"],
["JSON Formatter",'{"name":"Smart Tools"}',"Format JSON",'{\n  "name": "Smart Tools"\n}'],
["Password Generator","Length: 16","Generate password","Example: R7!mQ2#vL9@kT4$x"],
["Percentage Calculator","15% of 200","Calculate","30"],
["Tip Calculator","USD 80 · 15%","Calculate tip","Tip: USD 12 · Total: USD 92"],
["Age Calculator","2000-01-01 to 2026-01-01","Calculate age","26 years"],
["Unit Converter","2 km → m","Convert","2,000 m"],
["AI Reply","Customer: When will my order arrive?","Generate reply","Thanks for reaching out! Please share your order number so we can check the delivery status."],
["AI Write","Write a short business introduction.","Generate copy","Save time with practical digital tools for your everyday business."],
["AI Code","Create a JavaScript function to add two numbers.","Generate code","const add = (a, b) => a + b;"],
["AI Translation","Translate Hello into Spanish.","Translate","Hola"],
["AI Analysis","Summarize: Sales rose from 100 to 120.","Analyze","Sales increased by 20%."],
["Membership preview","40% OFF · 300 AI Credits","Proposed $3 / 72-hour experience","Day 2: reminder email. Day 3: remaining first-period payment if not canceled. Renewal at regular price. Offer not yet available."]
];
let scenes=sourceScenes;
const $=s=>root.querySelector(s),duration=i=>i===17?45000:i<12?12000:15000,total=scenes.reduce((n,_,i)=>n+duration(i),0);
const offer=document.createElement("div");offer.className="tv-membership";offer.hidden=true;offer.innerHTML=`<strong class="tv-discount">40% OFF</strong><h3>300 AI Credits</h3><p>Proposed membership experience</p><ol><li><b>Today · $3</b><br>72-hour experience with 300 AI Credits.</li><li><b>Day 2</b><br>Reminder email before payment.</li><li><b>Day 3</b><br>Unless canceled, remaining discounted first-period payment; regular renewal thereafter.</li></ol><small>Preview only — offer not yet available.</small>`;root.querySelector(".tv-screen").append(offer);
const sourceLabels=["Website URL","Phone number and message","Invoice items","Image dimensions","Text to count","Text to convert","JSON source","Password length","Percentage and amount","Bill and tip rate","Birth date and reference date","Value and units","Customer message","Writing request","Coding request","Translation request","Data to analyze"];const label=document.createElement("small");label.style.color="#e5c58a";root.querySelector(".tv-input").before(label);const visual=document.createElement("div");visual.className="tv-visual";visual.hidden=true;root.querySelector(".tv-result").after(visual);
let labels=sourceLabels,visualScene=-1,lang=getLocale();
const originalOffer=offer.cloneNode(true);
function updateLocale(value){
 lang=value;
 const translated=tutorial[lang];
 scenes=sourceScenes;
 labels=sourceLabels;
 offer.replaceChildren(...originalOffer.cloneNode(true).childNodes);
 if(translated){
  const [captions,actions,results,ai,prompts,terms]=translated;
  labels=captions;
  scenes=sourceScenes.map(([title,input,action,result],i)=>{
   const sample=({7:'16',8:'15% × 200',10:'2000-01-01 → 2026-01-01'})[i]||input;
   return [i<12?toolName(freeTools[i],lang):ai[i-12],prompts[i-12]||sample,actions[i]||'',results[i]||result];
  });
  const nodes=document.createTreeWalker(offer,NodeFilter.SHOW_TEXT);
  let i=2;
  for(let node;node=nodes.nextNode();)if(node.data.trim())node.data=terms[i++];
 }
 root.querySelector('[data-offer] a').textContent=translated?.[3][5]||'Preview membership offer';
 previousFrame=visualScene=-1;
 pauseLabel();
 render();
}
function pauseLabel(){
 $('[data-pause]').textContent=tutorial[lang]?.[5][paused?1:0]||(paused?'Play':'Pause');
}
function showVisual(i,p){const show=p>.55&&i<17;visual.hidden=!show;if(!show){visualScene=-1;return;}if(visualScene===i)return;visualScene=i;visual.replaceChildren();const add=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;visual.append(e);return e;};if(tutorial[lang] && i!==0 && i!==3){add('small',scenes[i][3]);return;}if(i===0){if(typeof window.QRCode==="function"){const qr=document.createElement("div");visual.append(qr);new window.QRCode(qr,{text:scenes[0][1],width:112,height:112});add("small",scenes[0][3]);}else add("small",tutorial[lang]?scenes[0][0]:"QR preview unavailable");}else if(i===2){add("strong","INVOICE · DEMO");add("p","Service × 2     USD 100.00");add("strong","TOTAL USD 100.00");}else if(i===3){const canvas=document.createElement("canvas");canvas.width=150;canvas.height=100;const ctx=canvas.getContext("2d");if(ctx){ctx.fillStyle="#102846";ctx.fillRect(0,0,150,100);ctx.fillStyle="#e5c58a";ctx.fillRect(15,15,120,70);ctx.fillStyle="#07182c";ctx.font="14px sans-serif";ctx.fillText("600 × 400",38,55);}visual.append(canvas);}else if(i>=12){add("small","AI assistant · simulated response");}else{add("small",["","Link ready to copy","","","Word count complete","Converted text ready","Valid JSON","Example password only","Calculation complete","Tip and total calculated","Age calculated","Conversion complete"][i]||"Result ready");}}
let elapsed=0,last=performance.now(),visible=false,previousFrame=-1,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=performance.now()},{threshold:.2});observer.observe(root);}else visible=true;
function render(){const frame=Math.floor(elapsed/50);if(frame===previousFrame)return;previousFrame=frame;let t=elapsed%total,i=0;while(t>=duration(i)){t-=duration(i++);}const [name,input,action,result]=scenes[i],p=t/duration(i);root.dataset.phase=i<12?"free":i<17?"ai":"offer";offer.hidden=i!==17;label.hidden=i===17;label.textContent=labels[i]||"";for(const selector of ["[data-input]",".tv-action","[data-result]"])$(selector).hidden=i===17;$("[data-title]").textContent=name;$("[data-step]").textContent=(i+1)+" / "+scenes.length;$("[data-input]").textContent=input.slice(0,Math.floor(input.length*Math.min(1,p*4)));$("[data-action]").textContent=action;$("[data-result]").textContent=p>.45?result.slice(0,Math.ceil(result.length*Math.min(1,(p-.45)*4))):"";$("[data-progress]").value=elapsed%total;$("[data-progress]").max=total;$("[data-cursor]").style.transform=p<.3?"translate(10px,-45px)":"translate(0,0)";$("[data-offer]").hidden=i!==17;root.querySelector(".tv-action").dataset.clicked=String(p>=.38&&p<.45);showVisual(i,p);}
function tick(now){if(visible&&!paused&&!document.hidden)elapsed+=Math.min(now-last,100);last=now;if(visible&&!paused&&!document.hidden)render();requestAnimationFrame(tick);}
$("[data-pause]").addEventListener("click",()=>{paused=!paused;pauseLabel()});
document.addEventListener('kenji:display-locale',event=>updateLocale(event.detail));
updateLocale(lang);
requestAnimationFrame(tick);
}
