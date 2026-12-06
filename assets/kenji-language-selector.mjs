import {saveLocale,applyLocale} from "./kenji-i18n.mjs";
import {commonLocales} from "./kenji-common-locales.mjs";
// Opt-in only: mount on pages with complete reviewed dictionaries.
export function mountLanguageSelector(container, pageLocales = {}, root = document) {
  if (!container) return null;
  const available = ["en"].filter(key => Object.hasOwn(pageLocales,key) && Object.hasOwn(commonLocales,key));
  if (!available.includes("en")) throw new Error("English dictionary required");
  const dictionaries = Object.fromEntries(available.map(key => [key,{...commonLocales[key],...pageLocales[key]}]));
  const label = root.createElement("label");
  const caption = root.createElement("span");
  const select = root.createElement("select");
  label.className = "kenji-language-selector";
  caption.dataset.i18n = "language";
  for (const key of available) {
    const option = root.createElement("option");
    option.value = key;
    option.textContent = commonLocales[key].native;
    option.lang = key;
    select.append(option);
  }
  label.append(caption,select);
  container.replaceChildren(label);
  function render(locale) {
    const chosen = applyLocale(locale,dictionaries,root);
    select.value = chosen;
    return chosen;
  }
  render("en");
  saveLocale("en",available);
  container.hidden = true;
  container.style.display = "none";
  select.addEventListener("change",() => {
    const chosen = render(select.value);
    saveLocale(chosen,available);
  });
  return select;
}
