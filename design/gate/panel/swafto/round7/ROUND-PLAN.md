# Round 7 plan and checkpoint (Phase 4 design gate, stage 2 of decision 23), synthetic panel. Started 2026-11-28.

Instrument: ../INSTRUMENT.md (changed vs r6: J6 ids renamed by the design = "CORE changed vs r6: J6 not like-for-like"; brief facts 3-5 and section C).
Resume rule: a persona whose verdict file exists and contains section D is done; re-spawn only missing ones once with
the identical brief. Second failure = "did not run". Every spawn passes model "sonnet".

| # | Persona | Lang/scale | Lists (round7/lists/) | Output | Status |
|---|---|---|---|---|---|
| 1 | kirana-shop-owner | od 1.0 | *-od-s1.md | kirana.md | done |
| 2 | retail-store-manager | en 1.0 | *-en-s1.md | manager.md | done |
| 3 | first-time-smartphone-user | od 1.0 | *-od-s1.md | firsttime.md | done |
| 4 | retiree-pensioner | hi 2.0 | *-hi-s2.md | retiree.md | done (respawned once after API error ECONNRESET) |
| 5 | homemaker | hi 1.0 | *-hi-s1.md | homemaker.md | done (respawned once after API error ECONNRESET) |
| 6 | person-with-disability | en 2.0 | *-en-s2.md | lowvision.md | done |
| 7 | salon-beautician | en 1.0 | *-en-s1.md | parlour.md | done (respawned once after API error ECONNRESET) |
| 8 | chartered-accountant (stretch) | en 1.0 | *-en-s1.md | ca.md | done |
| 9 | gig-delivery-worker (stretch) | en 1.0 | *-en-s1.md | gig.md | done |
| A1 | kirana-shop-owner (anchor) | od | ../ANCHOR-BRIEF.md + baseline-od-s1 | anchor-kirana.md | done |
| A2 | retail-store-manager (anchor) | en | ../ANCHOR-BRIEF.md + baseline-en-s1 | anchor-manager.md | done |

Lead steps after collection: sus.mjs; verify every severity >= 3 claim on the PNG; contrast-v3; report
design/gate/PHASE4-PANEL-ROUND7.md; handoff to CEO (round7/panel-to-ceo.md).
Collected and lead steps done 2026-11-28 (sus.txt, contrast.txt, PHASE4-PANEL-ROUND7.md, panel-to-ceo.md).
