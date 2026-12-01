# Security

## Reporting a vulnerability

Please report security issues privately through **GitHub → Security → Report a vulnerability** on this repository, not in public issues. I aim to acknowledge reports within 5 days. This is a personal portfolio project with no bug bounty.

## Threat model

Breach Cost Forecast is a static, single-page app served from GitHub Pages.

| Property | Status |
|---|---|
| Backend, database, accounts | None |
| Secrets or API keys | None, in the code or in CI |
| Network calls at runtime | None (`connect-src 'none'`) |
| Data stored | None: no cookies, localStorage or analytics |
| Untrusted input | Only what a visitor types into their own browser tab |

Because nothing is stored or sent, the realistic threats are (1) tampering with the code before it reaches visitors (supply chain and CI), (2) script injection in the browser, and (3) abuse of the page by other sites (framing).

## Security review: December 1, 2026

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | The build job had `pages: write` and `id-token: write`, so a compromised npm package running during `npm ci` could have deployed its own site | Medium | **Fixed**: permissions default to none; build is read-only; only the deploy job can deploy |
| 2 | GitHub Actions referenced by movable tags (`@v4`) | Medium | **Fixed**: pinned to full commit SHAs, kept current by Dependabot |
| 3 | npm install scripts ran in CI | Low | **Fixed**: `npm ci --ignore-scripts`; the build doesn't need them |
| 4 | CSP allowed inline styles and `data:` fonts, with `default-src 'self'` | Low | **Fixed**: `default-src 'none'` with an explicit allowlist; no `'unsafe-inline'` |
| 5 | No defense if a future change introduced an HTML-injection sink | Low | **Fixed**: Trusted Types enforced (`require-trusted-types-for 'script'; trusted-types 'none'`), so `innerHTML`-style sinks throw |
| 6 | Very large inputs (e.g. 50 breaches/yr × 50,000 years) could freeze the tab | Low (self-inflicted only) | **Fixed**: breach rate capped at 20/yr, trials at 50,000; limits enforced in the engine as well as the UI |
| 7 | Checkout left a GitHub token in the CI workspace | Low | **Fixed**: `persist-credentials: false` |
| 8 | No automated dependency monitoring | Info | **Fixed**: Dependabot (weekly, 7-day cooldown on new releases) plus `npm audit` gate in CI |
| 9 | Clickjacking: the page can be framed by other sites | Low | **Accepted**: see below |
| 10 | `.gitignore` didn't exclude `.env` files | Info | **Fixed** |

**Verified after the fixes:** zero CSP violations in normal use; a `<script>`/`onerror` payload typed into a control name renders as text; `innerHTML` and outside `fetch` calls are blocked; no request leaves the page's origin; `npm audit` reports 0 vulnerabilities; accessibility checks still pass.

### Accepted risk: framing (clickjacking)

GitHub Pages can't send custom HTTP headers, and the CSP `frame-ancestors` directive is ignored in a `<meta>` tag, so the page can't forbid other sites from embedding it. The impact is low: the page has no login, no stored data and no actions with side effects, so there's nothing to trick a visitor into doing. A JavaScript frame-buster was rejected because it would also break legitimate embeds (the portfolio site and previews).

**If the site moves to a host that supports headers** (Cloudflare Pages, Netlify or Vercel), add:

```
/*
  Content-Security-Policy: frame-ancestors 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## Repository settings (owner checklist)

These can only be changed by the repository owner in GitHub settings:

- [ ] **Settings → Code security:** enable Dependabot alerts, Dependabot security updates, secret scanning, push protection and private vulnerability reporting
- [ ] **Settings → Actions → General:** "Require actions to be pinned to a full-length commit SHA"; workflow permissions set to "Read repository contents"
- [ ] **Settings → Rules → Rulesets:** protect `main` (block force pushes and deletion)
- [ ] **Settings → Environments → github-pages:** deployment branches limited to `main`
