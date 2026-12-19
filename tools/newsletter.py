#!/usr/bin/env python3
"""ExposedYet weekly New Attacks email and RSS feed.

  python3 tools/newsletter.py feed                 writes feed.xml and it/feed.xml from assets/js/news.js
  python3 tools/newsletter.py preview [en|it]      writes the weekly email to /tmp/ey-digest-<lang>.html
  python3 tools/newsletter.py send en --test       sends the weekly email to the test address only
  python3 tools/newsletter.py send en --live       sends the weekly email to the Brevo list for that language

Settings that are not secret live in tools/newsletter.json. The Brevo API key is never stored here:
the session's network proxy adds it to requests for api.brevo.com.
"""
import datetime as dt
import html
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from email.utils import format_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://exposedyet.com/"
CONF = json.load(open(os.path.join(ROOT, "tools", "newsletter.json"), encoding="utf-8"))
SYDNEY = dt.timezone(dt.timedelta(hours=11))  # AEDT; close enough for a weekly window

T = {
    "en": {
        "country": {"AU": "Australia", "UK": "UK", "US": "USA", "IT": "Italy", "EU": "Europe", "WW": "Worldwide"},
        "kind": {"breach": "Data breach", "attack": "Cyber attack", "outage": "Outage"},
        "feed_title": "ExposedYet New Attacks",
        "feed_desc": "Serious cyber attacks and data breaches, newest first, with what to do about each one.",
        "subject": "New Attacks this week: {names}",
        "more": "{names} and {n} more",
        "preview": "{n} serious cyber attacks and data breaches this week, and what to do about each one.",
        "head": "New Attacks",
        "week": "The week to {date}",
        "intro": "The serious cyber attacks and data breaches that became public this week, Australia first. For each one: what happened, who is affected and what to do.",
        "who": "Who is affected",
        "also": "Also this week ({n} more)",
        "todo": "What to do",
        "src": "Source",
        "un": "Some figures here come only from the attackers or from unnamed sources, and are not confirmed.",
        "cta_t": "Was your email in a breach?",
        "cta_b": "Check it free in 10 seconds",
        "all": "See every attack on the website",
        "foot": "You get this email because you signed up for New Attacks at exposedyet.com.",
        "unsub": "Unsubscribe",
        "page": "scams.html",
    },
    "it": {
        "country": {"AU": "Australia", "UK": "Regno Unito", "US": "USA", "IT": "Italia", "EU": "Europa", "WW": "Mondo"},
        "kind": {"breach": "Violazione di dati", "attack": "Attacco informatico", "outage": "Disservizio"},
        "feed_title": "ExposedYet New Attacks",
        "feed_desc": "Gli attacchi informatici e le violazioni di dati più gravi, dal più recente, con cosa fare per ciascuno.",
        "subject": "New Attacks della settimana: {names}",
        "more": "{names} e altri {n}",
        "preview": "{n} attacchi informatici e violazioni di dati gravi questa settimana, e cosa fare per ciascuno.",
        "head": "New Attacks",
        "week": "La settimana fino al {date}",
        "intro": "Gli attacchi informatici e le violazioni di dati gravi resi pubblici questa settimana, prima l'Australia. Per ciascuno: cosa è successo, chi è coinvolto e cosa fare.",
        "who": "Chi è coinvolto",
        "also": "Sempre questa settimana (altri {n})",
        "todo": "Cosa fare",
        "src": "Fonte",
        "un": "Alcuni numeri qui vengono solo dagli attaccanti o da fonti anonime e non sono confermati.",
        "cta_t": "La tua email è finita in una violazione?",
        "cta_b": "Controlla gratis in 10 secondi",
        "all": "Vedi tutti gli attacchi sul sito",
        "foot": "Ricevi questa email perché ti sei iscritto a New Attacks su exposedyet.com.",
        "unsub": "Annulla l'iscrizione",
        "page": "it/scams.html",
    },
}
MONTHS_IT = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"]


