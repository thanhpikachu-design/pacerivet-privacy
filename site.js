(() => {
  const copy = globalThis.tempoCopy;
  const picker = document.getElementById("languages");
  if (!copy || !picker) return;
  const siteRoot = new URL(".", document.currentScript.src);
  const publishedLanguage = document.documentElement.dataset.locale;
  const names = {
    en: "English", vi: "Tiếng Việt", es: "Español", "pt-BR": "Português (Brasil)", hi: "हिन्दी",
    id: "Bahasa Indonesia", ru: "Русский", ar: "العربية", fr: "Français", de: "Deutsch",
    ja: "日本語", ko: "한국어", "zh-CN": "简体中文", "zh-TW": "繁體中文", tr: "Türkçe",
    th: "ไทย", it: "Italiano", fil: "Filipino"
  };
  const matchLanguage = (tag) => {
    const code = tag.toLowerCase();
    if (Object.hasOwn(copy, tag)) return tag;
    if (code.startsWith("zh")) return /-(hant|tw|hk|mo)(-|$)/.test(code) ? "zh-TW" : "zh-CN";
    if (code.startsWith("pt")) return "pt-BR";
    const base = code.split("-")[0];
    return { in: "id", tl: "fil" }[base] || (Object.hasOwn(copy, base) ? base : undefined);
  };
  const setLanguage = (lang) => {
    const text = copy[lang] || copy.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    picker.value = lang;
    document.querySelectorAll("[data-copy]").forEach((element) => {
      const key = element.dataset.copy;
      if (text[key]) element.textContent = text[key];
    });
    document.querySelectorAll("[data-alt]").forEach((element) => {
      const key = element.dataset.alt;
      if (text[key]) element.alt = text[key];
    });
  };
  picker.replaceChildren(...Object.keys(names).filter((key) => Object.hasOwn(copy, key))
    .map((key) => new Option(names[key], key)));
  let remembered;
  try { remembered = localStorage.getItem("tempo-language"); } catch {}
  const explicit = new URLSearchParams(location.search).get("lang");
  const preferred = [publishedLanguage, explicit, remembered, ...(navigator.languages || [navigator.language])]
    .filter(Boolean).map(matchLanguage).find(Boolean);
  setLanguage(preferred || "en");
  picker.addEventListener("change", () => {
    setLanguage(picker.value);
    try { localStorage.setItem("tempo-language", picker.value); } catch {}
    if (document.querySelector(".hero")) {
      const route = picker.value === "en" ? "./?lang=en" : "lang/" + picker.value + "/";
      const destination = new URL(route, siteRoot);
      destination.hash = location.hash;
      location.assign(destination);
    }
  });
})();
