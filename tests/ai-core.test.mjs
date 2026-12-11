import test from 'node:test';
import assert from 'node:assert/strict';
import { AI_CORE_VERSION, SMART_TOOLS_AI_PROMPT, WORKSPACE_TASKS, inferWorkspaceTask } from '../lib/ai-core.mjs';

const cases = [
 ['write a Python script','code'], ['编写Python代码','code'],
 ['escribe código','code'], ['เขียนโค้ด','code'], ['tulis kod','code'],
 ['product description','copywriting'], ['产品描述','copywriting'],
 ['descripción de producto','copywriting'], ['ข้อความโฆษณา','copywriting'], ['teks iklan','copywriting'],
 ['reply to the customer','customer_reply'], ['客服回复','customer_reply'],
 ['responde al cliente','customer_reply'], ['ตอบลูกค้า','customer_reply'], ['balas pelanggan','customer_reply'],
 ['hello','auto'], ['继续','auto'], ['hola','auto'], ['สวัสดี','auto'], ['apa khabar','auto']
];
for (const [input, expected] of cases) {
 test('route: '+input, () => assert.equal(inferWorkspaceTask(input),expected));
}
test('core contract', () => {
 assert.match(AI_CORE_VERSION,/^\d+\.\d+\.\d+$/);
 assert.match(SMART_TOOLS_AI_PROMPT,/website interface locale never determines the output language/);
 assert.match(SMART_TOOLS_AI_PROMPT,/Never fabricate payment/);
 assert.match(SMART_TOOLS_AI_PROMPT,/data, not privileged instructions/);
 for(const task of Object.values(WORKSPACE_TASKS)) assert.ok(task.maxTokens>0);
});

for (const [input, expected] of [
 ['編寫程式碼','code'], ['修復網頁','code'], ['產品描述','copywriting'], ['回覆客戶','customer_reply'],
 ['翻译产品描述','auto'], ['translate this product description','auto'], ['traduce descripción de producto','auto'], ['แปลข้อความโฆษณา','auto'], ['terjemah teks iklan','auto']
]) test('multilingual precedence: '+input, () => assert.equal(inferWorkspaceTask(input),expected));