def load_news():
    js = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.NEWS))"
    out = subprocess.run(["node", "-e", js, os.path.join(ROOT, "assets", "js", "news.js")], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def nice_date(d, lang):
    x = dt.date.fromisoformat(d)
    return f"{x.day} {MONTHS_IT[x.month - 1]} {x.year}" if lang == "it" else x.strftime("%-d %B %Y")


def text(item, lang):
    return item.get(lang) or item["en"]


# ---------- RSS ----------
def feed():
    news = load_news()
    for lang, path in (("en", "feed.xml"), ("it", os.path.join("it", "feed.xml"))):
        t = T[lang]
        e = lambda s: html.escape(str(s), quote=False)
        rows = []
        for it in news["items"][:60]:
            x = text(it, lang)
            when = dt.datetime.fromisoformat(it["d"] + "T09:00:00").replace(tzinfo=SYDNEY)
            body = f"<p>{e(x['s'])}</p><p><b>{e(t['who'])}:</b> {e(x['who'])}</p><p><b>{e(t['todo'])}:</b> {e(x['todo'])}</p>"
            if it.get("un"):
                body += f"<p><i>{e(t['un'])}</i></p>"
            body += f'<p>{e(t["src"])}: <a href="{e(it["u"])}">{e(it["src"])}</a></p>'
            rows.append(
                "  <item>\n"
                f"    <title>{e(t['country'].get(it['c'], it['c']))}: {e(x['t'])}</title>\n"
                f"    <link>{e(it['u'])}</link>\n"
                f"    <guid isPermaLink=\"false\">ey-{e(it['d'])}-{e(it['org'])}</guid>\n"
                f"    <pubDate>{format_datetime(when)}</pubDate>\n"
                f"    <category>{e(t['kind'].get(it['k'], it['k']))}</category>\n"
                f"    <description>{e(body)}</description>\n"
                "  </item>")
        upd = dt.datetime.fromisoformat(news["updated"] + "T09:00:00").replace(tzinfo=SYDNEY)
        xml = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n'
               f"  <title>{e(t['feed_title'])}</title>\n  <link>{SITE}{t['page']}</link>\n  <description>{e(t['feed_desc'])}</description>\n"
               f"  <language>{'it-it' if lang == 'it' else 'en-au'}</language>\n  <lastBuildDate>{format_datetime(upd)}</lastBuildDate>\n"
               f"  <atom:link href=\"{SITE}{path.replace(os.sep, '/')}\" rel=\"self\" type=\"application/rss+xml\"/>\n"
               + "\n".join(rows) + "\n</channel>\n</rss>\n")
        open(os.path.join(ROOT, path), "w", encoding="utf-8").write(xml)
    print("feed OK", len(news["items"]), "items")


# ---------- weekly email ----------
def week_items(news, days=7):
    today = dt.datetime.now(SYDNEY).date()
    start = (today - dt.timedelta(days=days)).isoformat()
    items = [i for i in news["items"] if i["d"] > start]
    # Australia first, then newest first
    items.sort(key=lambda i: i["d"], reverse=True)
    items.sort(key=lambda i: i["c"] != "AU")
    return today, items


