/* Footprint page: email breach handoff + "search yourself" query builder */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);
  const g = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);

  function emailGo() {
    const e = $("email").value.trim();
    if (e && /\S+@\S+\.\S+/.test(e)) SS.copyText(e);
    window.open("https://haveibeenpwned.com/", "_blank", "noopener");
  }

  function build() {
    const name = $("s-name").value.trim();
    const email = $("s-email").value.trim();
    const phone = $("s-phone").value.trim();
    const user = $("s-user").value.trim();
    const city = $("s-city").value.trim();
    const items = [];
    if (name) {
      const n = '"' + name + '"';
      items.push(["Everything with your exact name", g(n + (city ? ' "' + city + '"' : "")), "search"]);
      items.push(["Your name on social media", g(n + " (site:facebook.com OR site:instagram.com OR site:linkedin.com OR site:x.com OR site:tiktok.com)"), "users"]);
      items.push(["Images of you", "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(n + (city ? " " + city : "")), "eye"]);
      items.push(["Documents mentioning you (PDF, Word)", g(n + " (filetype:pdf OR filetype:doc OR filetype:docx OR filetype:xls)"), "download"]);
      items.push(["People search and address sites", g(n + (city ? ' "' + city + '"' : "") + " (address OR phone OR \"age\" OR relatives)"), "pin"]);
      items.push(["News mentions", "https://news.google.com/search?q=" + encodeURIComponent(n), "message"]);
    }
    if (email) {
      items.push(["Where your email appears", g('"' + email + '"'), "mail"]);
      items.push(["Your email in leaked lists (paste sites)", g('"' + email + '" (site:pastebin.com OR site:ghostbin.com OR site:justpaste.it)'), "database"]);
    }
    if (phone) {
      const digits = phone.replace(/[^\d+]/g, "");
      items.push(["Where your phone number appears", g('"' + phone + '"' + (digits !== phone ? ' OR "' + digits + '"' : "")), "phone"]);
    }
    if (user) {
      items.push(["Your username everywhere", g('"' + user + '"'), "users"]);
      items.push(["Username on forums and gaming sites", g('"' + user + '" (site:reddit.com OR site:github.com OR site:steamcommunity.com OR site:twitch.tv OR site:discord.com)'), "monitor"]);
    }
    const box = $("search-buttons");
    if (!items.length) { box.innerHTML = '<p class="muted" style="grid-column:1/-1;margin:0">Start typing above and search buttons will appear here.</p>'; return; }
    box.innerHTML = items.map(([t, u, ic]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + SS.icon(ic) + esc(t) + "</a>").join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("email-go").addEventListener("click", emailGo);
    $("email").addEventListener("keydown", (e) => { if (e.key === "Enter") emailGo(); });
    ["s-name", "s-email", "s-phone", "s-user", "s-city"].forEach((id) => $(id).addEventListener("input", build));
  });
})();
