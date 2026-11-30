# COMP177 Final Project

An interactive NHTSA recall explorer for COMP177, intended for vehicle owners, buyers, and dealers.

## Project structure

```text
.
├── index.html              # Web app entry point
├── src/
│   ├── css/styles.css      # App styles
│   └── js/
│       ├── main.js         # App initialization
│       └── components/     # Visualization components
├── assets/images/         # Images and other visual assets
├── data/
│   ├── raw/               # Original source data
│   └── processed/         # Browser-ready data
├── scripts/               # Reproducible data preparation
├── docs/
│   └── design/            # Sketches and interaction designs
├── submission/
│   └── video/             # Video script and recording notes
├── FinalProject.pdf       # Assignment requirements
└── plan.md                # Milestones and deliverable checklist
```

## Run locally

From the project root, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No build step or dependencies are required for this starter.

## Project details

- Intended audience: vehicle owners, buyers, and dealers.
- Questions: manufacturer/model-description recall search; lowest reported completion rates; component recall trends; explicit safety advisories.
- Dataset: `data/raw/export.csv`, an NHTSA recall export covering 1966 through October 29, 2026 (partial year).
- Live demo: TBD
- Video: TBD

See [plan.md](plan.md) for the implementation and submission checklist.

## Explore the four questions

- **Find recalls (Q1):** choose a manufacturer, enter model/description keywords, and select a product type. A yearly bar chart shows matching campaigns; select a year to narrow the results. Results are paginated, with eight campaigns per page. Select a campaign to read its details and open the official NHTSA link. Text search does not confirm VIN eligibility.
- **Completion (Q2):** the same selections update a lowest-10/20 reported completion-rate dot ranking. Select a row for details. Missing and invalid rates are counted separately and excluded from the ranking; 0% is valid. Use Clear year selection or Reset filters to broaden the results.
- **Trends (Q3):** Weiwei's existing year slider/playback, component lines, and bubbles retain their original behavior.
- **Advisories (Q4):** Weiwei's existing advisory selector and component/year heatmap retain their original behavior.

The Q1/Q2 filters apply to those two sections; Q3/Q4 currently retain their independent controls. All four are in the same page and share its typography, colors, and content width. Q1/Q2 and Q4 reuse a single CSV request.

Q1/Q2 logic lives in `src/js/recall-explorer.js`, alongside the existing `src/js/main.js`; styles stay in `src/css/styles.css`. No framework or build step was added. Internet access is needed for the existing D3 CDN and web fonts.

Regenerate data with:

```sh
python3 scripts/prepare_recalls.py data/raw/export.csv --out data/processed
```
