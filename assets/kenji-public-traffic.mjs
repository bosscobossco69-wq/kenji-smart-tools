import {getLocale} from './kenji-locale.mjs';
import {freeTools} from './kenji-free-tools.mjs';
import {toolName} from './tool-names.mjs';
const day=new Date().toISOString().slice(0,10);
function visitor(){
 try{const key="kenji-traffic-day";let data=JSON.parse(localStorage.getItem(key)||"null");if(data?.day!==day||!/^[a-f0-9]{32}$/.test(data?.id||"")){data={day,id:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("")};localStorage.setItem(key,JSON.stringify(data));}return data.id;}catch{return null;}
}
export async function recordTraffic(kind,tool){
 const id=visitor();if(!id)return;
 const key="kenji-traffic-sent:"+day+":"+kind+":"+(tool||"");
 try{if(sessionStorage.getItem(key))return;}catch{}
 try{const response=await fetch("/api/public-traffic",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,visitor:id,...(tool?{tool}:{})}),keepalive:true});if(response.ok){try{sessionStorage.setItem(key,"1");}catch{}}}catch{}
}
if(window.top===window){recordTraffic("visit");const tool=new URLSearchParams(location.search).get("tool");if(location.pathname==="/workspace/free-tool.html"&&tool)recordTraffic("tool_open",tool);}
const host=document.querySelector("#public-traffic");
if(host){
 const rows=`en|Website statistics|Cumulative daily visitors|Today's unique browsers|Free tools|Cumulative tool opens|30-day visitor trend|Loading statistics…|Some days reached the tracking limit. Counts may be incomplete.|No record|Today's visitors|Daily peak|Popular tools|Since tracking began, deduplicated by UTC day. Tool opens are not completed operations.|Statistics temporarily unavailable|40% OFF for eligible first payments · View plans
zh-CN|网站统计|网站累计每日访客|今日独立浏览器|免费工具|累计工具打开|近 30 天访客趋势|正在读取统计…|部分日期达到统计上限，数据可能不完整。|无记录|今日访客|单日最高|热门工具|自启用统计起按 UTC 日期去重，工具打开不代表操作完成。|统计暂不可用|符合条件的首次付款优惠 40% · 查看套餐
zh-TW|網站統計|網站累計每日訪客|今日獨立瀏覽器|免費工具|累計工具開啟|近 30 天訪客趨勢|正在讀取統計…|部分日期達到統計上限，資料可能不完整。|無紀錄|今日訪客|單日最高|熱門工具|自啟用統計起按 UTC 日期去重，工具開啟不代表操作完成。|統計暫不可用|符合資格的首次付款優惠 40% · 查看方案
es|Estadísticas del sitio|Suma de visitantes diarios|Navegadores únicos hoy|Herramientas gratis|Aperturas acumuladas|Visitas en 30 días|Cargando estadísticas…|Se alcanzó el límite algunos días. Los datos pueden estar incompletos.|Sin registro|Visitantes de hoy|Máximo diario|Herramientas populares|Se eliminan duplicados por día UTC. Abrir una herramienta no equivale a completar la tarea.|Estadísticas no disponibles|40 % de descuento en primeros pagos elegibles · Ver planes
ms|Statistik laman|Jumlah pelawat harian|Pelayar unik hari ini|Alat percuma|Jumlah alat dibuka|Aliran pelawat 30 hari|Memuatkan statistik…|Had dicapai pada beberapa hari. Data mungkin tidak lengkap.|Tiada rekod|Pelawat hari ini|Puncak harian|Alat popular|Pendua dibuang mengikut hari UTC. Membuka alat tidak bermakna tugas selesai.|Statistik tidak tersedia|Diskaun 40% untuk bayaran pertama yang layak · Lihat pelan
th|สถิติเชิงเว็บไซต์|ยอดผู้เข้าชมรายวันสะสม|เบราว์เซอร์ไม่ซ้ำวันนี้|เครื่องมือฟรี|จำนวนเปิดเครื่องมือสะสม|แนวโน้มผู้เข้าชม 30 วัน|กำลังโหลดสถิติ…|บางวันถึงขีดจำกัด ข้อมูลอาจไม่ครบ|ไม่มีข้อมูล|ผู้เข้าชมวันนี้|สูงสุดต่อวัน|เครื่องมือยอดนิยม|ตัดรายการซ้ำตามวัน UTC การเปิดเครื่องมือไม่ได้หมายถึงทำงานสำเร็จ|สถิติไม่พร้อมใช้งาน|ลด 40% สำหรับการจ่ายครั้งแรกที่มีสิทธิ์ · ดูแผน`.split('\n').map(row=>row.split('|'));
 let lastData=null,failed=false;
 function draw(){
 const lang=getLocale();
 const t=rows.find(row=>row[0]===lang)||rows[0];
 const heading=document.createElement('h2');
 heading.textContent=t[1];
 host.replaceChildren(heading);
 const offer=document.querySelector('.workspace-offer');
 if(offer)offer.textContent='✧ AI | '+t[15];
 const label=t.slice(2,7);
 const status=document.createElement("p");status.textContent=failed?t[14]:t[7];host.append(status);
 if(!lastData)return;
 const data=lastData;
 status.remove();if(data.limited){const warning=document.createElement("p");warning.setAttribute("role","status");warning.textContent=t[8];host.append(warning);}const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px";
 [data.totals.visits,data.today.visits,data.totals.toolCount,data.totals.toolOpens].forEach((n,i)=>{const card=document.createElement("div");card.style.cssText="padding:14px;border:1px solid #345d84;border-radius:12px";const value=document.createElement("strong");value.textContent=n.toLocaleString();value.style.cssText="display:block;font-size:24px;color:#e5c58a";const name=document.createElement("span");name.textContent=label[i];card.append(value,name);grid.append(card);});host.append(grid);
 const title=document.createElement("h3");title.textContent=label[4];host.append(title);
 const dates=Array.from({length:30},(_,i)=>new Date(Date.parse(day+"T00:00:00Z")-(29-i)*86400000).toISOString().slice(0,10));
 const recorded=new Map(data.trend.map(d=>[d.date,d.visits]));
 const max=Math.max(1,...dates.map(d=>recorded.get(d)||0));
 const trend=document.createElement("div");trend.style.cssText="display:grid;grid-template-columns:repeat(30,minmax(0,1fr));align-items:end;gap:2px;height:100px;border-bottom:1px solid #345d84";
 trend.setAttribute("role","img");trend.setAttribute("aria-label",dates.map(d=>d+": "+(recorded.get(d)??(t[9]))).join("; "));
 for(const date of dates){const n=recorded.get(date);const bar=document.createElement("div");bar.style.cssText="border-radius:3px 3px 0 0;background:"+(n>0?"#65e1eb":"#345d84")+";height:"+Math.max(2,(n||0)*100/max)+"%;";bar.title=date+": "+(n??(t[9]));trend.append(bar);}host.append(trend);
 const axis=document.createElement("div");axis.style.cssText="display:flex;justify-content:space-between;font-size:11px;color:#aebed0";for(const i of [0,14,29]){const tick=document.createElement("span");tick.textContent=dates[i].slice(5);axis.append(tick);}host.append(axis);
 const detail=document.createElement("p");detail.style.cssText="font-size:13px;color:#aebed0";detail.textContent=(t[10]+" · ")+data.today.visits+" · "+(t[11]+" · ")+Math.max(0,...dates.map(d=>recorded.get(d)||0));host.append(detail);
 if(host.dataset.showPopular==="true"){const heading=document.createElement("h3");heading.textContent=t[12];host.append(heading);const ranking=document.createElement("ol");for(const [id,count] of Object.entries(data.popular).sort((a,b)=>b[1]-a[1])){const item=document.createElement("li");const tool=freeTools.find(tool=>tool.id===id);item.textContent=(tool?toolName(tool,lang):id)+" — "+count.toLocaleString();ranking.append(item);}host.append(ranking);}
 const note=document.createElement("p");note.textContent=t[13];host.append(note);
 }
 document.addEventListener('kenji:display-locale',draw);
 draw();
 fetch('/api/public-traffic').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{lastData=data;draw()}).catch(()=>{failed=true;lastData=null;draw()});
}
