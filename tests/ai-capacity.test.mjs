import test from "node:test";
import assert from "node:assert/strict";
import {AI_CAPACITY,capacityForTier,capacityUsage} from "../assets/kenji-ai-capacity.mjs";
test("tier ceilings increase and unknown tiers fall back to free",()=>{const tiers=Object.values(AI_CAPACITY);for(let i=1;i<tiers.length;i++)for(const k of Object.keys(tiers[i]))assert.ok(tiers[i][k]>=tiers[i-1][k]);assert.equal(capacityForTier("unknown"),AI_CAPACITY.free);assert.equal(capacityForTier("constructor"),AI_CAPACITY.free);});
test("capacity warning and downgrade preserve used amount",()=>{assert.equal(capacityUsage(79,100).warning,"normal");assert.equal(capacityUsage(80,100).warning,"near");assert.deepEqual(capacityUsage(120,100),{used:120,limit:100,remaining:0,warning:"full"});assert.throws(()=>capacityUsage(-1,100));});
