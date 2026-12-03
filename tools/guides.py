#!/usr/bin/env python3
"""Generates the scam guide pages from tools/guides_en.py and tools/guides_it.py.

English guides: scam-<slug>.html in the root, hub scam-guides.html
Italian guides: it/truffa-<slug>.html, hub it/guide-truffe.html
Called by tools/build.py. Returns the list of URLs for the sitemap.
"""
import html, json, os, sys, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guides_en, guides_it, answers_en  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://exposedyet.com/"
UPDATED = "2026-12-01"
V = "27"

TXT = {
  "en": dict(short="Short answer", answers="Quick answers", answers_lead="Fast, plain answers to the questions people ask most after a scam.", more_answers="More quick answers", home="Home", hub="Scam guides", updated="Updated", looks="What the message looks like", note="Made up example. Real messages vary.",
             check_msg="Check a message like this", flags="Red flags", how="How the scam works", verify="How to check if it is real",
             clicked="Already clicked, paid or replied?", plan="Get your step by step recovery plan", report="Where to report it", faq="Questions people ask",
             related="More scam guides", tools="Free tools to stay safe",
             t=[("link-checker.html", "radar", "Scam Checker", "Check any link, message or QR code"), ("phone-check.html", "phoneCall", "Phone number checker", "Is this number a scam?"), ("scam-simulator.html", "message", "Scam chat simulator", "Practise spotting scams safely")],
             hub_title="Scam Guides: How to Spot Common Scams in Australia, the UK and USA · ExposedYet",
             hub_h1a="Common scams,", hub_h1b="explained",
             hub_desc="Plain English guides to the scams going around right now: fake Australia Post and toll texts, ATO and myGov scams, Hi Mum, bank fraud calls, Marketplace, crypto and more. Red flags and what to do.",
             hub_lead="Got a strange text, call or email? Find it below. Each guide shows a real looking example, the red flags, how to check, and exactly what to do if you already clicked or paid.",
             other="Guide in italiano", other_hub="it/guide-truffe.html", read="Read the guide", byline="By Diego Valente"),
  "it": dict(short="Risposta breve", answers="Risposte rapide", answers_lead="", more_answers="Altre risposte rapide", home="Home", hub="Guide alle truffe", updated="Aggiornato", looks="Com'è fatto il messaggio", note="Esempio inventato. I messaggi veri possono cambiare.",
             check_msg="Controlla un messaggio come questo", flags="Campanelli d'allarme", how="Come funziona la truffa", verify="Come verificare se è vero",
             clicked="Hai già cliccato, pagato o risposto?", plan="Ricevi il tuo piano di recupero passo dopo passo", report="Dove segnalarlo", faq="Domande frequenti",
             related="Altre guide alle truffe", tools="Strumenti gratuiti per difenderti",
             t=[("link-checker.html", "radar", "Verifica truffe", "Controlla link, messaggi e codici QR"), ("phone-check.html", "phoneCall", "Controllo numeri di telefono", "Questo numero è una truffa?"), ("scam-simulator.html", "message", "Simulatore di truffe in chat", "Allenati a riconoscere le truffe")],
             hub_title="Guide alle truffe più diffuse in Italia: come riconoscerle · ExposedYet",
             hub_h1a="Le truffe più diffuse,", hub_h1b="spiegate",
             hub_desc="Guide semplici alle truffe del momento in Italia: SMS di Poste e dei corrieri, Ciao mamma, INPS, Agenzia delle Entrate, finto operatore della banca, finto carabiniere, Subito e trading online.",
             hub_lead="Hai ricevuto un SMS, una chiamata o un'email strana? Cercala qui sotto. Ogni guida mostra un esempio, i campanelli d'allarme, come verificare e cosa fare se hai già cliccato o pagato.",
             other="Guides in English", other_hub="../scam-guides.html", read="Leggi la guida", byline="Di Diego Valente"),
}
CSP = ("default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https:; "
       "media-src 'self' blob:; worker-src 'self'; manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'")

e = lambda s: html.escape(s, quote=True)


def fname(g, lang):
    return ("scam-" if lang == "en" else "truffa-") + g["slug"] + ".html"


def url_of(g, lang):
    return BASE + ("" if lang == "en" else "it/") + fname(g, lang)


