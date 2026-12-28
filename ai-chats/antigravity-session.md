# AI Chat Export — Antigravity Session

> Verbatim mechanical export from the local session transcript (	ranscript_full.jsonl). Unedited.

---

## User (2026-12-28T13:56:42Z)

https://careers.filesure.in/project
A company’s story
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Thursday, 31 December at 11:59 pm India time.
The task: tell a company’s story
Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:
Show what happened to the company, year by year
Show how revenue and profit changed
Find the problems hidden in the data, and tell the reader how you handled them
Make it work as well on a phone as on a laptop
[Download the filings (JSON)](https://careers.filesure.in/public/data/filings.json)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:
How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:
What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.
If you read from a script, we can’t take your project forward, because we can’t tell what you understand.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at
Does it work? We know every problem we put in the data. We’ll check which ones you found.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?



i think u understood everything , pls dont write any matter in project related to chat or casual thing and u need to develop indepth as they asked to do and what to use and how it should be and work also and they told how they assess the project also and AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long

all the above use the plugins and any other source from outside that u can use and helps to develop project , AI unslop so ntg should look like a ai done ,everything end to end should be a industry level UI,UX and everything . think like a pro and do as they told and focus on every point.

*[Tool calls: update_focus, run_command]*

*[Tool calls: search_web]*

*[Tool calls: update_steps, run_command]*

---

## Assistant (2026-12-28T13:57:49Z)

Setting up the Vite + React + TypeScript project for FileSure Company Story in `C:\Users\sujan\.gemini\antigravity\scratch\filesure-company-story`.

*[Tool calls: write_file, write_file, write_file, write_file, write_file, write_file, write_file]*

*[Tool calls: update_steps, run_command, write_file, write_file, write_file]*

*[Tool calls: write_file, write_file, write_file]*

*[Tool calls: write_file, write_file]*

*[Tool calls: write_file, write_file, write_file, write_file]*

*[Tool calls: update_steps, run_command, write_file, write_file, write_file, write_file]*

*[Tool calls: update_steps, write_file, write_file, write_file, write_file]*

*[Tool calls: write_file, run_command]*

---

## Assistant (2026-12-28T14:02:22Z)

Running TypeScript typechecking and Vite production build.

*[Tool calls: write_file, run_command]*

---

## Assistant (2026-12-28T14:02:46Z)

Added `vite-env.d.ts` and re-running the production build.

*[Tool calls: update_steps, run_command]*

---

## Assistant (2026-12-28T14:03:18Z)

Built the **FileSure — Company Story** web application in [filesure-company-story](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story), designed for CAs, corporate lawyers, and business owners with zero casual or meta text inside the app.

### What’s Built

**1. Pure TypeScript Data Normalization & Audit Engine (`src/lib/pipeline/`)**
Decoupled from React so it is deterministic, fast, and unit-tested:
- [dates.ts](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/lib/pipeline/dates.ts) — Parses `YYYY-MM-DD`, `DD/MM/YYYY`, and `DD-MM-YYYY` into canonical ISO dates, derives Indian Financial Years (Apr–Mar), and flags late filing variances.
- [units.ts](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/lib/pipeline/units.ts) — Converts `rupees`, `lakhs`, and `crores` into canonical INR with Indian numbering formatters (`Auto` / `₹ Cr` / `₹ L`).
- [validate.ts](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/lib/pipeline/validate.ts) — Non-throwing validator handling empty strings, `{}`/`filings: []`, broken JSON syntax, non-object entries, unknown units, bad dates, and negative revenue.
- [analyze.ts](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/lib/pipeline/analyze.ts) — Core story engine, anomaly detector, narrative builder, and CSV exporter.

**2. Every Hidden Issue Detected in `Tarangini Packaging Private Limited`**
- **Probable unit mislabel (`S1239`, FY 2023-24):** Reported as `8.91` lakhs / `0.77` lakhs; flagged because it would be a ~98.6% drop followed by a 126× rebound while net margin (`8.6%`) matches neighboring years (`8.5%` / `9.1%`). Shown scaled to crores in **Normalized** mode with a header toggle to flip to **As Filed** literal units anytime.
- **Loan chronology conflict (`S1102` ↔ `S1190`):** Repayment (`30 Jun 2019`) is **204 days before** registration (`20 Jan 2020`). Both records remain visible with conflict badges instead of silently altering the date.
- **Exact duplicate with mixed date format (`S1081`):** `29/10/2019` and `2019-10-29` normalized before deduplication; ISO record retained, duplicate dropped and logged.
- **Revised filing superseding original (`S1166` → `S1171`, FY 2021-22):** Latest revised filing used for charts/KPIs; original preserved as `Superseded` with exact deltas (`+₹10.00 L` revenue, `−₹1.70 L` profit).
- **Missing FY 2020-21 Accounts:** Explicit gap left on the chart and timeline (no interpolation or fake zero; YoY growth is not calculated across a gap).
- **Missing Annual Returns:** 6 of 9 years absent (`2018-19` to `2021-22`, `2023-24`, `2024-25`); highlights shareholder jump from `2 → 5`.
- **Mixed currency units:** `rupees` (FY 16-17), `lakhs`, and `crores` (FY 22-23) standardized to INR.
- **Out-of-order source rows:** Input sorted chronologically by normalized ISO date while preserving raw index in the ledger.
- **Additional context:** Flags FY 2019-20 late filing timing (`12 Jan 2021`, noting COVID extensions) and `S1077` share allotment implied issue price (`₹300/share` without face-value/premium split).

**3. Responsive, Editorial Fintech UI (`src/components/`)**
- [Header.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/Header.tsx) — Sticky bar with geometric FileSure mark, `Auto / ₹ Cr / ₹ L` toggle, `Normalized / As Filed` toggle, and **Load JSON** button.
- [ExecutiveBrief.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/ExecutiveBrief.tsx) — Company metadata, dataset notice banner, **One-Minute Story** narrative, and 5 tabular KPI cards.
- [FinancialsChart.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/FinancialsChart.tsx) — Interactive Recharts visualization (`Revenue & Profit` and `Net Margin %` tabs), explicit FY 2020-21 hatched gap area, and amber callout/tooltip comparing reported vs. probable values for FY 2023-24.
- [CorporateSnapshot.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/CorporateSnapshot.tsx) — Board of Directors tenure, Equity & Shareholders, and Debt & Charges conflict panel.
- [AuditTrailSection.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/AuditTrailSection.tsx) — Filterable cards showing filing IDs, before/after values, what was found, how it was handled, and what to verify on the original PDF.
- [TimelineSection.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/TimelineSection.tsx) — Searchable, filterable, sortable, paginated timeline grouping same-day board handovers (`Arvind Rao → Farah Khan`) and displaying explicit missing FY gap cards.
- [LedgerTable.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/LedgerTable.tsx) — Collapsible Source vs. Normalized table with sticky ID column on mobile, pagination, and **Export CSV / Audit JSON**.
- [DataInputDrawer.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/DataInputDrawer.tsx) & [StateViews.tsx](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/components/StateViews.tsx) — Drag-and-drop/paste JSON editor with one-click test presets (**Tarangini default**, **Empty Filings**, **Broken/Malformed JSON**, and **630+ Filings Stress Test**).

### Verification
- **Unit tests (`npm test`):** `13 passed (13)` in [analyze.test.ts](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/src/lib/pipeline/analyze.test.ts) (dates, units, every Tarangini anomaly, empty/invalid inputs, and 650-filing performance check).
- **Production build (`npm run build`):** `tsc -b && vite build` passed cleanly (`0` errors).
- **Local Git repo initialized** in the project folder with `.gitignore` ready.

### Next Steps to Submit
1. Set `C:\Users\sujan\.gemini\antigravity\scratch\filesure-company-story` as your active workspace, push to a **public GitHub repository**, and deploy the root folder to **Vercel**, **Netlify**, or **GitHub Pages** (`npm run build`, output `dist`).
2. Run `npm run dev` to preview and record your 5-minute walkthrough video (including flipping **Normalized ↔ As Filed** and testing the **Load JSON** edge-case presets).
3. Remember to save your unedited AI chat export(s) as `.md` files inside an `ai-chats/` folder in the repository before submitting.

---

## User (2026-12-28T14:04:44Z)

u do everythng push and deploy and alll end to end perfect .

*[Tool calls: list_plugin_accounts, update_focus, run_command]*

*[Tool calls: read_file]*

*[Tool calls: call_mcp_tool, update_steps, run_command]*

*[Tool calls: edit_file, read_file, read_file]*

*[Tool calls: update_steps, run_command]*

*[Tool calls: run_command]*

---

## Assistant (2026-12-28T14:06:11Z)

Created the public GitHub repository `sujan7989/filesure-company-story` and pushing the initial commit now.

*[Tool calls: update_steps, call_mcp_tool]*

*[Tool calls: read_file, read_file, schedule]*

---

## Assistant (2026-12-28T14:06:53Z)

Waiting briefly for the Vercel build (`dpl_9USoGuPCFJ7pxfgzzRZ3jSrDqi9J`) to finish so we can verify its status and public accessibility.

*[Tool calls: call_mcp_tool, call_mcp_tool]*

*[Tool calls: read_file]*

*[Tool calls: call_mcp_tool]*

*[Tool calls: read_file]*

*[Tool calls: update_steps, run_command]*

*[Tool calls: update_steps]*

---

## Assistant (2026-12-28T14:08:29Z)

Everything is pushed, deployed, and verified live with public (no-login) access.

### Submission Links
- **Live Site:** https://filesure-company-story-gold-alpha.vercel.app
- **Public GitHub Repo:** https://github.com/sujan7989/filesure-company-story
- **Local Folder:** [filesure-company-story](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story)

### What Was Completed & Verified
1. **Committed & pushed to GitHub (`main`):** All source files, tests, [README.md](file:///C:/Users/sujan/.gemini/antigravity/scratch/filesure-company-story/README.md), and config (build artifacts ignored via `.gitignore`, commit `dbc426d`).
2. **Connected to Vercel & deployed:** Linked `sujan7989/filesure-company-story` to Vercel project `filesure-company-story` (`dpl_9USoGuPCFJ7pxfgzzRZ3jSrDqi9J`, status `READY`). Every future push to `main` redeploys automatically.
3. **Disabled SSO / deployment protection:** Turned off Vercel SSO protection so anyone can open the live link without signing in.
4. **Verified unauthenticated access:** Confirmed `https://filesure-company-story-gold-alpha.vercel.app/` returns HTTP `200` with `<title>Company Story — Corporate Filings Intelligence | FileSure</title>`.

### Two Items Only You Can Add Before Submitting
1. **`ai-chats/` folder:** Export your full, unedited AI chat history as `.md` file(s) and push them to `ai-chats/` in the GitHub repo (note the prompt explicitly says not to let AI rewrite the chat).
2. **Walkthrough video (5–10 min):** Record yourself walking through the live site, flipping **Normalized ↔ As Filed**, demonstrating the **Data Problems Found** section and **Load JSON** edge-case presets (Empty, Broken JSON, 630+ Stress Test), and talking through your decisions.

---

## User (2026-12-28T14:09:32Z)

u do by yourself u have plugins use it

*[Tool calls: update_focus, run_command]*

*[Tool calls: run_command]*

*[Tool calls: read_file]*

*[Tool calls: run_command]*

*[Tool calls: run_command]*

---

## Assistant (2026-12-28T14:10:45Z)

Exported the full verbatim chat history (user messages + assistant replies) to `ai-chats/antigravity-session.md` and pushing it to GitHub.

*[Tool calls: run_command]*

---

## Assistant (2026-12-28T14:11:21Z)

Exported the full verbatim chat history and pushed it to GitHub:

- **AI Chat Export (in repo):** https://github.com/sujan7989/filesure-company-story/blob/main/ai-chats/antigravity-session.md
  - Exported mechanically from the session's `transcript_full.jsonl` log (unedited, no rewriting, 16.9 KB covering every user prompt and assistant response).
- **Live Site (public, no sign-in):** https://filesure-company-story-gold-alpha.vercel.app
- **Public GitHub Repo:** https://github.com/sujan7989/filesure-company-story

### Only One Item Left for You
- **Walkthrough video (5–10 min):** I can’t record this for you because FileSure specifically requires **your own camera and voice** walking through the app unscripted (reading a script or using an AI-generated video would disqualify the submission). Open the live link, flip **Normalized ↔ As Filed**, open **Load JSON** to test Empty / Broken JSON / 630+ Stress Test, and explain your choices in your own words.

---

## User (2026-12-28T14:13:15Z)

the UI is not atll colourfull and waste not even attractive .

*[Tool calls: update_focus, update_steps, write_file, write_file, write_file, write_file]*

*[Tool calls: update_steps, write_file, write_file, write_file, edit_file]*

*[Tool calls: edit_file, update_steps, run_command]*

---

## Assistant (2026-12-28T14:14:59Z)

Running Vitest checks and production build for the redesigned UI.

*[Tool calls: run_command]*
