import {loadLikes,hasLiked,likeTool} from "./kenji-tool-likes.mjs";
import {toolIcons,iconDefs,iconCss} from "./kenji-tool-icons.mjs";
import {mountDemo} from "./kenji-tool-demo.mjs";
const showDemo=mountDemo(document.querySelector("#tool-demo"));
import {toolGuides} from "./kenji-tool-guides.mjs";
import {freeTools,findFreeTool} from "./kenji-free-tools.mjs";
const panel=document.querySelector("#free-mode .free-panel");
const select=document.querySelector("#tool-select"), list=document.querySelector("#tool-list"), frame=document.querySelector("#tool-frame"), title=document.querySelector("#tool-title"), standalone=document.querySelector("#standalone");
if(!document.getElementById("k3-defs")){document.body.insertAdjacentHTML("afterbegin",iconDefs);const style=document.createElement("style");style.textContent=iconCss;document.head.append(style);}
for(const tool of freeTools){const option=document.createElement("option");option.value=tool.id;option.textContent=tool.title;select.append(option);const button=document.createElement("button");button.type="button";const icons={qr:"▦",whatsapp:"◉",invoice:"▤",image:"▧","age-calculator":"◷","case-converter":"Aa","json-formatter":"{ }","password-generator":"⚿","percentage-calculator":"%","tip-calculator":"＋","unit-converter":"↔","word-counter":"≡"};const icon=document.createElement("span");icon.className="tool-icon";icon.setAttribute("aria-hidden","true");if(toolIcons[tool.id])icon.innerHTML=toolIcons[tool.id];else icon.textContent=icons[tool.id]||"◇";const label=document.createElement("span");label.textContent=({qr:"QR Code",whatsapp:"WhatsApp",invoice:"Invoice",image:"Resize Image","age-calculator":"Age","case-converter":"Text Case","json-formatter":"JSON","password-generator":"Password","percentage-calculator":"Percentage","tip-calculator":"Tip","unit-converter":"Units","word-counter":"Word Count"})[tool.id]||tool.title;button.setAttribute("aria-label",tool.title);const neon={qr:"#00E5FF",whatsapp:"#39FF14",invoice:"#FFE600",image:"#D946FF","word-counter":"#00FFD5","case-converter":"#FF7900","json-formatter":"#627BFF","password-generator":"#B026FF","percentage-calculator":"#C6FF00","tip-calculator":"#FFB800","age-calculator":"#FF36AB","unit-converter":"#00A8FF"}[tool.id];icon.style.color=neon;icon.style.filter=`drop-shadow(0 0 5px ${neon}) drop-shadow(0 0 2px ${neon})`;label.style.color=neon;const likes=document.createElement("span");likes.dataset.likes=tool.id;likes.style.cssText="font-size:12px;color:#aebed0";likes.textContent="👍 —";button.append(icon,label);button.dataset.tool=tool.id;button.addEventListener("click",()=>openTool(tool.id));const card=document.createElement("div");card.dataset.tool=tool.id;card.style.cssText="display:flex;flex-direction:column;align-items:stretch;min-width:0";const vote=document.createElement("button");vote.type="button";vote.style.cssText="min-height:32px;padding:4px;border:0;background:transparent";vote.setAttribute("aria-label","Like "+tool.title);vote.setAttribute("aria-pressed",String(hasLiked(tool.id)));vote.append(likes);vote.disabled=hasLiked(tool.id);vote.addEventListener("click",async()=>{vote.disabled=true;const ok=await likeTool(tool.id);vote.setAttribute("aria-pressed",String(ok));if(ok){likes.textContent="👍 ✓";await refreshLikes();}else{likes.textContent="Retry 👍";vote.disabled=false;}});card.append(button,vote);list.append(card);}
let renderedTool = "";
function show(id, updateHash = true) {
  const tool = findFreeTool(id);
  if (updateHash) history.replaceState(history.state, "", "#" + tool.id);
  if (renderedTool === tool.id) return;
  renderedTool = tool.id;

  showDemo(tool.id);
  const guide = document.querySelector("#guide-steps");
  if (guide) {
    guide.replaceChildren(...(toolGuides[tool.id] || []).map(step => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }));
  }
  select.value = tool.id;
  if (panel) panel.dataset.tool = tool.id;
  title.textContent = tool.title;
  frame.title = tool.title;
  standalone.href = tool.href;
  const url = new URL(tool.href, location.origin);
  url.searchParams.set("workspace", "1");
  const src = url.pathname + url.search + url.hash;
  if (frame.getAttribute("src") !== src) frame.src = src;
  for (const button of list.children) {
    button.setAttribute("aria-current", String(button.dataset.tool === tool.id));
  }
}
function openTool(id){const url=new URL("/workspace/free-tool.html",location.origin);url.searchParams.set("tool",id);if(document.documentElement.lang.toLowerCase().startsWith("zh"))url.searchParams.set("lang","zh-CN");location.assign(url.pathname+url.search);}
select.addEventListener("change",()=>openTool(select.value));
const legacy=freeTools.find(t=>t.id===location.hash.slice(1));
if(legacy){openTool(legacy.id);}
if(panel){panel.hidden=true;panel.style.display="none";}
list.style.display="flex";list.style.overflowX="auto";list.style.scrollSnapType="x proximity";list.style.touchAction="pan-x pan-y";
for(const button of list.children){button.style.flex="0 0 100px";button.style.scrollSnapAlign="start";}


 // Keep the original accessible cards; rotate only while idle and visible.
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
let last=0,carry=0,pausedUntil=0,held=false,hovered=false,focused=false;
const pause=()=>{pausedUntil=performance.now()+2500;carry=0;};
list.addEventListener("pointerdown",()=>{held=true;pause();});
window.addEventListener("pointerup",()=>{held=false;pause();});
window.addEventListener("pointercancel",()=>{held=false;pause();});
list.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hovered=true;});
list.addEventListener("pointerleave",()=>{hovered=false;pause();});
list.addEventListener("focusin",()=>{focused=true;});
list.addEventListener("focusout",e=>{focused=list.contains(e.relatedTarget);pause();});
list.addEventListener("wheel",pause,{passive:true});
list.style.scrollSnapType="none";
function rotate(now){
 const elapsed=Math.min(50,now-last);last=now;
 if(!reducedMotion.matches&&!document.hidden&&!held&&!hovered&&!focused&&now>pausedUntil&&list.clientWidth>0&&list.scrollWidth>list.clientWidth){
  carry+=elapsed*0.025;
  const pixels=Math.floor(carry);carry-=pixels;
  if(pixels){const first=list.firstElementChild;const next=first?.nextElementSibling;const width=next?next.offsetLeft-first.offsetLeft:0;
   if(width>0&&list.scrollLeft>=width){const old=list.scrollLeft;list.append(first);list.scrollLeft=Math.max(0,old-width);}
   list.scrollLeft+=pixels;
  }
 }
 requestAnimationFrame(rotate);
}
requestAnimationFrame(rotate);

function refreshLikes(){return loadLikes().then(counts=>{for(const el of list.querySelectorAll("[data-likes]")){const n=counts?.[el.dataset.likes];if(Number.isSafeInteger(n)&&n>=0)el.textContent=(hasLiked(el.dataset.likes)?"👍 ✓ ":"👍 ")+n.toLocaleString();}}).catch(()=>{});}
refreshLikes();
