# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript, built as a fully static site. No backend, no API keys, no third-party requests at runtime (fonts are self-hosted). Deploys from GitHub to any static host (GitHub Pages or Vercel); a live preview is published as a Claude artifact. Chosen by Grevaan on 2026-11-26 over a Lovable build, to save Lovable credits.

## Users

**Primary: hiring managers evaluating Grevaan.** Security, GRC and finance team leads who open the app from his portfolio to judge whether he thinks like an analyst. They try the inputs, read the method, and check that the numbers are defensible.

**Secondary: recruiters skimming.** In under a minute they need to see what the tool answers and that it works.

**In-story user:** a risk analyst at a fictional mid-size regional fintech preparing a security budget request for the CFO. The app is framed around that job: turn breach risk into dollars, then price each security control like an investment.

## Product Purpose

Estimate a company's expected yearly loss from data breaches with a FAIR-lite Monte Carlo simulation, then show the return on investment of adding security controls (MFA, endpoint detection, security automation, and others). Success: a visitor can change any assumption, see the loss range and control ROI update immediately, understand why, and print a one-page brief a CFO could read.

## Positioning

Most breach calculators multiply a benchmark by a record count and print one number. This one treats loss as a probability distribution (frequency × magnitude, 10,000 simulated years), reports the range a finance reader actually plans against (median, 1-in-10 and 1-in-20 year losses), and ranks controls by net benefit using paired simulations so the ROI comes from the control, not from random noise. It is the cost-estimating discipline of an Independent Cost Evaluation team applied to cyber risk.

## Operating Context

- Opened from Grevaan's portfolio site and from the GitHub README; often on a laptop, sometimes on a phone.
- Visitors spend one to five minutes. They change a few inputs, toggle controls, read the method.
- The CFO brief is printed or saved as PDF from the browser.
- Interview use: Grevaan walks through the model live.

## Capabilities and Constraints

- Default scenario: a fictional mid-size regional fintech, pre-filled and editable. Every input is editable; a reset restores defaults.
- Inputs: breach frequency per year (min / most likely / max), loss per breach (min / most likely / max), and a control list where each control has an annual cost, a frequency reduction % and a loss reduction %. Controls can be toggled on and off and edited.
- Model: PERT distributions for frequency rate and loss per event, Poisson event counts, 10,000 simulated years, seeded random numbers so results are reproducible, common random numbers across before/after runs.
- Outputs: expected annual loss, median, 1-in-10 and 1-in-20 year loss, chance of at least one breach per year, loss exceedance curve before vs. after controls, control ranking (annual cost, risk reduced, net benefit, ROSI %).
- CFO-ready brief: a printable one-page summary with methodology, for a non-technical executive.
- Runs entirely in the browser; stores nothing; makes no network calls.
- Not a commercial product, not insurance or financial advice. Must say so.

## Brand Commitments

Inherited from the portfolio site's PRODUCT.md (Grevaan's personal brand): Confident · Cinematic · Credible. Anti-references: stiff corporate bank (stock photos, navy boxes, conservative layouts with no personality) and hacker cliché (green-on-black terminal text, code rain, hooded figures, padlock icons). The cyber identity comes from the substance, not costume. Author credit: "Built by Grevaan Singh".

## Evidence on Hand

Benchmarks from IBM's Cost of a Data Breach Report 2026 (verified 2026-11-26):
- Global average cost of a breach: $4.99M, a record, up 12% year over year.
- U.S. average: $11.5M.
- Financial services average: $6.3M.
- Extensive use of security AI and automation saved $1.93M per breach on average.
- Phishing remained the most common initial attack vector.

Sources: https://www.ibm.com/reports/data-breach, IBM newsroom release of 2026-07-29, eSecurity Planet summary of 2026-07-30.

Absences that must not be fabricated: no real company data, no real customer, no published control-effectiveness percentages. Control effect sizes and the fictional company's frequency and loss ranges are labeled assumptions, editable, with a stated rationale.

## Product Principles

1. **Ranges, not a single number.** Every headline figure sits beside its spread; the exceedance curve is the main exhibit.
2. **Every assumption is visible and editable.** Nothing hidden in code that a reviewer can't see on screen.
3. **Speak CFO.** Plain-English labels first (expected yearly loss, a bad year), FAIR and actuarial terms one step away.
4. **Honest about sources.** Benchmarks cited with dates; assumptions labeled as assumptions.
5. **Private by design.** No network calls, no storage, no tracking. Say so on the page.

## Accessibility & Inclusion

WCAG 2.2 AA. Every chart has a text equivalent (table or summary sentence). Never rely on color alone for before/after. Full keyboard operation. Respect `prefers-reduced-motion`. Works down to 360px wide.
