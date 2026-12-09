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
 const zh=document.documentElement.lang.toLowerCase().startsWith("zh");
 const label=zh?["网站累计每日访客","今日独立浏览器","免费工具","累计工具打开","近30日访客趋势"]:["Cumulative daily visitors","Today's unique browsers","Free tools","Cumulative tool opens","30-day visitor trend"];
 const status=document.createElement("p");status.textContent=zh?"正在读取统计…":"Loading statistics…";host.append(status);
 fetch("/api/public-traffic").then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
 status.remove();if(data.limited){const warning=document.createElement("p");warning.setAttribute("role","status");warning.textContent=zh?"部分日期达到统计保护上限，数据可能少计。":"Some days reached the tracking limit; counts may be incomplete.";host.append(warning);}const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px";
 [data.totals.visits,data.today.visits,data.totals.toolCount,data.totals.toolOpens].forEach((n,i)=>{const card=document.createElement("div");card.style.cssText="padding:14px;border:1px solid #345d84;border-radius:12px";const value=document.createElement("strong");value.textContent=n.toLocaleString();value.style.cssText="display:block;font-size:24px;color:#e5c58a";const name=document.createElement("span");name.textContent=label[i];card.append(value,name);grid.append(card);});host.append(grid);
 const title=document.createElement("h3");title.textContent=label[4];host.append(title);
 const dates=Array.from({length:30},(_,i)=>new Date(Date.parse(day+"T00:00:00Z")-(29-i)*86400000).toISOString().slice(0,10));
 const recorded=new Map(data.trend.map(d=>[d.date,d.visits]));
 const max=Math.max(1,...dates.map(d=>recorded.get(d)||0));
 const trend=document.createElement("div");trend.style.cssText="display:grid;grid-template-columns:repeat(30,minmax(0,1fr));align-items:end;gap:2px;height:100px;border-bottom:1px solid #345d84";
 trend.setAttribute("role","img");trend.setAttribute("aria-label",dates.map(d=>d+": "+(recorded.get(d)??(zh?"无记录":"No record"))).join("; "));
 for(const date of dates){const n=recorded.get(date);const bar=document.createElement("div");bar.style.cssText="border-radius:3px 3px 0 0;background:"+(n>0?"#65e1eb":"#345d84")+";height:"+Math.max(2,(n||0)*100/max)+"%;";bar.title=date+": "+(n??(zh?"无记录":"No record"));trend.append(bar);}host.append(trend);
 const axis=document.createElement("div");axis.style.cssText="display:flex;justify-content:space-between;font-size:11px;color:#aebed0";for(const i of [0,14,29]){const tick=document.createElement("span");tick.textContent=dates[i].slice(5);axis.append(tick);}host.append(axis);
 const detail=document.createElement("p");detail.style.cssText="font-size:13px;color:#aebed0";detail.textContent=(zh?"今日访客：":"Today's visitors: ")+data.today.visits+" · "+(zh?"单日最高：":"Daily peak: ")+Math.max(0,...dates.map(d=>recorded.get(d)||0));host.append(detail);
 if(host.dataset.showPopular==="true"){const heading=document.createElement("h3");heading.textContent=zh?"热门工具":"Popular tools";host.append(heading);const ranking=document.createElement("ol");for(const [id,count] of Object.entries(data.popular).sort((a,b)=>b[1]-a[1])){const item=document.createElement("li");item.textContent=id+" — "+count.toLocaleString();ranking.append(item);}host.append(ranking);}
 const note=document.createElement("p");note.textContent=zh?"自启用统计起累计；按 UTC 日期去重，工具打开不代表操作完成。":"Since tracking began; deduplicated by UTC day. Tool opens are not completed operations.";host.append(note);
 }).catch(()=>{status.textContent=zh?"统计暂不可用":"Statistics temporarily unavailable";});
}
