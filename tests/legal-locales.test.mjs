import test from 'node:test';
import assert from 'node:assert/strict';
import {privacy,terms} from '../assets/legal-copy.mjs';
import {readFileSync} from 'node:fs';

test('Each translated legal document covers the English sections',()=>{
 for(const [page,copy,tag] of [['privacy',privacy,'summary'],['terms',terms,'h2']]){
  const source=readFileSync(new URL('../'+page+'.html',import.meta.url),'utf8');
  const expected=source.match(new RegExp('<'+tag+'>','g')).length;
  for(const language of ['zh-CN','zh-TW','es','th','ms']){
   const [head,...sections]=copy[language].split('\n');
   assert.equal(head.split('|').length,page==='terms'?5:1);
   assert.equal(sections.length,expected,language+' '+page);
   for(const section of sections)assert.match(section,/^[^|]+\|[^|]+$/);
  }
 }
});
