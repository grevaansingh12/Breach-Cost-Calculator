# Breach Cost Forecast

**What does breach risk cost a company each year, and which security controls pay for themselves?**

A FAIR-lite Monte Carlo calculator that turns cyber risk into dollars for a fictional mid-size regional fintech, Harborline Financial. It estimates the yearly chance of a material breach, the expected loss and the bad-year loss (1-in-10, 1-in-20), then prices each security control like an investment: risk removed, net benefit and return on security investment (ROSI). It ends with a one-page brief written for a CFO.

Built by **Grevaan Singh** (Finance & Technology, Bentley University; Cybersecurity minor) as a portfolio project for security, GRC and finance analyst roles.

## What it does

- **Forecast sentence:** "There is a 25% chance Harborline has a material breach this year…", with live figures.
- **Loss exceedance curve:** for every dollar amount, the share of years that lose more. The 1-in-10 and 1-in-20 year lines are marked. Hover or use the arrow keys to read it.
- **Gap band:** the shaded area between the "now" and "with controls" curves equals the expected yearly loss the controls remove. (The area under an exceedance curve is the expected value.)
- **Control ranking:** each control is simulated on its own and ranked by net benefit. The plan total shows why controls together remove less than the sum of their parts.
- **Editable assumptions:** breach rate and cost per breach (low / most likely / high), IBM 2026 benchmark presets, every control's cost and effect, plus trial count and random seed.
- **CFO brief:** a one-page Letter summary at `#brief`, ready to print or save as PDF.

## Method

Each of 10,000 simulated years:

1. Draw the year's breach rate λ from a PERT(low, most likely, high) distribution.
2. Draw the number of breaches N ~ Poisson(λ).
3. Draw a cost for each breach from a second PERT distribution, and sum them.

Controls scale the rate (`λ × Π(1 − breaches prevented)`) and/or the cost per breach (`cost × Π(1 − cost cut)`).

**Common random numbers:** every scenario reuses the same random draws for the same simulated year, and the Poisson count uses inverse-transform sampling. A control can only remove breaches, never add them, so ROI differences come from the control rather than from sampling noise. Results are reproducible from the seed.

`ROSI = (risk removed − annual cost) ÷ annual cost`

The engine is one commented file: [`src/model/simulate.ts`](src/model/simulate.ts). Defaults and their rationale: [`src/model/defaults.ts`](src/model/defaults.ts).

**Check:** with the defaults, simulated expected loss is $2.16M against a closed-form E[λ] × E[cost] of $2.10M.

## Data

| Figure | Value | Source |
|---|---|---|
| Global average cost of a breach | $4.99M (record, +12%) | IBM Cost of a Data Breach Report 2026 |
| U.S. average | $11.5M | IBM 2026 (via eSecurity Planet summary) |
| Financial services average (default "most likely") | $6.3M | IBM 2026 |
| Savings with extensive security AI & automation | $1.93M per breach | IBM 2026 |

Everything else is a labeled assumption for a fictional company: the breach rate, the low and high costs, and each control's price and effect. No reliable published figures exist for control effect sizes. That's said on the page, and every one of them is editable.

## Security & privacy

- Runs entirely in the browser: no backend, no API keys, no accounts, no storage, no network calls.
- **Strict Content Security Policy** (`default-src 'none'`, `connect-src 'none'`, no inline styles) with **Trusted Types** enforced, so HTML-injection sinks are blocked even if a future change introduced one.
- **Hardened deploy pipeline:** actions pinned to commit SHAs, least-privilege job permissions, npm install scripts disabled, a dependency-audit gate, and Dependabot.
- Threat model, review findings and the one accepted risk (framing, which GitHub Pages can't block) are in [SECURITY.md](SECURITY.md).

## Accessibility

WCAG 2.2 AA target: zero axe-core violations at 1440px and 390px; the chart is fully keyboard-readable with a screen-reader live readout and a table view; the series colors pass a color-vision-deficiency check; reduced motion is respected; layouts tested at 1440, 1280, 1024, 768 and 390px.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # static site in dist/
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. Enable it once in the repo under **Settings → Pages → Source: GitHub Actions**.

## Limits

A model of material breaches only. Control effects are assumed constant and independent. No discounting, insurance or separate regulatory fines. Not financial, insurance or legal advice.

## Roadmap

- Marginal ROI (each control's value given the others already in the plan)
- Insurance layer: retention and limit, and what a cyber policy is worth
- Import a risk register from app #5 (Risk Register + Heat Map)
- CSV export of the simulated years

## Talking points

- **Why a range and not one number?** A CFO plans for a bad year, not an average one. The median year here has no breach at all.
- **Why PERT + Poisson?** PERT fits three-point expert estimates (the FAIR convention); Poisson models how many independent events land in a year.
- **Why common random numbers?** Without them, two runs differ by noise, and a weak control can look valuable by luck.
- **Tie-in:** the same three-point estimating and Monte Carlo thinking used in independent cost evaluation.
