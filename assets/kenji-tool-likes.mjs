import {freeTools} from "./kenji-free-tools.mjs";
const ids=new Set(freeTools.map(t=>t.id));
function identity(){try{let id=localStorage.getItem("kenji-like-browser");if(!/^[a-f0-9]{32}$/.test(id||"")){id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");localStorage.setItem("kenji-like-browser",id);}return id;}catch{return null;}}
export function hasLiked(tool){try{return localStorage.getItem("kenji-liked:"+tool)==="1";}catch{return false;}}
export async function likeTool(tool){if(!ids.has(tool))return false;if(hasLiked(tool))return true;const visitor=identity();if(!visitor)return false;try{const r=await fetch("/api/public-traffic",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tool_like",visitor,tool})});if(!r.ok)return false;localStorage.setItem("kenji-liked:"+tool,"1");return true;}catch{return false;}}
export async function loadLikes(){const r=await fetch("/api/public-traffic");if(!r.ok)throw Error("Likes unavailable");return (await r.json()).likes;}
