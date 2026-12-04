import {mountLanguageSelector} from "./kenji-language-selector.mjs";
import {commonLocales} from "./kenji-common-locales.mjs";
// Partial localization: tool interfaces and tutorials remain English for now.
const container=document.querySelector("#language-picker");
const note=document.createElement("small");
note.textContent="Navigation language only · Tools and guides in English";
container.after(note);
mountLanguageSelector(container,Object.fromEntries(Object.keys(commonLocales).map(key=>[key,{}])));