def head(lang, title, desc, url, alts, ld):
    r = "" if lang == "en" else "../"
    out = ['<!doctype html>', '<html lang="' + lang + '" data-alt="' + e(alts["switch"]) + '">', "<head>",
           '  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">',
           '  <meta http-equiv="Content-Security-Policy" content="' + CSP + '">', '  <meta name="referrer" content="strict-origin-when-cross-origin">',
           "  <title>" + e(title) + "</title>", '  <meta name="description" content="' + e(desc) + '">', '  <meta name="theme-color" content="#050912">',
           '  <link rel="icon" href="' + r + 'favicon.svg" type="image/svg+xml">', '  <link rel="canonical" href="' + url + '">']
    for hl, href in alts.get("hreflang", []):
        out.append('  <link rel="alternate" hreflang="' + hl + '" href="' + href + '">')
    out += ['  <link rel="manifest" href="' + r + 'manifest.webmanifest">', '  <link rel="apple-touch-icon" href="' + r + 'apple-touch-icon.png">',
            '  <meta property="og:type" content="article">', '  <meta property="og:site_name" content="ExposedYet?">',
            '  <meta property="og:locale" content="' + ("en_GB" if lang == "en" else "it_IT") + '">',
            '  <meta property="og:title" content="' + e(title) + '">', '  <meta property="og:description" content="' + e(desc) + '">',
            '  <meta property="og:url" content="' + url + '">', '  <meta property="og:image" content="' + BASE + 'og-image.png">',
            '  <meta property="og:image:width" content="1200">', '  <meta property="og:image:height" content="630">',
            '  <meta name="twitter:card" content="summary_large_image">', '  <meta name="twitter:title" content="' + e(title) + '">',
            '  <meta name="twitter:description" content="' + e(desc) + '">', '  <meta name="twitter:image" content="' + BASE + 'og-image.png">',
            '  <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace("</", "<\\/") + "</script>",
            '  <script src="' + r + 'assets/js/theme.js?v=' + V + '"></script>',
            '  <link rel="preconnect" href="https://fonts.googleapis.com">', '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
            '  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">',
            '  <link rel="stylesheet" href="' + r + 'assets/css/style.css?v=' + V + '">', "</head>"]
    return "\n".join(out)


def foot(lang):
    r = "" if lang == "en" else "../"
    s = ['  <footer id="site-footer"></footer>']
    if lang == "it":
        s.append('  <script src="' + r + 'assets/js/i18n-it.js?v=' + V + '"></script>')
    s.append('  <script src="' + r + 'assets/js/common.js?v=' + V + '"></script>')
    s += ["</body>", "</html>", ""]
    return "\n".join(s)


def ul(items, cls="gd-list"):
    return '<ul class="' + cls + '">' + "".join("<li>" + x + "</li>" for x in items) + "</ul>"


