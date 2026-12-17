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
    picker.setAttribute("aria-label", text.language);
    const privacy = document.querySelector(".policy");
    if (privacy) document.title = `PaceRivet · ${text.privacy}`;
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
  const previews = document.querySelectorAll(".previews img");
  const topics = document.querySelectorAll("details[name=tour]");
  topics.forEach((topic, index) => {
    topic.addEventListener("toggle", () => {
      if (!topic.open) return;
      topics.forEach((other) => {
        if (other !== topic) other.open = false;
      });
      previews.forEach((image, position) => { image.hidden = position !== index; });
    });
  });

  const film = document.getElementById("film");
  if (film?.showModal) {
    const video = film.querySelector("video");
    const watch = document.querySelector(".watch");
    if (video.canPlayType("video/mp4")) {
      watch.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        film.showModal();
        video.play().catch(() => {
          if (film.open && video.error) location.assign(watch.href);
        });
      });
      film.querySelector("button").addEventListener("click", () => film.close());
      film.addEventListener("click", (event) => {
        if (event.target === film) film.close();
      });
      film.addEventListener("close", () => video.pause());
    }
  }
  picker.addEventListener("change", () => {
    setLanguage(picker.value);
    try { localStorage.setItem("tempo-language", picker.value); } catch {}
    if (document.querySelector(".hero")) {
      const route = picker.value === "en" ? "./?lang=en" : "lang/" + picker.value + "/";
      const destination = new URL(route, siteRoot);
      destination.hash = location.hash;
      location.assign(destination);
    } else {
      const url = new URL(location.href);
      url.searchParams.set("lang", picker.value);
      history.replaceState(null, "", url);
    }
  });
})();
