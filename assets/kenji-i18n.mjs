// Shared locale foundation. Only advertise locales with reviewed page dictionaries.
export const locales = Object.freeze(["en","zh-Hans","zh-Hant","ms","th","es","id","vi","ja","ko","fr","de","pt","ar","hi"]);
export const storageKey = "kenji.displayLanguage.v1";
export function normalizeLocale(value) {
  if (typeof value !== "string") return null;
  const tag = value.trim().replace(/_/g,"-").toLowerCase();
  if (tag === "zh" || /^zh-(hant|tw|hk|mo)(-|$)/.test(tag)) return tag === "zh" ? "zh-Hans" : "zh-Hant";
  if (/^zh-(hans|cn|sg)(-|$)/.test(tag)) return "zh-Hans";
  const base = tag.split("-")[0];
  return locales.includes(base) ? base : null;
}
export function chooseLocale({saved, browserLanguages = [], available = ["en"]} = {}) {
  const supported = new Set(available.filter(x => locales.includes(x)));
  for (const value of [saved,...browserLanguages]) {
    const locale = normalizeLocale(value);
    if (supported.has(locale)) return locale;
  }
  return "en";
}
export function readLocale(available = ["en"]) {
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  return chooseLocale({saved,browserLanguages:typeof navigator === "undefined" ? [] : navigator.languages || [navigator.language],available});
}
export function saveLocale(locale, available = ["en"]) {
  if (!locales.includes(locale) || !available.includes(locale)) return false;
  try { localStorage.setItem(storageKey,locale); return true; } catch { return false; }
}
export function applyLocale(locale, dictionaries, root = document) {
  const chosen = chooseLocale({saved:locale,available:Object.keys(dictionaries)});
  const messages = dictionaries[chosen] || {};
  const fallback = dictionaries.en || {};
  for (const el of root.querySelectorAll("[data-i18n]")) {
    const key = el.dataset.i18n;
    const value = messages[key] ?? fallback[key];
    if (typeof value === "string") el.textContent = value;
  }
  if (root.documentElement) {
    root.documentElement.lang = chosen;
    root.documentElement.dir = chosen === "ar" ? "rtl" : "ltr";
  }
  return chosen;
}