def guide_page(g, lang, all_guides):
    t = TXT[lang]
    url = url_of(g, lang)
    hub_file = "scam-guides.html" if lang == "en" else "guide-truffe.html"
    date_txt = UPDATED
    ld = [
        {"@context": "https://schema.org", "@type": "Article", "headline": g["h1"], "description": g["desc"], "inLanguage": lang,
         "datePublished": UPDATED, "dateModified": UPDATED, "mainEntityOfPage": url, "image": BASE + "og-image.png",
         "author": {"@type": "Person", "name": "Diego Valente", "url": "https://www.linkedin.com/in/diego-valente-cyber"},
         "publisher": {"@type": "Organization", "name": "ExposedYet", "url": BASE, "logo": {"@type": "ImageObject", "url": BASE + "icon-512.png"}}},
        {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang, "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g["faq"]]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": t["home"], "item": BASE + ("" if lang == "en" else "it/")},
            {"@type": "ListItem", "position": 2, "name": t["hub"], "item": BASE + ("" if lang == "en" else "it/") + hub_file},
            {"@type": "ListItem", "position": 3, "name": g["h1"], "item": url}]},
    ]
    alts = {"switch": t["other_hub"]}
    msg = urllib.parse.quote(g["examples"][0])
    examples = "".join('<div class="msg sms"><div class="bubble">' + e(x) + "</div></div>" for x in g["examples"])
    idx = all_guides.index(g)
    related = [all_guides[(idx + k) % len(all_guides)] for k in range(1, 4)]
    body = [
        "<body>", '  <header id="site-header"></header>', "  <main>",
        '    <section class="page-hero gd-hero">', '      <div class="container">',
        '        <nav class="gd-crumbs" aria-label="Breadcrumb"><a href="index.html">' + e(t["home"]) + '</a><span>›</span><a href="' + hub_file + '">' + e(t["hub"]) + "</a></nav>",
        '        <span class="eyebrow" style="color:var(--red);border-color:rgba(248,113,113,.4);background:rgba(248,113,113,.08)"><i data-icon="alert"></i>' + e(g["tag"]) + "</span>",
        "        <h1>" + e(g["h1"]) + "</h1>",
        '        <p class="lead">' + e(g["summary"]) + "</p>",
        '        <div class="gd-short"><span class="gd-short-k"><i data-icon="checkCircle"></i>' + e(t["short"]) + "</span><p>" + e(g["short"]) + "</p></div>",
        '        <p class="gd-meta"><i data-icon="clock"></i>' + e(t["updated"]) + ' <time datetime="' + UPDATED + '">' + date_txt + '</time><span>·</span><i data-icon="globe"></i>' + e(g["regions"]) + "<span>·</span>" + e(t["byline"]) + "</p>",
        "      </div>", "    </section>",
        '    <section style="padding-top:10px">', '      <div class="container grid grid-2 gd-top">',
        '        <div class="card"><h2 class="gd-h"><i data-icon="message"></i>' + e(t["looks"]) + "</h2>" + examples +
        '<p class="muted gd-note">' + e(t["note"]) + '</p><a class="btn btn-primary btn-sm" href="link-checker.html?msg=' + msg + '#message"><i data-icon="radar"></i>' + e(t["check_msg"]) + "</a></div>",
        '        <div class="card flag-box gd-flags"><h2 class="gd-h"><i data-icon="alert"></i>' + e(t["flags"]) + "</h2>" + ul([e(x) for x in g["flags"]]) + "</div>",
        "      </div>", "    </section>",
        '    <section class="gd-sec">', '      <div class="container grid grid-2" style="align-items:start">',
        '        <div class="card"><h2 class="gd-h"><i data-icon="info"></i>' + e(t["how"]) + '</h2><ol class="gd-list gd-ol">' + "".join("<li>" + e(x) + "</li>" for x in g["how"]) + "</ol></div>",
        '        <div class="card todo-box"><h2 class="gd-h"><i data-icon="checkCircle"></i>' + e(t["verify"]) + "</h2>" + ul([e(x) for x in g["check"]]) + "</div>",
        "      </div>", "    </section>",
        '    <section class="gd-sec">', '      <div class="container grid grid-2" style="align-items:start">',
        '        <div class="card gd-urgent"><h2 class="gd-h"><i data-icon="shieldAlert"></i>' + e(t["clicked"]) + "</h2>" + ul([e(x) for x in g["clicked"]]) +
        '<a class="btn btn-primary btn-sm" href="help.html#' + g["help"] + '"><i data-icon="listCheck"></i>' + e(t["plan"]) + "</a></div>",
        '        <div class="card"><h2 class="gd-h"><i data-icon="flag"></i>' + e(t["report"]) + "</h2>" + ul(g["report"]) + "</div>",
        "      </div>", "    </section>",
        '    <section class="gd-sec">', '      <div class="container">',
        '        <h2 class="gd-h2">' + e(t["faq"]) + '</h2><div class="faq">' + "".join("<details><summary>" + e(q) + "</summary><p>" + e(a) + "</p></details>" for q, a in g["faq"]) + "</div>",
        '        <h2 class="gd-h2">' + e(t["tools"]) + '</h2><div class="grid grid-3 gd-tools">' + "".join(
            '<a class="card link-card" href="' + h + '"><div class="icon-badge c-cyan"><i data-icon="' + ic + '"></i></div><div><h4>' + e(n) + '</h4><p>' + e(d) + "</p></div></a>" for h, ic, n, d in t["t"]) + "</div>",
        '        <h2 class="gd-h2">' + e(t["related"]) + '</h2><div class="grid grid-3 gd-rel">' + "".join(
            '<a class="card gd-card" href="' + fname(x, lang) + '"><span class="tag">' + e(x["tag"]) + "</span><h3>" + e(x["h1"]) + "</h3></a>" for x in related) + "</div>",
        "      </div>", "    </section>", "  </main>",
    ]
    return head(lang, g["title"], g["desc"], url, alts, ld) + "\n" + "\n".join(body) + "\n" + foot(lang)


def answer_fname(a):
    return a["slug"] + ".html"


