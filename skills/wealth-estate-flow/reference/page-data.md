# From the estate flow answer to the page data

How the two `estate_compute_estate_flow` answers (one per death order) become the `CASE` block of
[page-template.html](page-template.html). Every value here is a figure from those answers, or a sum
or difference of them used only to balance the chart.

Order **A** has the household's primary client dying first; order **B** has the spouse dying first.
Below, F is the first to die and S the survivor. `FIRST`, `SECOND` and `COMB` are the answer's
`FIRST_DEATH`, `SECOND_DEATH` and `COMBINED` stages.

## The chart (`flows.A`, `flows.B`)

Each order is `{title, columns, total, summary, nodes, links}`.

- `title`: "Money through both deaths, *{F}* first"
- `columns`: `["Today", "{F} dies", "{S} dies", "Where it ends"]`
- `summary`: "Money flow when *{F}* dies first"
- `total`: `COMB.totalEstate`, to the cent

### Nodes

Keep the node ids as given, and keep zero-valued nodes: the renderer drops anything of $0.50 or
less. **Order within a column is the input order and carries meaning**, so list them as below.

| Col | id | Role | Label | Value |
|---|---|---|---|---|
| 0 | `od` | flow | "*{F}*'s estate" | F's own and revocable-trust assets |
| 0 | own id | flow | Each of F's grantor trusts included at death (for example a trust still in its term), one node each | The trust's value; `sub` says why it is included |
| 0 | `os` | flow | "*{S}*'s property" | S's own and revocable-trust assets |
| 0 | own id | flow | Each of S's included grantor trusts | The trust's value |
| 0 | own id | flow | Each trust outside both estates (a SLAT, an ILIT, a remainder trust) | The trust's value |
| 1 | `out` | flow | "Outright to *{S}*" | `FIRST.toSpouseOutright` |
| 1 | `mar` | flow | "Marital trust" | `FIRST.toMaritalTrust` |
| 1 | `cst` | flow | The documents' name ("Family trust", "Credit shelter trust") | `FIRST.toCreditShelterTrust` |
| 2 | `se` | flow | "*{S}*'s estate", `sub` "Dies second" | `SECOND.insideTaxableEstate` |
| 3 | `heirs` | heirs | The heirs as named ("Sam & Riley"), `sub` how they take | Sum of its inflows |
| 3 | own id | family | Each other named recipient (a parent's trust, a friend) | Sum of its inflows |
| 3 | `tax` | tax | "Federal estate tax" | `COMB.federalTax` |
| 3 | `stx` | stateTax | "*{ST}* estate tax" | `COMB.stateTax` |
| 3 | `chy` | charity | The charity's name, or "Charity" | `COMB.toCharity` |
| 3 | `adm` | admin | "Admin costs", `sub` "*{x}*% at each death" | `COMB.adminCosts` |

Take the column-0 values from what the answer reports as each person's and each trust's holdings
(the recipient groups and the stage's inside and outside amounts). Keep the `heirs` label under about
20 characters, or it truncates in column 3; put the full names in its `sub` and in the `h1`.

### Links

- `od` → `out`, `mar` and `cst` for the `FIRST` amounts, less anything an included trust of F sends there directly.
- `od` → each first-death recipient other than the spouse, straight to its column-3 node.
- `od` → `tax`, `stx`, `adm` and `chy` for the `FIRST` figures. All first-death tax and admin is charged to `od`.
- Each included trust → its destination: `se` if it is S's, otherwise `mar`, `out` or wherever F's plan sends it.
- `os`, S's included trusts, `out` and `mar` → `se`.
- `cst` → `heirs` (or its remainder takers). It passes outside S's estate.
- Each outside trust → its final taker.
- `se` → `tax`, `stx`, `adm` and `chy` for the `SECOND` figures, and `se` → each named second-death recipient other than the heirs.
- `se` → `heirs` is the **residual**: `se` minus its other outflows. Check that it is within $1 of `SECOND.netToHeirs` less the outside-trust amounts and the other recipients, then use the residual so money balances to the cent. If it is further off than $1, the mapping is wrong: recheck it rather than forcing it.

Then do the money check in SKILL.md Step 5: every node balances to the cent, and columns 0 and 3 each sum to `total`, in both orders.

## The stage table (`stages`)

Each row is `[label, order A value, order B value]`; a `["sec", "Heading"]` row starts a section.

- `["sec","First death"]`, then: "Decedent"; "Gross estate" = `FIRST.insideTaxableEstate`; "Outside the estate, passing now" = `FIRST.outsideTaxableEstate`; "Taxable estate"; "Admin costs"; "Federal estate tax"; "*{ST}* estate tax"; "Outright to spouse"; "Marital trust (QTIP)"; the credit shelter row under the documents' name; "To heirs now" = `FIRST.netToHeirs`.
- `["sec","Second death"]`, then: "Decedent"; "Gross estate" = `SECOND.insideTaxableEstate`; "Outside the estate" = `SECOND.outsideTaxableEstate`; "Taxable estate"; "Admin costs"; "Federal estate tax"; "*{ST}* estate tax"; "To heirs" = `SECOND.netToHeirs`.
- `["sec","Both deaths"]`, then: "Taxes and costs" = `COMB.taxesAndCosts`; "Net to heirs" = `COMB.netToHeirs`.

The stage's own `grossEstate` adds the trusts outside the estate, which is why the table uses
`insideTaxableEstate` for "Gross estate".

## The written sections

- **`h1` — the finding.** "*{Heirs}* net $X.XM if *{A}* dies first, $Y.YM if *{B}* does", using the two `heirs` node values.
- **`lede` — two or three sentences.** Who and where, the total modelled and "both deaths today"; why the tax is what it is; which order leaves the heirs more, with the exact dollar gap (the difference of the two `heirs` nodes).
- **`orders`** — first names, A then B. **`stateLabel`** — the state's two-letter code.
- **`drivers` — three to five.** Each is a one-line claim (`title`) and one to three sentences with dollar effects and section cites (`text`). Set `key: true` on the one or two that move the most money, or that rest on an input the advisor hasn't confirmed; the input to confirm first goes at the top. When an effect isn't visible in the two saved answers, size it with a what-if compute and say it was sized that way.
- **`assumptions`** — every fact the figures rest on that isn't read straight from a signed document. Advisor answers first, tagged `"your answer"`; then every `needToConfirm` item and default, tagged `"default"`; then untagged judgement calls (gift add-back windows, state thresholds, beneficiaries assumed living).
- **`flags` — document problems and warnings.** Conflicts between documents and the balance sheet, unvalued or missing assets, unsigned or undated copies, gifts not modelled, and every warning from the answers. `lead` is a bold two-to-four-word label ending in a full stop; `text` says what's wrong and how it was modelled. An empty list hides the section.
- **`notes`** — how the plan was recorded, where that affects the figures (for example, an asset entered at a value the advisor stated rather than the balance sheet's). An empty list hides the card.
- **`source`** — "Source: Wealth.com estate flow on the plan of record, both deaths valued *{date}*. Balance sheet values as of *{date}*. Client: *{name}*." No identifiers.
