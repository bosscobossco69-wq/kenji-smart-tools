import test from "node:test";
import assert from "node:assert/strict";
let n=0;
async function route(entries){const map=new Map(Object.entries(entries));globalThis.sessionStorage={getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k)};const {freeReturn}=await import("../assets/kenji-auth-return.mjs?case="+(++n));return {target:freeReturn(),again:freeReturn(),map};}
test("authentication return routing retains allowed destinations and rejects external redirects",async()=>{for(const [entries,expected] of [
[{"kenji-return-to-tool":"/workspace/?mode=ai","kenji-free-return":"/workspace/?mode=free#qr"},"/workspace/?mode=ai"],
[{"kenji-free-return":"/workspace/?mode=free#word-counter"},"/workspace/?mode=free#word-counter"],
[{"kenji-free-return":"/browser-tools.html#qr"},"/browser-tools.html#qr"],
[{"kenji-free-return":"/age-calculator.html"},"/age-calculator.html"],
[{"kenji-free-return":"https://example.com"},"/workspace/account.html"],
[{"kenji-free-return":"//example.com"},"/workspace/account.html"],
[{"kenji-free-return":"/workspace/?mode=free&next=https://example.com"},"/workspace/account.html"],
[{},"/workspace/account.html"]]){const r=await route(entries);assert.equal(r.target,expected);assert.equal(r.again,expected);assert.equal(r.map.has("kenji-free-return"),false);}delete globalThis.sessionStorage;});