def answer_page(a, answers):
    lang, t = "en", TXT["en"]
    url = BASE + answer_fname(a)
    ld = [
        {"@context": "https://schema.org", "@type": "Article", "headline": a["h1"], "description": a["desc"], "inLanguage": lang,
         "datePublished": UPDATED, "dateModified": UPDATED, "mainEntityOfPage": url, "image": BASE + "og-image.png",
         "author": {"@type": "Person", "name": "Diego Valente", "url": "https://www.linkedin.com/in/diego-valente-cyber"},
         "publisher": {"@type": "Organization", "name": "ExposedYet", "url": BASE, "logo": {"@type": "ImageObject", "url": BASE + "icon-512.png"}}},
        {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang, "mainEntity": [
            {"@type": "Question", "name": a["h1"], "acceptedAnswer": {"@type": "Answer", "text": a["short"]}}] + [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in a["faq"]]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": t["home"], "item": BASE},
            {"@type": "ListItem", "position": 2, "name": t["hub"], "item": BASE + "scam-guides.html"},
            {"@type": "ListItem", "position": 3, "name": a["h1"], "item": url}]},
    ]
    def section(h, icon, kind, items):
        if kind == "text":
            body = "".join('<p class="gd-p">' + x + "</p>" for x in items)
        elif kind == "steps":
            body = '<ol class="gd-list gd-ol">' + "".join("<li>" + x + "</li>" for x in items) + "</ol>"
        else:
            body = '<ul class="gd-list">' + "".join("<li>" + x + "</li>" for x in items) + "</ul>"
        return '<div class="card"><h2 class="gd-h"><i data-icon="' + icon + '"></i>' + e(h) + "</h2>" + body + "</div>"
    others = [x for x in answers if x is not a][:4]
    body = [
        "<body>", '  <header id="site-header"></header>', "  <main>",
        '    <section class="page-hero gd-hero">', '      <div class="container">',
        '        <nav class="gd-crumbs" aria-label="Breadcrumb"><a href="index.html">' + e(t["home"]) + '</a><span>›</span><a href="scam-guides.html">' + e(t["hub"]) + "</a></nav>",
        '        <span class="eyebrow"><i data-icon="info"></i>' + e(a["tag"]) + "</span>",
        "        <h1>" + e(a["h1"]) + "</h1>",
        '        <div class="gd-short"><span class="gd-short-k"><i data-icon="checkCircle"></i>' + e(t["short"]) + "</span><p>" + e(a["short"]) + "</p></div>",
        '        <p class="gd-meta"><i data-icon="clock"></i>' + e(t["updated"]) + ' <time datetime="' + UPDATED + '">' + UPDATED + '</time><span>·</span><i data-icon="globe"></i>Australia<span>·</span>' + e(t["byline"]) + "</p>",
        "      </div>", "    </section>",
        '    <section style="padding-top:10px">', '      <div class="container grid grid-2 gd-answer" style="align-items:start">',
        "        " + "".join(section(*sec) for sec in a["sections"]),
        "      </div>",
        '      <div class="container"><div class="card gd-urgent" style="margin-top:20px"><h2 class="gd-h"><i data-icon="shieldAlert"></i>' + e(t["clicked"]) + '</h2><p class="gd-p">' + e("Tick what happened and get a free step by step recovery plan, with where to report it.") +
        '</p><a class="btn btn-primary btn-sm" href="help.html#' + a["help"] + '"><i data-icon="listCheck"></i>' + e(t["plan"]) + "</a></div></div>",
        "    </section>",
        '    <section class="gd-sec">', '      <div class="container">',
        '        <h2 class="gd-h2">' + e(t["faq"]) + '</h2><div class="faq">' + "".join("<details><summary>" + e(q) + "</summary><p>" + e(ans) + "</p></details>" for q, ans in a["faq"]) + "</div>",
        '        <h2 class="gd-h2">' + e(t["tools"]) + '</h2><div class="grid grid-3 gd-tools">' + "".join(
            '<a class="card link-card" href="' + h + '"><div class="icon-badge c-cyan"><i data-icon="' + ic + '"></i></div><div><h4>' + e(n) + '</h4><p>' + e(d) + "</p></div></a>" for h, ic, n, d in t["t"]) + "</div>",
        '        <h2 class="gd-h2">' + e(t["more_answers"]) + '</h2><div class="grid grid-2 gd-rel">' + "".join(
            '<a class="card gd-card" href="' + answer_fname(x) + '"><span class="tag">' + e(x["tag"]) + "</span><h3>" + e(x["h1"]) + "</h3></a>" for x in others) + "</div>",
        '        <p class="gd-meta" style="margin-top:20px"><i data-icon="listCheck"></i><a href="scam-guides.html">' + e("See all scam guides") + "</a></p>",
        "      </div>", "    </section>", "  </main>",
    ]
    return head(lang, a["title"], a["desc"], url, {"switch": t["other_hub"]}, ld) + "\n" + "\n".join(body) + "\n" + foot(lang)


