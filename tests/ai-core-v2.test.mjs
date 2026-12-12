import test from 'node:test';
import assert from 'node:assert/strict';
import {AI_CORE_VERSION, SMART_TOOLS_AI_PROMPT, inferWorkspaceTask, WORKSPACE_TASKS} from '../lib/ai-core.mjs';
const cases = [
 ['write a Python script','code'], ['编写代码','code'], ['escribe código','code'], ['เขียนโค้ด','code'], ['tulis kod','code'],
 ['商品描述','copywriting'], ['texto publicitario','copywriting'], ['ข้อความโฆษณา','copywriting'], ['teks iklan','copywriting'],
 ['回复客户','customer_reply'], ['responde al cliente','customer_reply'], ['ตอบลูกค้า','customer_reply'], ['balas pelanggan','customer_reply'],
 ['你好','auto'], ['สวัสดี','auto'], ['hola','auto'], ['terima kasih','auto']
];
for (const [input, expected] of cases) test(input,()=>assert.equal(inferWorkspaceTask(input),expected));
test('version and policy contract',()=>{
 assert.equal(AI_CORE_VERSION,'2.0.0');
 assert.match(SMART_TOOLS_AI_PROMPT,/Never fabricate payment/);
 assert.match(SMART_TOOLS_AI_PROMPT,/only authorized context/);
 assert.match(SMART_TOOLS_AI_PROMPT,/interface locale never determines/);
 assert.equal(WORKSPACE_TASKS.code.maxTokens,4096);
});
