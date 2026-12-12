import test from 'node:test';import assert from 'node:assert/strict';import {languages,getLocale,setLocale,normalizeLocale} from '../assets/kenji-locale.mjs';
test('six languages, legacy aliases, URL and storage preservation',()=>{const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};globalThis.location=new URL('https://example.test/workspace/login.html?return=%2Fworkspace%2F#form');globalThis.history={state:{keep:true},replaceState:(state,title,url)=>{assert.equal(state.keep,true);globalThis.location=new URL(url)}};globalThis.document={documentElement:{lang:'en'}};assert.equal(Object.keys(languages).length,6);assert.equal(getLocale(),'en');storage.set('kenji.displayLanguage.v1','zh-Hant');assert.equal(getLocale(),'zh-TW');for(const lang of Object.keys(languages)){assert.equal(setLocale(lang),lang);assert.equal(getLocale(),lang);assert.equal(location.searchParams.get('return'),'/workspace/');assert.equal(location.hash,'#form');}assert.equal(normalizeLocale('zh-Hans'),'zh-CN');assert.equal(normalizeLocale('invalid'),'en');});
test('a locale from a direct link persists on the next page without a query',()=>{
 const storage=new Map();
 globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 globalThis.location=new URL('https://example.test/?lang=es');
 assert.equal(getLocale(),'es');
 globalThis.location=new URL('https://example.test/terms.html');
 assert.equal(getLocale(),'es');
});