def hub_page(lang, guides):
    t = TXT[lang]
    hub_file = "scam-guides.html" if lang == "en" else "guide-truffe.html"
    url = BASE + ("" if lang == "en" else "it/") + hub_file
    en_url, it_url = BASE + "scam-guides.html", BASE + "it/guide-truffe.html"
    alts = {"switch": t["other_hub"], "hreflang": [("en", en_url), ("it", it_url), ("x-default", en_url)]}
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": t["hub_title"], "description": t["hub_desc"], "inLanguage": lang, "url": url,
          "hasPart": [{"@type": "Article", "headline": g["h1"], "url": url_of(g, lang)} for g in guides]}
    cards = "".join('<a class="card gd-card" href="' + fname(g, lang) + '"><span class="tag">' + e(g["tag"]) + "</span><h3>" + e(g["h1"]) + "</h3><p>" + e(g["desc"]) +
                    '</p><span class="go">' + e(t["read"]) + ' <i data-icon="arrow"></i></span></a>' for g in guides)
    body = ["<body>", '  <header id="site-header"></header>', "  <main>",
            '    <section class="page-hero">', '      <div class="container">',
            '        <span class="eyebrow"><i data-icon="alert"></i>' + e(t["hub"]) + "</span>",
            "        <h1>" + e(t["hub_h1a"]) + ' <span class="grad">' + e(t["hub_h1b"]) + "</span></h1>",
            '        <p class="lead">' + e(t["hub_lead"]) + "</p>",
            '        <p class="gd-meta"><i data-icon="globe"></i><a href="' + t["other_hub"] + '">' + e(t["other"]) + "</a></p>",
            "      </div>", "    </section>",
            *(('    <section style="padding-top:10px">', '      <div class="container"><h2 class="gd-h2" style="margin-top:0">' + e(t["answers"]) + '</h2><p class="muted" style="margin:-6px 0 14px">' + e(t["answers_lead"]) + '</p><div class="grid grid-3 gd-hub">' + "".join(
                '<a class="card gd-card" href="' + answer_fname(a) + '"><span class="tag">' + e(a["tag"]) + "</span><h3>" + e(a["h1"]) + "</h3><p>" + e(a["short"]) + '</p><span class="go">' + e(t["read"]) + ' <i data-icon="arrow"></i></span></a>' for a in answers_en.ANSWERS) + "</div>",
              "      </div>", "    </section>") if lang == "en" else ()),
            '    <section style="padding-top:10px">', '      <div class="container">' + ('<h2 class="gd-h2" style="margin-top:0">' + e(t["hub"]) + "</h2>" if lang == "en" else "") + '<div class="grid grid-3 gd-hub">' + cards + "</div></div>", "    </section>",
            "  </main>"]
    return head(lang, t["hub_title"], t["hub_desc"], url, alts, ld) + "\n" + "\n".join(body) + "\n" + foot(lang)


def build_guides():
    urls = []
    for lang, mod in (("en", guides_en), ("it", guides_it)):
        guides = mod.GUIDES
        folder = ROOT if lang == "en" else os.path.join(ROOT, "it")
        for g in guides:
            open(os.path.join(folder, fname(g, lang)), "w", encoding="utf-8").write(guide_page(g, lang, guides))
            urls.append(url_of(g, lang))
        if lang == "en":
            for a in answers_en.ANSWERS:
                open(os.path.join(ROOT, answer_fname(a)), "w", encoding="utf-8").write(answer_page(a, answers_en.ANSWERS))
                urls.append(BASE + answer_fname(a))
        hub = "scam-guides.html" if lang == "en" else "guide-truffe.html"
        open(os.path.join(folder, hub), "w", encoding="utf-8").write(hub_page(lang, guides))
    lst = {lang: [{"f": fname(g, lang), "t": g["h1"], "tag": g["tag"]} for g in mod.GUIDES] for lang, mod in (("en", guides_en), ("it", guides_it))}
    open(os.path.join(ROOT, "assets", "js", "guides-list.js"), "w", encoding="utf-8").write(
        "/* Generated by tools/guides.py. Do not edit by hand. */\nwindow.SCAM_GUIDES = " + json.dumps(lst, ensure_ascii=False) + ";\n")
    print("Built", len(guides_en.GUIDES), "English and", len(guides_it.GUIDES), "Italian scam guides, and", len(answers_en.ANSWERS), "quick answer pages")
    return urls


if __name__ == "__main__":
    build_guides()
