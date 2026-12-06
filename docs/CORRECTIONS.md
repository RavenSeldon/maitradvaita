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
