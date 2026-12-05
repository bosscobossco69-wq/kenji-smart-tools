import {mountLanguageSelector} from "./kenji-language-selector.mjs";
import {commonLocales} from "./kenji-common-locales.mjs";
const container=document.querySelector("#language-picker");
if(container){
 const note=document.createElement("small");
 note.dataset.i18n="languageScope";
 container.after(note);
 const scopes=["Navigation language only · Tools and guides in English","仅导航栏支持多语言 · 工具及教程暂为英文","僅導覽列支援多語言 · 工具及教學暫為英文","Bahasa navigasi sahaja · Alat dan panduan dalam bahasa Inggeris","เฉพาะภาษาการนำทาง · เครื่องมือและคู่มือเป็นภาษาอังกฤษ","Solo navegación · Herramientas y guías en inglés","Hanya navigasi · Alat dan panduan dalam bahasa Inggris","Chỉ ngôn ngữ điều hướng · Công cụ và hướng dẫn bằng tiếng Anh","ナビゲーションのみ · ツールとガイドは英語","탐색 메뉴만 번역 · 도구와 안내는 영어","Navigation uniquement · Outils et guides en anglais","Nur Navigation · Werkzeuge und Anleitungen auf Englisch","Apenas navegação · Ferramentas e guias em inglês","لغة التنقل فقط · الأدوات والأدلة بالإنجليزية","केवल नेविगेशन की भाषा · उपकरण और मार्गदर्शिकाएँ अंग्रेज़ी में"];
 mountLanguageSelector(container,Object.fromEntries(Object.keys(commonLocales).map((key,i)=>[key,{languageScope:scopes[i]}])));
}
