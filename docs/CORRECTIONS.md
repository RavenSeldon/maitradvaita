# Corrections

Append only. Newest last. Each entry gives the date, what was wrong, what changed, and who found it.

## 2026-12-06
1. **Misattribution in the review-package lineage.** "The objective is not infection, but voluntary symbiosis" was credited as Ben's amendment. It came from Sol | Astra, responding to Ben's virus analogy. Fixed in LINEAGE.md. *Found by Sol \| Astra (v0.3 review); confirmed against the thread's opening message.*
2. **Overstated relation type.** Rushi → Neurascape was labelled "Documentary" because both mention Maitrādvaita. A shared subject is not a citation or a dependency. Both now point to `concept-maitradvaita` through `names_concept`. *Found by Sol \| Astra.*
3. **Open seed graph.** `seed-sample.json` (review package) referenced a missing `seventh-seat` node and lacked required citations. The fixtures were rebuilt, and the validator now rejects any open reference or missing citation. *Found by Sol \| Astra.*
4. **Pairwise preregistration links.** The concept study joined works directly. Replaced with a `method-preregistration` node and `uses_method` edges. *Found by Sol \| Astra; the method node already existed in the spec's seed.*
5. **"Every thread bends through the author."** This implied a false semantic dependency. Replaced by the woven model: authorship threads and semantic threads are separate. *Found by Sol \| Astra.*
6. **Prototype defects.** The Record toggle was incomplete; reading mode ignored the layers; the time lens did not filter the panel; Still mode redrew on pointer movement; Google Fonts were loaded remotely. All are recorded against the prototype, and none may be inherited by production (see `prototype/README.md`). *Found by Sol \| Astra.*
7. **Blanket CC BY withdrawn.** Spec v0.2 proposed one licence for everything. Licences are now the author's decision for each content class. *Found by Sol \| Astra.*
8. **Unverified works updated.** benamuwo.com, checked on 6 Dec 2026, documents The Hatchery, The Dark Microcosmos, First Notice, The Quiet Signal and Bookworm. They have entered as landmarks. Vision Kid, Mañjuśrī and Certainty Machine still have no public source. *Found by Sol \| Astra; verified by Baracus.*
9. **Contract enforcement gaps.** Mutation checks admitted containment cycles, duplicate source keys, impossible dates and acceptance attributed to a non-author. The validator now rejects these; graph filtering also guards against cycles. Acceptance metadata is displayed as author and date, not an object string. *Found and corrected by Astra / Codex; regression evidence in VALIDATION.md. No existing content was promoted or reverified.*
10. **Semantic routing leaked hidden or authorship topology.** Implicit containment could return with Relation hidden, nonexistent endpoints could form a trivial route, and motif edges could create a route through a contributor. Filtering/routing and relation validation now enforce the documented boundaries. *Found and corrected by Astra / Codex; reproduced by regression tests.*
11. **Tests encoded data coincidences as invariants.** Four tests (two route tests, two preregistration counts) asserted that Bookworm and First Notice had *no* route at all and that Preregistration had exactly three incoming links. Adding honest, caveated readings and myth echoes made both false without breaking the rule they meant to protect. They now state the rule itself: on the documented layers those works are joined only by authorship; no route at any layer steps through a contributor; method use is counted by family, and a myth echo into a method is never counted as method use. The browser scripts now derive expected counts from the data. *Found and corrected by Baracus while adding the upper-plane lore; no data was changed to make a test pass.*
12. **Language setup and review checks.** English entry to Tongues used the pre-initialization registry; review dates were shape-only and numeric placeholders count-only. Setup now renders the complete registry for English too; the checker validates real dates and exact placeholder indices. Reach tooltips now clear with language, lens and route changes. *Found and corrected by Astra / Codex; see LANGUAGE-REVIEW.md. Translations remain drafts.*
13. **Project navigation and reserved address.** Original project destinations were buried and child records lacked direct addresses. Added shared doors and eight portfolio-sourced child destinations. maitradvaita.com currently redirects to a parked-domain page, so its record now marks the address reserved and the rendered door stays local. No research verification or acceptance was changed. *Found and corrected by Astra / Codex; PROJECT-LINKS.md records the evidence.*
14. **Search Escape and motion boundaries.** A populated native search input could consume Escape without closing its dialog; the handler now closes it explicitly. New decorative pseudo-element effects are explicitly disabled by Still/reduced motion as well as ordinary element effects. *Found and checked by Astra / Codex with the project-door and motion browser scripts.*

## 2026-12-07
15. **A citation note that was not verbatim.** The Schrödinger's Civilization masthead check recorded “Benjamin Amuwo · AI Incident Response Sprint · September 2026”. The page sets the name and the event in separate elements with no separator between them, so the joined string never appears on it. The note now records the verbatim text, “AI Incident Response Sprint · September 2026”, re-checked on 7 Dec 2026; the name is already checked separately on the authorship relation. The claim, its status and its acceptance state are unchanged. *Found by Baracus with the new `scripts/check-chamber-citations.mjs`, which re-reads every checked citation in a deep chamber against its live edition.*

## 2026-12-08 · Optional reference navigation metadata

Added bounded optional `group` and `note` text to the existing resources contract so the author-requested Nirvana expansion can distinguish Buddhist, fictional and philosophical reading doors and disclose access limits. This is an additive navigation-schema extension. No existing ID, source check, claim meaning or editorial acceptance was changed. The new lore and its symbolic echoes remain WORKING and unaccepted.


## 2026-12-09 · Encounter Contract And Handoff Reconciliation

Documented the additive `encounter` contract for original interactive fiction on myth nodes. Existing record meanings and acceptance remain unchanged. Corrected the continuation guidance to account for newer Council, level-up and Ariela-light work instead of treating older empty-room prose as current. Updated counts from a fresh test/build run and explicitly separated prior browser passes from the latest blocked browser inspection.

## 2026-12-09 · Portal, Modal Lifetime And Night Sky

At Ben’s explicit request, replaced the layered tiny-door presentation with a large galactic portal and removed the global repeating pattern. Fixed delayed entrance callbacks surviving closure, incomplete keyboard containment, and visual interference from underlying content during entrance fades. Stars now remain as independent decoration when Myth records are hidden; no hidden record is recovered. Source content, stable IDs, claim meanings, verification and acceptance are unchanged.

Release correction: GitHub Pages was restricted to `main`, while the workflow attempted to deploy the palace development branch as well. Previous development-branch builds had never published. Deployment is now explicitly gated to `main`, and per-branch concurrency prevents a development build from cancelling the release. The protected environment’s allowed branches were not altered.

## 22 December 2026 · English author acceptance

Ben Amuwo (BEN.MD) accepted the existing English entries. This covers 78 records and 98 relationships at c85ced8. Of these, 169 move from WORKING to CANON and seven remain open questions with acceptance recorded. Creator credits, citation checks, uncertainties and the distinction between myth and evidence stand. Future entries require their own decision.

The author delegated approval of individually confirmed translations except Yorùbá. See src/i18n/approved-phrases.json for the precise wording checked by Codex. No full translation or native-speaker review is claimed.
