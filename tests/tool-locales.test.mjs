import test from 'node:test';
import assert from 'node:assert/strict';
import {freeTools} from '../assets/kenji-free-tools.mjs';
import {toolName} from '../assets/tool-names.mjs';
import {translator} from '../assets/tool-labels.mjs';
import {getToolGuide} from '../assets/kenji-tool-guides.mjs';
for(const lang of ['en','zh-CN','zh-TW','es','th','ms']){
 test('Free tools in '+lang,()=>{
  assert.equal(freeTools.length,12);
  const translate=translator(lang);
  for(const tool of freeTools){
   assert.ok(toolName(tool,lang));
   const guide=getToolGuide(tool.id,({'zh-CN':'zh-Hans','zh-TW':'zh-Hant'})[lang]||lang);
   assert.equal(guide.length,3);
   if(lang!=='en')assert.notDeepEqual(guide,getToolGuide(tool.id));
  }
  for(const key of ['Generate password','Cannot divide by zero','Invalid JSON','Choose image','Copy statistics','All tools']){
   if(lang==='en')assert.equal(translate(key),key);
   else assert.notEqual(translate(key),key);
  }
  assert.equal(translate('{"text":"Copy"}'),'{"text":"Copy"}');
 });
}