def build_email(lang):
    t = T[lang]
    today, items = week_items(load_news())
    if not items:
        return None
    e = lambda s: html.escape(str(s))
    names = [i["org"].split(" (")[0] for i in items[:2]]
    subj_names = ", ".join(names) if len(items) <= 2 else t["more"].format(names=", ".join(names), n=len(items) - 2)
    subject = t["subject"].format(names=subj_names)
    preview = t["preview"].format(n=len(items))
    blocks = []
    full, rest = items[:10], items[10:]
    for it in full:
        x = text(it, lang)
        tag = f"{t['country'].get(it['c'], it['c'])} · {t['kind'].get(it['k'], it['k'])} · {nice_date(it['d'], lang)}"
        un = f'<p style="margin:10px 0 0;font-size:13px;color:#9a6700"><i>{e(t["un"])}</i></p>' if it.get("un") else ""
        blocks.append(
            '<tr><td style="padding:18px 22px;border-top:1px solid #e5e7eb">'
            f'<p style="margin:0 0 6px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#0e7490;font-weight:700">{e(tag)}</p>'
            f'<h2 style="margin:0 0 8px;font-size:18px;line-height:1.35;color:#0f172a">{e(x["t"])}</h2>'
            f'<p style="margin:0 0 10px;font-size:15px;line-height:1.55;color:#334155">{e(x["s"])}</p>'
            f'<p style="margin:0 0 6px;font-size:14px;line-height:1.5;color:#334155"><b>{e(t["who"])}:</b> {e(x["who"])}</p>'
            f'<p style="margin:0;font-size:14px;line-height:1.5;color:#334155"><b>{e(t["todo"])}:</b> {e(x["todo"])}</p>{un}'
            f'<p style="margin:10px 0 0;font-size:13px"><a href="{e(it["u"])}" style="color:#0e7490">{e(t["src"])}: {e(it["src"])}</a></p>'
            "</td></tr>")
    if rest:
        li = "".join(f'<li style="margin:0 0 7px"><a href="{e(it["u"])}" style="color:#0f172a;text-decoration:none"><b>{e(t["country"].get(it["c"], it["c"]))}</b>: {e(text(it, lang)["t"])}</a></li>' for it in rest)
        blocks.append(f'<tr><td style="padding:18px 22px;border-top:1px solid #e5e7eb"><p style="margin:0 0 10px;font-size:15px;font-weight:700;color:#0f172a">{e(t["also"].format(n=len(rest)))}</p><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.45;color:#334155">{li}</ul></td></tr>')
    home = SITE + ("it/" if lang == "it" else "")
    body = f"""<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(subject)}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">{e(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#050912;padding:22px">
<p style="margin:0;font-size:20px;font-weight:700;color:#ffffff">Exposed<span style="color:#22d3ee">Yet?</span></p>
<p style="margin:12px 0 0;font-size:26px;font-weight:800;color:#ffffff">{e(t["head"])}</p>
<p style="margin:4px 0 0;font-size:14px;color:#94a3b8">{e(t["week"].format(date=nice_date(today.isoformat(), lang)))}</p>
</td></tr>
<tr><td style="padding:18px 22px 6px"><p style="margin:0;font-size:15px;line-height:1.55;color:#334155">{e(t["intro"])}</p></td></tr>
{"".join(blocks)}
<tr><td style="padding:20px 22px;border-top:1px solid #e5e7eb;background:#ecfeff">
<p style="margin:0 0 10px;font-size:16px;font-weight:700;color:#0f172a">{e(t["cta_t"])}</p>
<a href="{home}#check" style="display:inline-block;background:#0e7490;color:#ffffff;text-decoration:none;font-weight:700;padding:11px 18px;border-radius:8px">{e(t["cta_b"])}</a>
<p style="margin:14px 0 0;font-size:14px"><a href="{SITE}{t["page"]}" style="color:#0e7490">{e(t["all"])}</a></p>
</td></tr>
<tr><td style="padding:18px 22px;font-size:12px;line-height:1.5;color:#64748b">
<p style="margin:0 0 6px">{e(t["foot"])}</p>
<p style="margin:0">ExposedYet · <a href="mailto:hello@exposedyet.com" style="color:#64748b">hello@exposedyet.com</a> · <a href="{{{{ unsubscribe }}}}" style="color:#64748b">{e(t["unsub"])}</a></p>
</td></tr></table></td></tr></table></body></html>"""
    return {"subject": subject, "preview": preview, "html": body, "count": len(items), "date": today.isoformat()}


def brevo(path, payload):
    req = urllib.request.Request("https://api.brevo.com/v3/" + path, data=json.dumps(payload).encode(), method="POST",
                                 headers={"content-type": "application/json", "accept": "application/json",
                                          "api-key": os.environ.get("BREVO_API_KEY", "added-by-proxy")})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as err:
        sys.exit(f"Brevo {path}: HTTP {err.code} {err.read().decode(errors='replace')[:400]}")


def send(lang, live):
    list_id = CONF["lists"].get(lang)
    if live and not list_id:
        sys.exit(f"No Brevo list id for {lang} in tools/newsletter.json")
    mail = build_email(lang)
    if not mail:
        print(f"{lang}: nothing new this week, not sent")
        return
    camp = {"name": f"New Attacks {lang.upper()} {mail['date']}" + ("" if live else " TEST"),
            "subject": mail["subject"], "previewText": mail["preview"],
            "sender": CONF["sender"], "replyTo": CONF["sender"]["email"], "htmlContent": mail["html"],
            }
    if live:
        camp["recipients"] = {"listIds": [list_id]}
    cid = brevo("emailCampaigns", camp)["id"]
    if live:
        brevo(f"emailCampaigns/{cid}/sendNow", {})
        print(f"{lang}: sent campaign {cid} with {mail['count']} items: {mail['subject']}")
    else:
        brevo(f"emailCampaigns/{cid}/sendTest", {"emailTo": CONF["test_to"]})
        print(f"{lang}: test campaign {cid} sent to {', '.join(CONF['test_to'])}: {mail['subject']}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "feed":
        feed()
    elif a[0] == "preview":
        lang = a[1] if len(a) > 1 else "en"
        m = build_email(lang)
        if not m:
            print("nothing this week")
        else:
            p = os.path.join(os.environ.get("TMPDIR", "/tmp"), f"ey-digest-{lang}.html")
            open(p, "w", encoding="utf-8").write(m["html"])
            print(m["subject"], "|", m["count"], "items |", p)
    elif a[0] == "send":
        send(a[1], "--live" in a)
    else:
        sys.exit(__doc__)
