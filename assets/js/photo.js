/* ExposedYet: "What does this photo reveal?" Reads photo metadata (EXIF) and makes a cleaned copy. 100% local. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s) => SS.tr(s);
  const esc = SS.esc;

  // ---------- tiny EXIF reader (JPEG APP1, PNG eXIf, WebP EXIF) ----------
  function findTiff(buf) {
    const v = new DataView(buf);
    const u8 = new Uint8Array(buf);
    if (v.byteLength < 12) return null;
    if (v.getUint16(0) === 0xffd8) { // JPEG
      let o = 2;
      while (o + 4 < v.byteLength) {
        if (u8[o] !== 0xff) { o++; continue; }
        const marker = u8[o + 1];
        if (marker === 0xda || marker === 0xd9) break; // start of scan / end
        const len = v.getUint16(o + 2);
        if (marker === 0xe1 && u8[o + 4] === 0x45 && u8[o + 5] === 0x78 && u8[o + 6] === 0x69 && u8[o + 7] === 0x66) return o + 10;
        o += 2 + len;
      }
      return null;
    }
    if (v.getUint32(0) === 0x89504e47) { // PNG
      let o = 8;
      while (o + 8 < v.byteLength) {
        const len = v.getUint32(o);
        const type = String.fromCharCode(u8[o + 4], u8[o + 5], u8[o + 6], u8[o + 7]);
        if (type === "eXIf") return o + 8;
        if (type === "IEND") break;
        o += 12 + len;
      }
      return null;
    }
    if (v.getUint32(0) === 0x52494646 && v.getUint32(8) === 0x57454250) { // RIFF WEBP
      let o = 12;
      while (o + 8 < v.byteLength) {
        const type = String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
        const len = v.getUint32(o + 4, true);
        if (type === "EXIF") { let s = o + 8; if (u8[s] === 0x45 && u8[s + 1] === 0x78) s += 6; return s; }
        o += 8 + len + (len % 2);
      }
    }
    return null;
  }

  function readExif(buf) {
    const start = findTiff(buf);
    if (start == null) return null;
    const v = new DataView(buf);
    const le = v.getUint16(start) === 0x4949;
    const u16 = (o) => v.getUint16(start + o, le);
    const u32 = (o) => v.getUint32(start + o, le);
    const SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    function val(entry) {
      const type = u16(entry + 2), count = u32(entry + 4);
      const bytes = (SIZE[type] || 1) * count;
      const off = bytes <= 4 ? entry + 8 : u32(entry + 8);
      if (start + off + bytes > v.byteLength) return null;
      if (type === 2) { let s = ""; for (let i = 0; i < count; i++) { const c = v.getUint8(start + off + i); if (!c) break; s += String.fromCharCode(c); } return s.trim(); }
      if (type === 3) return count === 1 ? u16(off) : Array.from({ length: count }, (_, i) => u16(off + i * 2));
      if (type === 4) return count === 1 ? u32(off) : Array.from({ length: count }, (_, i) => u32(off + i * 4));
      if (type === 5 || type === 10) {
        const arr = Array.from({ length: count }, (_, i) => { const n = type === 5 ? u32(off + i * 8) : v.getInt32(start + off + i * 8, le); const d = type === 5 ? u32(off + i * 8 + 4) : v.getInt32(start + off + i * 8 + 4, le); return d ? n / d : 0; });
        return count === 1 ? arr[0] : arr;
      }
      if (type === 1 || type === 7) return count === 1 ? v.getUint8(start + off) : null;
      return null;
    }
    function ifd(off) {
      const out = {};
      if (!off || start + off + 2 > v.byteLength) return out;
      const n = u16(off);
      for (let i = 0; i < n && i < 400; i++) {
        const e = off + 2 + i * 12;
        if (start + e + 12 > v.byteLength) break;
        try { out[u16(e)] = val(e); } catch (x) { /* skip broken tag */ }
      }
      return out;
    }
    if (u16(2) !== 42) return null;
    const i0 = ifd(u32(4));
    const ex = i0[0x8769] ? ifd(i0[0x8769]) : {};
    const gps = i0[0x8825] ? ifd(i0[0x8825]) : {};
    return { i0, ex, gps };
  }

  function gpsCoords(g) {
    const conv = (a, ref) => (Array.isArray(a) && a.length === 3 ? (a[0] + a[1] / 60 + a[2] / 3600) * (/[SW]/i.test(ref || "") ? -1 : 1) : null);
    const lat = conv(g[2], g[1]), lon = conv(g[4], g[3]);
    if (lat == null || lon == null || !isFinite(lat) || !isFinite(lon) || (lat === 0 && lon === 0)) return null;
    return { lat, lon, alt: typeof g[6] === "number" ? g[6] * (g[5] === 1 ? -1 : 1) : null };
  }

  function prettyDate(s) {
    const m = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/.exec(s || "");
    if (!m) return s || "";
    try { return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).toLocaleString(SS.locale || undefined, { dateStyle: "full", timeStyle: "short" }); } catch (e) { return s; }
  }

  let current = null; // { file, url }

  function row(ic, label, value, level) {
    return '<div class="photo-row ' + (level || "") + '">' + SS.icon(ic) + "<div><small>" + esc(T(label)) + '</small><b translate="no">' + value + "</b></div></div>";
  }

  async function analyse(file, name) {
    SS.event("tool-photo-check", true);
    const box = $("ph-result");
    box.hidden = false;
    if (current && current.url) URL.revokeObjectURL(current.url);
    const url = URL.createObjectURL(file);
    current = { file, url, name: name || file.name || "photo.jpg" };
    const buf = await file.arrayBuffer();
    let x = null;
    try { x = readExif(buf); } catch (e) { x = null; }
    const heic = /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(current.name);
    let html = '<div class="photo-grid"><div class="photo-prev"><img id="ph-img" alt="' + esc(T("Your photo")) + '" src="' + url + '"></div><div>';
    const items = [];
    let risk = 0;
    if (x) {
      const g = gpsCoords(x.gps);
      if (g) {
        risk += 3;
        const map = "https://www.openstreetmap.org/?mlat=" + g.lat.toFixed(5) + "&mlon=" + g.lon.toFixed(5) + "#map=16/" + g.lat.toFixed(5) + "/" + g.lon.toFixed(5);
        items.push(row("pin", "Exact GPS location", esc(g.lat.toFixed(5) + ", " + g.lon.toFixed(5)) + ' <a href="' + esc(map) + '" target="_blank" rel="noopener" class="photo-map">' + esc(T("See it on a map")) + SS.icon("external") + "</a>", "bad"));
        if (g.alt != null) items.push(row("radar", "Altitude", esc(Math.round(g.alt) + " m"), "warn"));
      }
      const when = x.ex[0x9003] || x.i0[0x0132];
      if (when) { risk += 1; items.push(row("clock", "Date and time taken", esc(prettyDate(when)) + (x.ex[0x9011] ? " <span class='muted'>(UTC " + esc(x.ex[0x9011]) + ")</span>" : ""), "warn")); }
      const dev = [x.i0[0x010F], x.i0[0x0110]].filter(Boolean).join(" ").replace(/^(\w+) \1 /i, "$1 ");
      if (dev) { risk += 1; items.push(row("smartphone", "Device", esc(dev), "warn")); }
      if (x.ex[0xA434]) items.push(row("eye", "Lens", esc(x.ex[0xA434])));
      if (x.i0[0x0131]) items.push(row("cpu", "Software", esc(x.i0[0x0131])));
      if (x.ex[0xA430] || x.i0[0x013B]) { risk += 2; items.push(row("user", "Owner name", esc(x.ex[0xA430] || x.i0[0x013B]), "bad")); }
      if (x.ex[0xA431]) { risk += 1; items.push(row("hash", "Camera serial number", esc(x.ex[0xA431]), "warn")); }
      if (x.i0[0x8298]) items.push(row("info", "Copyright", esc(x.i0[0x8298])));
    }
    let verdict;
    if (risk >= 3) verdict = '<div class="alert bad">' + SS.icon("alert") + "<div><h4>" + esc(T("This photo reveals where it was taken")) + "</h4><p>" + esc(T("Anyone you send the original file to can see the exact location, often your home. Share the cleaned copy instead.")) + "</p></div></div>";
    else if (risk > 0) verdict = '<div class="alert warn">' + SS.icon("info") + "<div><h4>" + esc(T("This photo carries some hidden details")) + "</h4><p>" + esc(T("No location, but it still shows when it was taken and with which device.")) + "</p></div></div>";
    else if (heic) verdict = '<div class="alert warn">' + SS.icon("info") + "<div><h4>" + esc(T("HEIC photos cannot be read in the browser")) + "</h4><p>" + esc(T("Most iPhone photos are HEIC. Share it to yourself by email or export it as JPEG, then try again.")) + "</p></div></div>";
    else verdict = '<div class="alert good">' + SS.icon("checkCircle") + "<div><h4>" + esc(T("No hidden details found")) + "</h4><p>" + esc(T("This file has no location, date or device information. It may have been removed already, for example by a messaging app.")) + "</p></div></div>";
    html += verdict + '<div class="photo-rows">' + items.join("") + "</div>";
    if (!heic) html += '<div class="tool-actions" style="margin-top:14px"><button class="btn btn-primary" type="button" id="ph-clean">' + SS.icon("download") + esc(T("Download a clean copy")) + '</button></div><p class="muted" style="font-size:13px;margin-top:8px">' + esc(T("The clean copy is redrawn on your device, which removes all metadata. Nothing is uploaded.")) + "</p>";
    html += "</div></div>";
    box.innerHTML = html;
    const btn = $("ph-clean");
    if (btn) btn.addEventListener("click", cleanCopy);
  }

  function cleanCopy() {
    const img = $("ph-img");
    if (!img || !current) return;
    const draw = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0); // browsers apply the EXIF rotation when drawing
      const png = /png$/i.test(current.file.type);
      c.toBlob((b) => {
        if (!b) { SS.toast(T("Could not create the clean copy")); return; }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = current.name.replace(/\.[a-z0-9]+$/i, "") + "-clean." + (png ? "png" : "jpg");
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        SS.toast(T("Clean copy saved"));
      }, png ? "image/png" : "image/jpeg", 0.92);
    };
    if (img.complete && img.naturalWidth) draw(); else img.addEventListener("load", draw, { once: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const input = $("ph-input"), drop = $("ph-drop");
    if (!input) return;
    input.addEventListener("change", () => { if (input.files[0]) analyse(input.files[0]); });
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f && /^image\//.test(f.type || "image/")) analyse(f); });
    $("ph-example").addEventListener("click", async () => {
      try {
        const r = await fetch(SS.root + "assets/img/sample-photo.jpg");
        const b = await r.blob();
        analyse(new File([b], "example-photo.jpg", { type: "image/jpeg" }), "example-photo.jpg");
      } catch (e) { SS.toast(T("Could not load the example")); }
    });
  });
  window.PhotoCheck = { readExif, gpsCoords };
})();
