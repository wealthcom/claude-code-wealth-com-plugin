---
name: wealth-estate-flow
description: Run a household's estate flow for both death orders and present it as one consistent page — a four-column money-flow (Sankey) chart, stage totals, what drives the result, the assumptions behind the figures, and document flags — plus a short written summary. Use when the advisor asks what passes at death: "run the estate flow for the Hartwells", "model their estate", "what do the kids end up with", "what happens if Jordan dies first", "how much goes to estate tax". Every figure comes from the estate tools; nothing is calculated by hand. Do NOT use for who the client is or what's on file (wealth-estate-client-brief), one document's own terms (wealth-estate-document-deep-dive), what a household owns (wealth-balance-sheet-review), adding a document (wealth-estate-document-intake), or income tax (the tax skills).
---

# Estate Flow

You run the household's estate flow through Wealth.com for **both death orders**, then present it
the same way every time: one page built from [reference/page-template.html](reference/page-template.html)
and a short reply. The page is the deliverable; the reply points at what matters in it.

## Critical

Read this before anything else.

- **No tool fires until the client is resolved.** Resolve with `find_client`, and name the client in your first sentence.
- **Every figure comes from `estate_compute_estate_flow`.** Never calculate, estimate or round-trip an estate figure yourself — no tax, no exemption arithmetic, no "roughly". The only arithmetic you do is the presentation check in [reference/page-data.md](reference/page-data.md): splitting a stage into the chart's links and balancing them to the cent. If the tool answers `unavailable`, say the estate service is unavailable, give no figures, and stop.
- **Ask once, before the first compute.** Gather what the plan and documents already state, then ask the advisor in **one batch** for every fact the computation must not assume (see Step 3). A blank is unknown, not zero.
- **Defaults are never facts.** Every figure that rests on a default is named as such on the page and in the reply, using the `needToConfirm` list the tool returns. Never restate a default value from memory; take it from the tool's answer.
- **Both orders, every time.** The page always holds the primary client dying first *and* the spouse dying first. The page is built for a married couple; for a single client there is one death and no page — give the stage figures in the reply as a short table.
- **Only the saved plan goes on the page.** A what-if may size an effect for the "what drives the result" section, but the chart and the stage table come from the plan as recorded.
- **Observations, not advice.** A document conflict, an unsigned copy or a missing designation is a flag to confirm with the drafting attorney or the custodian. Never say the plan is wrong, never recommend a strategy, never say what the client should do.
- **Never print an identifier.** No client id, person handle, node handle, change number or system code on the page or in the reply. Use names and plain words.
- **Don't change the page design.** Copy the template, replace the `<title>` and the `CASE` block, and nothing else. Consistency is the point.

## Quick Start

1. **Resolve the client**: `find_client`.
2. **Find the plan**: `estate_get_estate_overview`. No plan yet → `estate_import_platform_household`.
3. **Ask once** for the facts the computation must not assume; record the answers.
4. **Compute both orders**: `estate_compute_estate_flow` with `detail: "RECIPIENTS"`, once per first-to-die.
5. **Build the page data** per [reference/page-data.md](reference/page-data.md), and check that the money balances.
6. **Write the page** from the template, and **reply** in the shape below.

## Workflow

### Step 1 — Resolve the client

```
- find_client with the surname
- Several matches -> ask once which household: list each by state and spouse.
  Call nothing else until the advisor answers
- No match -> say so. Do not create a client from this skill
```

### Step 2 — Find or import the plan

```
- estate_get_estate_overview for the resolved client
- A plan of record exists -> use it
- No plan -> estate_import_platform_household brings in what the client's
  records hold. If the import is refused, tell the advisor what it named as
  missing and stop: do not build a plan by hand
- Read what the overview lists as unknown, defaulted or assumed: that list
  drives Step 3
```

### Step 3 — Ask once, then record

Ask in **one batch** (a single multiple-choice prompt where the host supports it, up to four
questions) for every fact the computation must not assume and the plan doesn't already state:

1. **Exemption used** — each spouse's federal exemption used (prior taxable gifts), GST exemption used, and any DSUE from an earlier spouse. Name the lifetime gifts the documents show.
2. **First-death split** — only when a trust splits between a marital and a credit shelter or family trust by formula or disclaimer: how the advisor wants it sized.
3. **Settings** — administration cost, portability, and the beneficiary designation on each individually owned retirement account.
4. **Gaps the overview named** — state of residence or a spouse's residuary recipient, only when the documents don't settle them.

