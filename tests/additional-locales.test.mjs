import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {faq} from '../assets/tool-faq.mjs';
import {freeTools} from '../assets/kenji-free-tools.mjs';
import {privacy} from '../assets/legal-copy.mjs';

test('Every translated utility has its own detailed FAQ and guest access policy',()=>{
 for(const [lang,policy] of Object.entries(privacy)){
  for(const {id} of freeTools){
   const [question,answer]=faq[id][lang];
   assert.ok(question.length>5 && answer.length>35,id+' '+lang);
  }
  assert.match(policy.split('\n')[1],/12/);
 }
 const english=readFileSync(new URL('../privacy.html',import.meta.url),'utf8');
 assert.doesNotMatch(english,/require[s]? a (free )?verified account|a free verified account is required/i);
 assert.match(english,/Paid features require sign-in and the appropriate permissions/);
});
