# Round 5 plan and checkpoint (Phase 4 design gate) — synthetic panel

Resume rule: a persona whose verdict file exists and contains section D is done; re-spawn only the missing ones
(once, identical brief). Second failure = "did not run".

| # | Persona | Lang/scale | CORE list | EXT list | Output | Status |
|---|---|---|---|---|---|---|
| 1 | kirana-shop-owner | od 1.0 | lists/core-od-s1.md | lists/ext-od-s1.md | kirana.md | done |
| 2 | retail-store-manager | en 1.0 | lists/core-en-s1.md | lists/ext-en-s1.md | manager.md | done |
| 3 | first-time-smartphone-user | od 1.0 | lists/core-od-s1.md | lists/ext-od-s1.md | firsttime.md | done |
| 4 | retiree-pensioner | hi 2.0 | lists/core-hi-s2.md | lists/ext-hi-s2.md | retiree.md | done |
| 5 | homemaker | hi 1.0 | lists/core-hi-s1.md | lists/ext-hi-s1.md | homemaker.md | done |
| 6 | person-with-disability | en 2.0 | lists/core-en-s2.md | lists/ext-en-s2.md | lowvision.md | done |
| 7 | salon-beautician (parlour retailer) | en 1.0 | lists/core-en-s1.md | lists/ext-en-s1.md | parlour.md | done |
| 8 | chartered-accountant (stretch) | en 1.0 | lists/core-en-s1.md | lists/ext-en-s1.md | ca.md | done |
| 9 | gig-delivery-worker (stretch) | en 1.0 | lists/core-en-s1.md | lists/ext-en-s1.md | gig.md | done |
| A1 | kirana-shop-owner (anchor) | od | ANCHOR-BRIEF.md | - | anchor-kirana.md | done |
| A2 | retail-store-manager (anchor) | en | ANCHOR-BRIEF.md | - | anchor-manager.md | done |

Lead steps after collection: score SUS (sus.mjs), verify every severity >= 3 claim on the PNG, contrast-v3,
write design/gate/PHASE4-PANEL-ROUND5.md, handoff to CEO, STATUS row.
