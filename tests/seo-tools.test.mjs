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

test("shared palettes are attached to free tools and primary site pages",()=>{
 for(const slug of [...tools,"browser-tools"])assert.match(read(slug+".html"),/href="\/assets\/smart-tool-unified\.css"/);
 for(const page of ["index.html","workspace/index.html","workspace/billing.html","workspace/account.html","workspace/login.html","workspace/signup.html","workspace/login.zh-CN.html","workspace/signup.zh-CN.html","ai-customer-reply.html"])assert.match(read(page),/href="\/assets\/smart-site-palette\.css"/);
 for(const path of ["assets/smart-site-palette.css","assets/smart-tool-unified.css"])for(const color of ["#07182c","#102846","#c6ff00","#e5c58a"])assert.ok(read(path).toLowerCase().includes(color));
});

test("tutorial replaces duplicate links and retains all twelve direct tool cards",()=>{const home=read("index.html");assert.doesNotMatch(home,/Free tool guides and standalone calculators/);assert.equal((home.match(/class="tool-launch" data-tool=/g)||[]).length,12);assert.match(home,/id="tutorial-tv"/);assert.match(home,/src="\/assets\/smart-tutorial-player.mjs"/);const player=read("assets/smart-tutorial-player.mjs");assert.match(player,/i===17\?45000:i<12\?12000:15000/);assert.doesNotMatch(player,/\bfetch\s*\(/);assert.match(player,/Preview only/);});

test("terms retains exactly one privacy link and remains indexable",()=>{
 const page=read("terms.html");
 assert.equal([...page.matchAll(/<a\b[^>]*href=["'](?:https:\/\/kenjismarttools\.com)?\/privacy\.html["']/gi)].length,1);
 assert.match(page,/<h2>8\. Privacy<\/h2>\s*<p>[^<]*<a href="\/privacy\.html">Privacy Policy<\/a>/);
 assert.match(page,/<a href="\/">Back to KENJI Smart Tools<\/a>/);
 assert.match(page,/<meta name="robots" content="index,follow">/);
 assert.match(page,/<link rel="canonical" href="https:\/\/kenjismarttools\.com\/terms\.html">/);
 assert.ok(read("sitemap.xml").includes("<loc>https://kenjismarttools.com/terms.html</loc>"));
});

test("all standalone tools have one compact back header and no repeated All tools link",()=>{
 for(const slug of tools){
 const page=read(slug+".html");
 const headers=[...page.matchAll(/<header\b[^>]*>[\s\S]*?<\/header>/gi)];
 assert.equal(headers.length,1,slug);
 assert.match(headers[0][0],/class="tool-return-header"/);
 assert.match(headers[0][0],/href="\/#all-tools"/);
 assert.doesNotMatch(headers[0][0],/KENJI Smart Tools|AI Pricing|<nav\b/i);
 assert.equal((page.match(/>All tools</gi)||[]).length,1,slug);
 assert.equal((page.match(/<h1\b/gi)||[]).length,1,slug);
 }
 for(const slug of tools.slice(0,4))assert.doesNotMatch(read(slug+".html"),/<h3>/i);
});
