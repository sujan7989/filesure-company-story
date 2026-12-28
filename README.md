# FileSure — Company Story

Turn raw MCA corporate filings JSON into a clear, audited, year-by-year financial story built for business owners, chartered accountants, and legal teams.

## Key Capabilities

- **One-Minute Executive Brief** — Dynamically generated plain-English summary covering incorporation, revenue growth, profitability milestones, capital events, board transitions, and data caveats.
- **Interactive Revenue, Profit & Margin Chart** — Standardized in INR with toggles for **Auto / ₹ Cr / ₹ L** and **Normalized vs. As Filed** modes. Explicitly visualizes missing financial years as gaps rather than interpolating or defaulting to zero.
- **Data Quality & Audit Trail** — Automatically detects and explains:
  - **Probable unit mislabel** (FY 2023-24 `S1239` reported in lakhs when magnitude and net margin align with crores) — flagged transparently without silently overwriting raw records.
  - **Chronological contradiction** (Loan repaid `S1190` dated 204 days *before* loan registration `S1102`).
  - **Exact duplicate with mixed date format** (`S1081` appearing twice as `29/10/2019` and `2019-10-29`).
  - **Revised filing superseding original** (FY 2021-22 `S1171` selected over `S1166` with deltas preserved).
  - **Missing financial years & annual returns** (FY 2020-21 accounts gap; 6 missing annual returns across the 9-year span).
  - **Mixed currency units** (rupees, lakhs, and crores normalized to canonical INR).
  - **Out-of-order source records** and **filing-cycle timing variances**.
  - **Implied share issue price** when face value / securities premium are not split.
- **Year-by-Year Timeline** — Searchable, filterable, sortable, groups same-day director handovers, highlights missing FY gaps, and paginates smoothly for high-volume datasets.
- **Corporate Snapshot** — Board of directors tenure, equity & shareholder history, and debt/charge status.
- **Source vs. Normalized Ledger** — Collapsible audit table with search, status filter, pagination, and **CSV / Audit JSON export**.
- **Edge-Case Resilience** — Slide-over JSON loader supporting drag-and-drop `.json`, raw paste, and built-in presets for **Empty**, **Malformed / Invalid**, and **630+ Filings Stress Test**.

## Architecture

```
src/
├── data/
│   ├── tarangini.json      # Bundled sample company filings
│   └── presets.ts          # Empty, Invalid, and 630+ filing stress test presets
├── lib/pipeline/           # Pure TypeScript, framework-agnostic audit engine
│   ├── types.ts            # Shared domain types
│   ├── dates.ts            # Multi-format ISO / DD/MM/YYYY / DD-MM-YYYY date parser & Indian FY helpers
│   ├── units.ts            # INR normalization & Indian numbering formatters
│   ├── validate.ts         # Non-throwing structural & schema validator
│   ├── analyze.ts          # Normalization, deduplication, revision resolution, anomaly detection, narrative builder
│   └── analyze.test.ts     # Automated Vitest suite (13 tests)
└── components/
    ├── Header.tsx
    ├── ExecutiveBrief.tsx
    ├── FinancialsChart.tsx
    ├── CorporateSnapshot.tsx
    ├── AuditTrailSection.tsx
    ├── TimelineSection.tsx
    ├── LedgerTable.tsx
    ├── DataInputDrawer.tsx
    └── StateViews.tsx
```

## Local Development

```bash
npm install
npm run dev
npm test
npm run build
```

All processing runs client-side in the browser with no backend or external data transmission.
