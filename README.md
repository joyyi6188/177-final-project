# AutoRecall Explorer

An interactive COMP 177 visualization of NHTSA recall campaigns. It helps vehicle owners and prospective buyers explore recall reports by model text, model year, report year, and component. It is a research and discovery tool—not a VIN-eligibility checker.

## Run locally

This is a static site with no install or build step. From the project root, start a local server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Serving the files over HTTP is required because the app loads CSV data in the browser. An internet connection is also needed for the D3 CDN and web fonts.

## Data

The source file, [`data/raw/export.csv`](data/raw/export.csv), is an NHTSA recall export with one row per recall campaign. The prepared dataset contains **30,428 campaigns**, reported from **1966-01-19 through 2026-10-29**. 2026 is partial and should not be compared as a complete year.

The preprocessing script preserves every source row and produces browser-ready files in `data/processed/`. Key interpretation notes:

- A campaign is not an individual vehicle; potentially affected-vehicle counts may overlap across campaigns.
- Completion rates are campaign-level reported remedy-completion rates, not a repair-status result for a specific vehicle. Missing and invalid rates are shown as such.
- Component groups are project-defined convenience categories; the original component value is retained in the prepared data.
- “Do Not Drive” and “Park Outside” labels reflect flags in the export. Their absence does not indicate safety.

See [`data/processed/README.md`](data/processed/README.md) for field-level documentation, processing rules, validation totals, and additional limitations.

## Regenerate prepared data

The project uses only Python’s standard library for preprocessing:

```sh
python3 scripts/prepare_recalls.py data/raw/export.csv --out data/processed
```

This command never overwrites the source export. Review the generated `quality_report.json` after replacing the input data.

## Project layout

```text
.
├── index.html                   # Static application entry point
├── src/
│   ├── css/styles.css            # Responsive styles and visualization design
│   └── js/
│       ├── main.js               # Component-trend visualization
│       └── recall-explorer.js    # Search, vehicle timeline, and detail dialog
├── data/
│   ├── raw/export.csv            # Original NHTSA export
│   └── processed/                # Generated CSVs and quality report
├── scripts/prepare_recalls.py    # Reproducible preprocessing
├── docs/design/                  # Design notes and sketches
└── FinalProject.pdf              # Course assignment brief
```

## Technology

Vanilla HTML, CSS, and JavaScript with [D3.js](https://d3js.org/) v7. No framework, package manager, or build pipeline is required.
