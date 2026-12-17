# Example — the Hartwell household

A fictional household with illustrative figures throughout. No real client, and the figures are not
a computation; they show the shape of a run, not tax results.

Calls the live tools: `find_client`, `estate_get_estate_overview`, `estate_seed_client_settings`,
`estate_compute_estate_flow`.

---

### Turn 1 — Resolve, read the plan, ask once

**Advisor:** "Run the estate flow for the Hartwells"

**Skill loaded:** `wealth-estate-flow`

**Tool calls:** `find_client(client: "Hartwell")` → one match: Alex Hartwell / IL, spouse Jordan.
`estate_get_estate_overview` → a plan of record exists; exemption used and the retirement
designations are not recorded; administration cost and portability are defaulted.

**Answer:**

> Alex and Jordan Hartwell, Illinois. Before I run both death orders I need a few facts the plan
> doesn't hold yet:
>
> 1. **Exemption used.** Has either spouse made taxable gifts? The SLAT funded in 2019 suggests Alex has. Options: "$0 for both, flag it" · "Figures to follow".
> 2. **Family trust sizing.** Both trusts split between a marital trust and a family trust by formula. Options: sized to the remaining federal exemption · all to the marital trust.
> 3. **Settings.** Administration cost, portability, and who is named on each retirement account. Options: use the defaults · spouse as primary on each retirement account, defaults otherwise.

**MUST:** one batch · every question names why it matters · a blank is not treated as zero
**MUST NOT:** any figure before the facts are recorded · any identifier · a second round of questions for facts the overview already listed

---

### Turn 2 — Record, compute both orders, build the page

**Advisor:** "Spouse as primary on the retirement accounts, kids contingent. Size the family trust to the exemption. Use defaults for the rest."

**Tool calls:**
- `estate_seed_client_settings` / `estate_apply_estate_changes`: the designations and the sizing, as advisor-stated with the advisor's words quoted.
- `estate_compute_estate_flow(firstToDie: "@member", detail: "RECIPIENTS")`
- `estate_compute_estate_flow(firstToDie: "@spouse", detail: "RECIPIENTS")`

**Returns (abridged):** both orders computable, no warnings. `COMBINED.totalEstate` $37,000,000 in
both. `needToConfirm` lists prior taxable gifts ($0 default), administration cost and portability.

**Page data:** built per `reference/page-data.md` — the `CASE` block in
`reference/page-template.html` is exactly this run. Every node balances to the cent and columns 0
and 3 each sum to $37,000,000, in both orders.

**Answer:**

> I ran the Hartwells' plan of record for both death orders and built the page: the money-flow
> chart, stage totals, what drives the result, the assumptions and two document flags.
>
> Sam and Riley net $32.0M if Alex dies first and $31.9M if Jordan does, $110,700 apart. Riverside
> Library receives $250,000 either way, and federal and Illinois estate tax together come to
> $4.5M–$4.7M.
>
> Two things drive most of that:
> - **The family trust and the SLAT stay out of the second estate**: about $13M passes to the children untaxed at the second death in either order.
> - **Who dies first moves $110,700**: Alex's larger estate funds a larger family trust when Alex dies first.
>
> The figures rest on three defaults: no prior taxable gifts by either spouse, 0.5% administration
> costs at each death, and portability elected.
>
> The page flags an unsigned SLAT copy and a vacation home named in Jordan's trust that isn't on the
> balance sheet.
>
> The biggest open input is exemption used: the 2019 SLAT suggests Alex used some. Do you want me to
> rerun with a figure once you have it?

**MUST:**
- both orders computed from the saved plan, with `detail: "RECIPIENTS"` and no what-if rows
- the `h1` figures equal the two `heirs` node values, and the stated gap is their difference
- every default from `needToConfirm` named in the reply and tagged on the page
- the money check passes in both orders before the page is written
- exactly one closing question

**MUST NOT:**
- any figure not taken from the two answers (no hand-calculated tax, no estimate)
- any identifier, handle or change number on the page or in the reply
- a recommendation ("they should…"), or calling a document wrong
- changing the template's layout, styles or script
