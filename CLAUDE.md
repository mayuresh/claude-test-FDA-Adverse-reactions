# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an FDA drug adverse reactions visualization web application. It uses the [FDA Open Data REST API](https://open.fda.gov/) to render an interactive 3-level drill-down chart interface.

## Commands

```bash
npm run dev      # start dev server at http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the production build locally
```

## Assignment Requirements

Three drill-down levels:
1. **Level 1** — Horizontal bar chart of the top 10 adverse reactions to drugs
2. **Level 2** — On clicking a reaction: vertical bar chart of the top 10 drugs causing that reaction
3. **Level 3** — On clicking a drug: pie/donut chart of gender-wise distribution for that reaction+drug pair

## FDA API Endpoints

The relevant FDA drug adverse events API is at:
```
https://api.fda.gov/drug/event.json
```

Key query patterns:
- Top 10 reactions: `?count=patient.reaction.reactionmeddrapt.exact&limit=10`
- Top 10 drugs for a reaction: `?search=patient.reaction.reactionmeddrapt.exact:"<REACTION>"&count=patient.drug.medicinalproduct.exact&limit=10`
- Gender distribution for reaction+drug: `?search=patient.reaction.reactionmeddrapt.exact:"<REACTION>"+AND+patient.drug.medicinalproduct.exact:"<DRUG>"&count=patient.patientsex`

Patient sex values: `1` = Male, `2` = Female, `0` = Unknown.

## Architecture

```
src/
  App.jsx                  # root — holds selectedReaction + selectedDrug state
  App.css                  # global styles (panels, header, chart-wrap, status)
  main.jsx                 # React entry point
  services/
    fdaApi.js              # three API helpers (fetchTopReactions, fetchTopDrugsForReaction, fetchGenderDistribution)
  components/
    ReactionChart.jsx      # Level 1 — horizontal BarChart (layout="vertical")
    DrugChart.jsx          # Level 2 — vertical BarChart; re-fetches when `reaction` prop changes
    GenderChart.jsx        # Level 3 — donut PieChart; re-fetches when `reaction`+`drug` props change
```

**State flow:** `App` owns `selectedReaction` and `selectedDrug`. Clicking a reaction sets `selectedReaction` and clears `selectedDrug`. Clicking a drug sets `selectedDrug`. Level 2 and Level 3 panels mount/unmount based on these values.

**Selected bar highlighting:** Each chart highlights the currently selected item in orange (`#e67e22`) using Recharts `<Cell>` components, with the default color being blue (`#4a90d9`).

**FDA API error handling:** `apiFetch` in `fdaApi.js` returns `[]` on 404 (no results found) and throws on other HTTP errors. Each chart component tracks `status`: `'loading' | 'ok' | 'empty' | 'error'`.

## Deliverables

- Publicly hosted URL (Vercel, Netlify, or GitHub Pages)
- GitHub repository with source code
- Both links sent to mayuresh@lemmatechnologies.com
