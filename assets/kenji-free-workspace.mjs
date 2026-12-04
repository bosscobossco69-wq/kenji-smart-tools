import {mountDemo} from "./kenji-tool-demo.mjs";
const showDemo=mountDemo(document.querySelector("#tool-demo"));
import {toolGuides} from "./kenji-tool-guides.mjs";
import {freeTools,findFreeTool} from "./kenji-free-tools.mjs";
const select=document.querySelector("#tool-select"), list=document.querySelector("#tool-list"), frame=document.querySelector("#tool-frame"), title=document.querySelector("#tool-title"), standalone=document.querySelector("#standalone");
for(const tool of freeTools){const option=document.createElement("option");option.value=tool.id;option.textContent=tool.title;select.append(option);const button=document.createElement("button");button.type="button";button.textContent=tool.title;button.dataset.tool=tool.id;button.addEventListener("click",()=>show(tool.id));list.append(button);}
function show(id,updateHash=true){const tool=findFreeTool(id);showDemo(tool.id);const guide=document.querySelector("#guide-steps");if(guide){guide.replaceChildren(...(toolGuides[tool.id]||[]).map(step=>{const li=document.createElement("li");li.textContent=step;return li;}));}select.value=tool.id;title.textContent=tool.title;frame.title=tool.title;standalone.href=tool.href;if(frame.getAttribute("src")!==tool.href)frame.src=tool.href;for(const button of list.children)button.setAttribute("aria-current",String(button.dataset.tool===tool.id));if(updateHash)history.replaceState(null,"","#"+tool.id);}
select.addEventListener("change",()=>show(select.value));window.addEventListener("hashchange",()=>show(location.hash.slice(1),false));show(location.hash.slice(1),false);
