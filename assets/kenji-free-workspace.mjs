import {getLocale} from "./kenji-locale.mjs";
import {loadLikes,hasLiked,likeTool} from "./kenji-tool-likes.mjs";
import {toolIcons,iconDefs,iconCss} from "./kenji-tool-icons.mjs";
import {mountDemo} from "./kenji-tool-demo.mjs";
const showDemo=mountDemo(document.querySelector("#tool-demo"));
import {toolName} from "./tool-names.mjs";
import {getToolGuide} from "./kenji-tool-guides.mjs";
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

  const lang=getLocale();
  showDemo(tool.id);
  const guide = document.querySelector("#guide-steps");
  if (guide) {
    guide.replaceChildren(...getToolGuide(tool.id,({"zh-CN":"zh-Hans","zh-TW":"zh-Hant"})[lang]||lang).map(step => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }));
  }
  select.value = tool.id;
  if (panel) panel.dataset.tool = tool.id;
  title.textContent = toolName(tool,lang);
  frame.title = title.textContent;

  const url = new URL(tool.href, location.origin);
  url.searchParams.set("lang",lang);
  standalone.href=url.href;
  url.searchParams.set("workspace", "1");
  const src = url.pathname + url.search + url.hash;
  if (frame.getAttribute("src") !== src) frame.src = src;
  for (const button of list.children) {
    button.setAttribute("aria-current", String(button.dataset.tool === tool.id));
  }
}
function openTool(id){const url=new URL("/workspace/free-tool.html",location.origin);url.searchParams.set("tool",id);url.searchParams.set("lang",getLocale());location.assign(url.pathname+url.search);}
select.addEventListener("change",()=>openTool(select.value));
const legacy=freeTools.find(t=>t.id===location.hash.slice(1));
if(legacy){openTool(legacy.id);}
if(panel){panel.hidden=true;panel.style.display="none";}


function refreshLikes(){return loadLikes().then(counts=>{for(const el of list.querySelectorAll("[data-likes]")){const n=counts?.[el.dataset.likes];if(Number.isSafeInteger(n)&&n>=0)el.textContent=(hasLiked(el.dataset.likes)?"👍 ✓ ":"👍 ")+n.toLocaleString();}}).catch(()=>{});}
refreshLikes();

 // Keep the two-row layout; pause automatic movement for user interaction.
let resumeAt=0,last=0,position=0,direction=1;
const pause=()=>{resumeAt=performance.now()+3000;position=list.scrollLeft;};
for(const event of ["pointerdown","pointerup","touchstart","touchend","wheel","focusin","focusout"])list.addEventListener(event,pause,{passive:true});
let touching=false;list.addEventListener("pointerdown",()=>touching=true);window.addEventListener("pointerup",()=>{if(touching){touching=false;pause();}});window.addEventListener("pointercancel",()=>{if(touching){touching=false;pause();}});
function animate(now){const dt=Math.min(now-last,50);last=now;const max=list.scrollWidth-list.clientWidth;if(max>1&&!touching&&now>resumeAt&&!document.hidden&&!list.querySelector(":focus-visible")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){position=Math.max(0,Math.min(max,position+direction*dt*.025));list.scrollLeft=position;if(position>=max||position<=0)direction*=-1;}else position=list.scrollLeft;requestAnimationFrame(animate);}
requestAnimationFrame(animate);
const names={"zh-CN":["二维码","WhatsApp","发票","图片调整","年龄","大小写","JSON","密码","百分比","小费","单位转换","字数统计"],"zh-TW":["二維碼","WhatsApp","發票","圖片調整","年齡","大小寫","JSON","密碼","百分比","小費","單位換算","字數統計"],th:["คิวอาร์โค้ด","WhatsApp","ใบแจ้งหนี้","ปรับขนาดภาพ","อายุ","ตัวพิมพ์","JSON","รหัสผ่าน","เปอร์เซ็นต์","ทิป","แปลงหน่วย","นับคำ"],es:["Código QR","WhatsApp","Factura","Redimensionar","Edad","Mayúsculas","JSON","Contraseña","Porcentaje","Propina","Unidades","Contar palabras"],ms:["Kod QR","WhatsApp","Invois","Saiz imej","Umur","Huruf","JSON","Kata laluan","Peratus","Tip","Unit","Kiraan kata"]};
const ids=["qr","whatsapp","invoice","image","age-calculator","case-converter","json-formatter","password-generator","percentage-calculator","tip-calculator","unit-converter","word-counter"];
const labels=[...list.querySelectorAll("button[data-tool]")].map(b=>({b,node:b.lastElementChild,original:b.lastElementChild.textContent}));
function localizeTools(){const lang=getLocale();document.documentElement.lang=({"zh-CN":"zh-Hans","zh-TW":"zh-Hant"})[lang]||lang;for(const {b,node,original} of labels){const label=names[lang]?.[ids.indexOf(b.dataset.tool)]||original;node.textContent=label;b.setAttribute("aria-label",label);}}
document.addEventListener("kenji:display-locale",localizeTools);localizeTools();