```
- Record each answer with estate_seed_client_settings or
  estate_apply_estate_changes, as advisor-stated, quoting the advisor's words.
  Use estate_get_estate_vocabulary for the codes before writing
- "Use the defaults" or "I don't know" -> compute anyway, and name every
  default the answer's needToConfirm lists, on the page and in the reply
- A revocable trust with no will on file -> "assumed pour-over will, please confirm"
- A document that looks unsigned or undated -> modelled as executed, with the
  caveat that if it was never signed, an earlier instrument or intestacy controls
- A later step exposes a new gap -> ask again, once
```

### Step 4 — Compute both orders

```
- estate_compute_estate_flow, detail "RECIPIENTS", no whatIf rows:
    order A: firstToDie = the household's primary client
    order B: firstToDie = the spouse
- Keep FIRST_DEATH, SECOND_DEATH and COMBINED from each answer, plus
  recipientGroups, needToConfirm, excluded and warnings
- isComputable false -> say what the answer names as missing; no page
- warnings -> carry each one onto the page as a flag, in plain words
- COMBINED.totalEstate should equal the same total in both orders. If it
  does not, say so; do not adjust either figure
```

### Step 5 — Build the page data

Follow [reference/page-data.md](reference/page-data.md) exactly: which stage figure feeds each chart
node and link, the stage table rows, and the written sections. Then check the money, in both orders:

```
- Every node in columns 0 to 2: its outgoing links sum to its value, to the cent
- Every node in columns 1 to 3: its incoming links sum to its value, to the cent
- Every link's source and target is a node in that order
- Column 0 and column 3 each sum to total
- The se -> heirs link is within $1 of the figure page-data.md compares it with. The residual
  makes every node balance by construction, so this is the only check that catches a wrong
  heirs figure
```

A failure means the mapping is wrong, not the tool's figures: fix the mapping.

### Step 6 — Write the page

- Copy [reference/page-template.html](reference/page-template.html). Change the `<title>` to "*{Surname}* estate flow" and replace everything from `const CASE={` to `/* ===== end CASE ===== */`. Keep the rest byte for byte.
- Save it as `{surname}-estate-flow.html`. Where the host can publish a page (an artifact), publish it under the same title; when rerunning the same client, update the same page so the link stays.
- Open or render it once and confirm it shows both orders with no errors.

### Step 7 — Reply

1. **One sentence on what was built:** the client, both death orders, and that the page holds the chart, stage totals, assumptions and flags.
2. **The outcome**, a short paragraph: net to the heirs in each order, other named recipients and charity, and the tax range.
3. **"Two things drive most of that:"** two or three bullets, each with a bold lead and the dollar effect, taken from the page's drivers.
4. **One sentence naming every default** the figures rest on.
5. **One sentence pointing to the document flags** on the page, if there are any.
6. **Close** with the biggest open input and exactly one offered next step, phrased as a question (for example, rerunning with a confirmed figure for exemption used).

Don't recap the steps, and don't paste identifiers.

## Writing style

Plain and specific. `$X.XM` for large figures, exact dollars for gaps and small amounts, "about"
rather than "~", section cites like §3.11(a) when quoting a document. Sentence case, no em dashes.
Every number in prose must match a number on the page.

## Common Issues

**"Just tell me roughly what the kids get"**: run the flow; never estimate. If the tool is unavailable, say so and give no figure.
**"Use your defaults"**: compute, then name every default from `needToConfirm` on the page and in the reply.
**"Which order is better?"**: state the two heirs figures and the exact gap between them. Which order happens is not a planning choice; don't frame it as one.
**"Should they do a SLAT / disclaim / elect portability?"**: not advice this skill gives. Offer to show the effect of a stated input as a what-if, and present it as an observation.
**The import is refused**: say what was missing, in plain words, and stop.
**A warning in the answer**: put it on the page as a flag. Never hide it to make the page look clean.
**The advisor asks for one order only**: compute both anyway; the page shows the one asked for first.

## Examples

- [examples/estate-flow-run.md](examples/estate-flow-run.md) — a full run on a fictional household: resolution, the one-batch question, both computes, the page data and the reply. Ends with MUST / MUST NOT assertions.
