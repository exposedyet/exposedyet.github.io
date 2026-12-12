/* Glossary search filter */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("g-input");
    const items = [...document.querySelectorAll(".g-item")];
    const letters = [...document.querySelectorAll(".g-letter")];
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((it) => { const on = !q || it.textContent.toLowerCase().includes(q); it.hidden = !on; if (on) shown++; });
      letters.forEach((h) => { const list = h.nextElementSibling; const any = [...list.children].some((c) => !c.hidden); h.hidden = !any; list.hidden = !any; });
      document.getElementById("g-empty").hidden = shown > 0;
    });
    // on a phone the keyboard covers the results, so the Search key puts it away
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      input.blur();
      const first = items.find((it) => !it.hidden);
      if (first) first.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    });
    // highlight a term opened from a link
    if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el && el.classList.contains("g-item")) el.classList.add("g-target"); }
  });
})();
