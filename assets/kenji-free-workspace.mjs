import {toolIcons,iconDefs,iconCss} from "./kenji-tool-icons.mjs";
import {mountDemo} from "./kenji-tool-demo.mjs";
const showDemo=mountDemo(document.querySelector("#tool-demo"));
import {toolGuides} from "./kenji-tool-guides.mjs";
import {freeTools,findFreeTool} from "./kenji-free-tools.mjs";
const panel=document.querySelector("#free-mode .free-panel");
const select=document.querySelector("#tool-select"), list=document.querySelector("#tool-list"), frame=document.querySelector("#tool-frame"), title=document.querySelector("#tool-title"), standalone=document.querySelector("#standalone");
if(!document.getElementById("k3-defs")){document.body.insertAdjacentHTML("afterbegin",iconDefs);const style=document.createElement("style");style.textContent=iconCss;document.head.append(style);}
for(const tool of freeTools){const option=document.createElement("option");option.value=tool.id;option.textContent=tool.title;select.append(option);const button=document.createElement("button");button.type="button";const icons={qr:"▦",whatsapp:"◉",invoice:"▤",image:"▧","age-calculator":"◷","case-converter":"Aa","json-formatter":"{ }","password-generator":"⚿","percentage-calculator":"%","tip-calculator":"＋","unit-converter":"↔","word-counter":"≡"};const icon=document.createElement("span");icon.className="tool-icon";icon.setAttribute("aria-hidden","true");if(toolIcons[tool.id])icon.innerHTML=toolIcons[tool.id];else icon.textContent=icons[tool.id]||"◇";const label=document.createElement("span");label.textContent=({qr:"QR Code",whatsapp:"WhatsApp",invoice:"Invoice",image:"Resize Image","age-calculator":"Age","case-converter":"Text Case","json-formatter":"JSON","password-generator":"Password","percentage-calculator":"Percentage","tip-calculator":"Tip","unit-converter":"Units","word-counter":"Word Count"})[tool.id]||tool.title;button.setAttribute("aria-label",tool.title);button.append(icon,label);button.dataset.tool=tool.id;button.addEventListener("click",()=>openTool(tool.id));list.append(button);}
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

