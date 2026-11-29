# ExposedYet

Free cybersecurity tools and guides. A fully static website: no server, no database, no cost to host.

## Pages
- `index.html`: live "what websites can see about you" scan (IP, location map, ISP, VPN hint, WebRTC leak, device fingerprint)
- `passwords.html`: password and passphrase generator, crack time tester (zxcvbn), leaked password check (Have I Been Pwned, k-anonymity)
- `link-checker.html`: scam link checker (lookalike brands, risky domains, domain age via RDAP, Cloudflare malware DNS)
- `phishing.html`: interactive phishing email anatomy, scam or legit quiz, what to do if you clicked
- `footprint.html`: email breach checkers, "search yourself" tool, data removal services
- `checklist.html`: security checklist with score saved in the browser
- `privacy.html`: privacy policy and disclaimer

## Run locally
    python3 -m http.server 8000
Then open http://localhost:8000

## Free services used (called from the visitor's browser)
ipwho.is / ipapi.co / geojs.io (IP location), CARTO + OpenStreetMap (map tiles),
api.pwnedpasswords.com (breach check), cloudflare-dns.com (DNS), rdap.org (domain age), Google Fonts.

## Hosting
Works on GitHub Pages, Cloudflare Pages or Netlify for free. No build step.
