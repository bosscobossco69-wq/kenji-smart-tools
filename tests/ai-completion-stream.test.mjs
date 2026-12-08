import test from "node:test";
import assert from "node:assert/strict";
import {readCompletionStream} from "../lib/ai-completion-stream.mjs";
const encoder = new TextEncoder();
const event = content => "data: "+JSON.stringify({choices:[{delta:{content}}]})+"\r\n\r\n";
function stream(text) {
  const bytes = encoder.encode(text);
  return new ReadableStream({start(c){for(const byte of bytes)c.enqueue(Uint8Array.of(byte));c.close();}});
}
test("fragmented UTF-8 and SSE events", async()=>{
  const deltas=[];
  assert.equal(await readCompletionStream(stream(event("你好")+event(" สวัสดี")+"data: [DONE]\n\n"),d=>deltas.push(d)),"你好 สวัสดี");
  assert.deepEqual(deltas,["你好"," สวัสดี"]);
});
test("reject truncated stream",async()=>{await assert.rejects(readCompletionStream(stream(event("partial"))),/Incomplete/);});
test("reject provider error",async()=>{await assert.rejects(readCompletionStream(stream('data: {"error":{}}\n\n')), /Provider stream error/);});
test("reject empty completion",async()=>{await assert.rejects(readCompletionStream(stream("data: [DONE]\n\n")),/Incomplete/);});
test("ignore reasoning",async()=>{assert.equal(await readCompletionStream(stream('data: {"choices":[{"delta":{"reasoning":"private"}}]}\n\n'+event("answer")+"data: [DONE]\n\n")),"answer");});
