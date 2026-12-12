#!/usr/bin/env python3
"""Collect recent data breaches that affect ordinary people and write assets/js/breaches.js.

Source: the public Have I Been Pwned breach list (no key needed). We keep only verified,
real breaches from the last 18 months, trim them to the few fields the page shows, and
work out one clear action from what actually leaked. Run by .github/workflows/breaches.yml
every morning, and by hand with: python3 tools/breaches.py
"""
import datetime as dt
import json
import os
import sys
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "https://haveibeenpwned.com/api/v3/breaches"
UA = "ExposedYet-breach-collector"
MONTHS = 18          # how far back counts as news
MAX_ITEMS = 60       # keep the file small enough for a phone
MIN_ACCOUNTS = 1000  # below this it is not really public news

# what leaked, as short codes the page turns into plain English in either language
KINDS = {
    "Email addresses": "email", "Passwords": "password", "Password hints": "password",
    "Historical passwords": "password", "Auth tokens": "password", "Security questions and answers": "security",
    "Names": "name", "Usernames": "user", "Phone numbers": "phone", "Physical addresses": "address",
    "Dates of birth": "dob", "Credit cards": "card", "Partial credit card data": "card",
    "Bank account numbers": "card", "Payment histories": "card", "Government issued IDs": "gov",
    "Passport numbers": "gov", "Driver's licenses": "gov", "Social security numbers": "gov",
    "Tax records": "gov", "IP addresses": "ip", "Geographic locations": "location",
    "Social media profiles": "social", "Job titles": "job", "Employers": "job",
    "Genders": "gender", "Health insurance information": "health", "Medical conditions": "health",
}
# the one thing worth doing, most urgent first
ACTIONS = ["card", "gov", "password", "phone", "health", "address", "email"]

# which tab an item shows under, worked out from the website address
TLDS = {"au": "AU", "uk": "UK", "it": "IT", "us": "US"}


def bucket(domain):
    d = (domain or "").lower().strip().rstrip(".")
    if not d or "." not in d:
        return "GLOBAL"
    last = d.rsplit(".", 1)[-1]
    return TLDS.get(last, "GLOBAL")


def fetch():
    req = urllib.request.Request(URL, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def pick(raw):
    cutoff = dt.date.today() - dt.timedelta(days=MONTHS * 31)
    out = []
    for b in raw:
        if not b.get("IsVerified") or b.get("IsFabricated") or b.get("IsRetired") or b.get("IsSpamList"):
            continue
        if (b.get("PwnCount") or 0) < MIN_ACCOUNTS:
            continue
        added = (b.get("AddedDate") or "")[:10]
        if not added:
            continue
        try:
            if dt.date.fromisoformat(added) < cutoff:
                continue
        except ValueError:
            continue
        kinds, seen = [], set()
        for c in b.get("DataClasses") or []:
            k = KINDS.get(c)
            if k and k not in seen:
                seen.add(k)
                kinds.append(k)
        action = next((a for a in ACTIONS if a in seen), "none")
        out.append({
            "d": added,
            "b": (b.get("BreachDate") or "")[:10],
            "t": b.get("Title") or b.get("Name") or "",
            "w": (b.get("Domain") or "").lower(),
            "c": bucket(b.get("Domain")),
            "n": int(b.get("PwnCount") or 0),
            "k": kinds,
            "a": action,
            "s": bool(b.get("IsSensitive")),
            "m": bool(b.get("IsMalware")),
        })
    out.sort(key=lambda x: (x["d"], x["n"]), reverse=True)
    return out[:MAX_ITEMS]


def write(items):
    head = ("/* Recent data breaches, collected from the public Have I Been Pwned breach list.\n"
            "   Written by tools/breaches.py. Do not edit by hand: the daily job overwrites it. */\n")
    body = ("window.BREACHES = {\n"
            '  generated: "' + dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") + '",\n'
            "  items: [\n" +
            "".join("    " + json.dumps(i, separators=(",", ":"), ensure_ascii=False) + ",\n" for i in items) +
            "  ]\n};\n")
    path = os.path.join(ROOT, "assets", "js", "breaches.js")
    open(path, "w", encoding="utf-8").write(head + body)
    return path


def main():
    try:
        raw = fetch()
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError) as e:
        print("could not reach the breach list:", e, file=sys.stderr)
        return 1
    items = pick(raw)
    if not items:
        print("nothing recent enough to publish, leaving the file alone", file=sys.stderr)
        return 1
    path = write(items)
    by = {}
    for i in items:
        by[i["c"]] = by.get(i["c"], 0) + 1
    print("wrote", len(items), "breaches to", os.path.relpath(path, ROOT), "|", by)
    return 0


if __name__ == "__main__":
    sys.exit(main())
