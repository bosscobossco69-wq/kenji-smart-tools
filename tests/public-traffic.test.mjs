import test from "node:test";
import assert from "node:assert/strict";
import {validateTrafficEvent,summarizeTraffic} from "../lib/public-traffic.mjs";
const visitor="a".repeat(32);
test("accept anonymous visits and known tools only",()=>{
 assert.deepEqual(validateTrafficEvent({kind:"visit",visitor}),{kind:"visit",visitor});
 assert.ok(validateTrafficEvent({kind:"tool_open",visitor,tool:"qr"}));
 assert.equal(validateTrafficEvent({kind:"tool_open",visitor,tool:"unknown"}),null);
 assert.equal(validateTrafficEvent({kind:"visit",visitor,email:"x"}),null);
 assert.equal(validateTrafficEvent({kind:"visit",visitor:"bad"}),null);
});
test("aggregate only valid counters and twelve canonical tools",()=>{
 const result=summarizeTraffic([{date:"2026-12-09",visits:3,tools:{qr:2,unknown:100,image:-1}},{date:"2026-12-10",visits:2,tools:{qr:1}}]);
 assert.deepEqual(result.totals,{visits:5,toolOpens:3,toolCount:12});
 assert.equal(result.popular.qr,3);
 assert.equal(result.trend.length,2);
});
test("empty statistics are zero rather than fabricated",()=>{
 assert.deepEqual(summarizeTraffic([]).totals,{visits:0,toolOpens:0,toolCount:12});
});
