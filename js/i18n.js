async function setLanguage(lang) {
  try {
    const response = await fetch(`lang/${lang}.json`);
    const translations = await response.json();

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (translations[key]) {
        el.textContent = translations[key];
      }
    });

    localStorage.setItem("selectedLang", lang);
  } catch (err) {
    console.error("Error loading language file:", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const savedLang = localStorage.getItem("selectedLang") || "en";
  const selector = document.getElementById("langSelect");
  if (selector) {
    selector.value = savedLang;
    selector.addEventListener("change", (e) => setLanguage(e.target.value));
  }
  setLanguage(savedLang);
});