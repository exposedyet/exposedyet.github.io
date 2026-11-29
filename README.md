# ExposedYet?

Free cybersecurity tools and plain English guides. A fully static website: no server, no database, no cost to host. Live at https://exposedyet.github.io

## Pages
- `index.html`: live scan of what websites see (IP, map, provider, hostname, VPN hint, WebRTC leak, blocker check, device details), privacy exposure score with fixes, browser fingerprint demo, FAQ
- `passwords.html`: password, passphrase and PIN generator; crack time tester (zxcvbn) with 5 attack types; colour crack time table; leaked password check (Have I Been Pwned, k-anonymity)
- `link-checker.html`: Scam Checker with 4 tabs
  - Link: lookalike brands, fake letters (punycode homographs), redirects, government domains, domain age (RDAP), Cloudflare malware DNS
  - Message: highlights scam wording in texts and emails and scores every link
  - QR code: camera or photo scan (jsQR), shows the destination without opening it
  - Email headers: SPF, DKIM, DMARC, display name tricks, Reply-To, delivery route; plus a domain spoofing check (SPF and DMARC records)
- `phishing.html`: interactive phishing email, biggest scams with real figures, shuffled quiz, emergency steps, where to report by country (auto detected)
- `footprint.html`: email breach checkers, company breach search (Have I Been Pwned breach list), "search yourself" tool, data removal services
- `checklist.html`: security checklist with score saved in the browser
- `glossary.html`: 50 security terms in plain English
- `about.html`, `privacy.html`, `404.html`

## Run locally
    python3 -m http.server 8000
Then open http://localhost:8000

## Free services used (called from the visitor's browser)
ipwho.is / ipapi.co / geojs.io (IP location), OpenStreetMap (map tiles), flagcdn.com (flags),
api.pwnedpasswords.com and haveibeenpwned.com (breach data), cloudflare-dns.com (DNS), rdap.org (domain age), Google Fonts.

## Security and app features
Content Security Policy on every page, security.txt, no inline scripts, no cookies or trackers.
Installable as an app (manifest + network first service worker for offline use).

## Updating
When CSS or JS changes, bump the `?v=` number in the HTML files and the `CACHE` name in `sw.js` so browsers fetch the new files.
