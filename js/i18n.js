async function loadLanguage(lang) {
  try {
    const res = await fetch(`lang/${lang}.json`);
    const dict = await res.json();

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) {
        el.placeholder = dict[key];
      }
    });

    localStorage.setItem("ngo_lang", lang);
  } catch (err) {
    console.error("Failed to load language file:", err);
  }
}

const langSelect = document.getElementById("langSelect");
if (langSelect) {
  const savedLang = localStorage.getItem("ngo_lang") || "en";
  langSelect.value = savedLang;
  loadLanguage(savedLang);

  langSelect.addEventListener("change", (e) => {
    loadLanguage(e.target.value);
  });
}