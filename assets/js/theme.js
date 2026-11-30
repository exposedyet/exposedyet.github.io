/* Applies the saved light/dark choice before the page paints (no flash). */
(function () { try { if (localStorage.getItem("ey-theme") === "light") document.documentElement.setAttribute("data-theme", "light"); } catch (e) {} })();
