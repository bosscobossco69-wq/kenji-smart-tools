import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const tools=["qr-code-generator","whatsapp-link-generator","invoice-generator","image-resizer","word-counter","case-converter","json-formatter","password-generator","percentage-calculator","tip-calculator","age-calculator","unit-converter"];
test("all twelve tools have unique indexable metadata and homepage links",()=>{
 const home=read("index.html"), sitemap=read("sitemap.xml"), titles=new Set();
 for(const slug of tools){
  const page=read(slug+".html"), url="https://kenjismarttools.com/"+slug+".html";
  assert.ok(home.includes('href="/'+slug+'.html"'),slug);
  assert.ok(sitemap.includes("<loc>"+url+"</loc>"),slug);
  assert.ok(page.includes('rel="canonical" href="'+url+'"'),slug);
  assert.doesNotMatch(page,/<meta[^>]+content="noindex/i);
  assert.doesNotMatch(page,/free verified account required/i);
  const title=page.match(/<title>(.*?)<\/title>/s)?.[1];
  assert.ok(title&&!titles.has(title),slug);titles.add(title);
  assert.match(page,/<meta name="description" content="[^"]+"/);
 }
});
test("new standalone tools retain actual controls and shared implementation",()=>{
 for(const [slug,id,action] of [["qr-code-generator","qr-input","makeQr"],["whatsapp-link-generator","wa-phone","makeWa"],["invoice-generator","invoice-preview","updateInvoice"],["image-resizer","image-file","resizeImage"]]){
  const page=read(slug+".html");
  assert.ok(page.includes('id="'+id+'"'));
  assert.ok(page.includes('onclick="'+action+'()"'));
  assert.ok(page.includes('/assets/kenji-local-tools.js'));
  assert.equal((page.match(/<article class="tool-card"/g)||[]).length,1);
  assert.ok(read("assets/kenji-local-tools.js").includes("function "+action+"("));
 }
});
test("sitemap has no duplicate URLs and robots advertises it",()=>{
 const urls=[...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 assert.equal(new Set(urls).size,urls.length);
 assert.ok(read("robots.txt").includes("Sitemap: https://kenjismarttools.com/sitemap.xml"));
});

test("new tools redirect only the legacy production host",()=>{
 const config=JSON.parse(read("vercel.json"));
 for(const slug of tools.slice(0,4)){
 const source="/"+slug+".html";
 const rules=config.redirects.filter(r=>r.source===source);
 assert.equal(rules.length,1);
 assert.equal(rules[0].destination,"https://kenjismarttools.com"+source);
 assert.equal(rules[0].permanent,true);
 assert.deepEqual(rules[0].has,[{type:"host",value:"kenji-smart-tools.vercel.app"}]);
 }
});
