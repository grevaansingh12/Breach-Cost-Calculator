# Surface brief: calculator app (index.html)

Scope: the single-page calculator app plus its print-only CFO brief. Visitor mode: **Operate** (the methodology section inside it is Read).
Audience/job: hiring managers testing whether the model is defensible; recruiters skimming; in-story, a risk analyst preparing a budget ask for the CFO.
Action: change assumptions, toggle controls, read the ranking, print the brief.
Constraints: static, no network, all assumptions visible, every chart has a text equivalent.

## Direction contract

THESIS: Breach risk read like a weather forecast: a probability of a bad year, not a single scary number. Refuses the category default of a dark KPI-card dashboard with a gauge.

OWN-WORLD: Cool chart-paper ground, graphite ink, a deep storm-teal header band and primary actions. Loss is warm (amber band to oxblood line); controls are cool (teal line). Public Sans throughout, tabular figures, hairline rules, compact density.

STORY: The visitor learns the yearly chance of a material breach and the bad-year cost, believes it because every input is editable and cited, toggles controls to see which pay for themselves, then prints the CFO brief.

FIRST VIEWPORT: Teal header (name, fictional company, Print brief). Below, full width, the forecast sentence at ~30px with live figures, then a return-period strip (typical / expected / 1-in-10 / 1-in-20, before → after). Then two columns: assumptions panel (left, 340px) and the loss exceedance curve (right). Primary action: Print CFO brief, top right.

FORM: Forecast desk, option 1 of 3 presented; seed: none (unavailable). Launcher did not run, so the direction was derived and chosen through the question tool.

Signature move: the exceedance curve read as a forecast, with 1-in-10 and 1-in-20 reference lines and a crosshair that reads "a loss above $X happens in about 1 year in N".

Motion grammar: figures tween on change (~250ms); the after-controls curve morphs when controls toggle; nothing orchestrated on load.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
