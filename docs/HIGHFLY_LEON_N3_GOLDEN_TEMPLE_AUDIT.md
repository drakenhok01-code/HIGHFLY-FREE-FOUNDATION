# HIGHFLY — LEON N3 architecture knowledge base / Golden Temple audit
2026-12-01. Approved visual reference: Mizuhara M0.8, user video 13.9s, 2316×1080: entrance, coffered ceiling, red/gold columns, veranda, return to courtyard visible. No measured FPS. Preserve M0.8 commit e90f601f41a2b97a4de4b5b5833eadf271215501.
Donor https://github.com/Leonxlnx/golden-temple commit 97fd9ec35ee5c0f02769addb4e35cb5e22f951dd, MIT copyright notice retained. Unsung pin 9f61b0d80b18c6cf661f72372545b3f9214fb455. Only procedural code and original HIGHFLY art used; verify other asset licenses individually before reuse.

## Disassembly / transfer matrix
| Donor source | Verified responsibility | HIGHFLY transfer |
|---|---|---|
| hall-lib.js | Mesher/Acc per-material batching, cbox bevel, lathe, sweep, extrude, bar, tint/AO | Shared geometry primitives, batch by material/sector |
| hall-roof.js | curved rise with arc-length sampling, sori warp, round/pan tiles, ridges, eaves, gables | Parameterized roof types; keep structural proxy aligned |
| hall-orn.js, hall-carve.js, hall-detail.js, hall-gable.js | giboshi, rosette, onigawara, kaerumata, gegyo, relief vines/flowers, metal hardware | Ornament library and crest variants |
| hall-bracket.js | stepped projecting wood assemblies | Reusable tokyou under eaves |
| hall-body.js (616 lines) | podium, treads, veranda, rails, columns, bay types, interior shell, upper shell, brackets | M08 shell; M09 columns and bracketing applied to original dojo and shrine-hall |
| hall-kara.js, hall-stair.js | ceremonial curved porch, chidori gable, stair balustrade | Gate and entrance specialization |
| hall-mats.js | analytic AO, weathering, aged gilt, lacquer microdetail | M08 AO/tint bridge to Unsung; full donor shaders not yet ported |
| pagoda.js (981 lines), pagoda-parts.js (546) | per-storey parametric proportions, roof profiles, tile parts, spire, instancing | Next specialized pagoda generator; never just stack boxes |
| buildings.js (436), buildings-arch.js (568), buildings-halls.js (693) | corridor, gate, bell tower, pavilion, wall bays, reusable roof/body patterns | Adapt hallBuilding, wallBay, and kit to original town buildings |
| props.js (368), props-stone.js (414) | lanterns, bells, incense vessels, stonework, instancing, light placement | Shared prop catalog with mobile light budgets |
| interior.js (607), interior-arch.js (215), interior-sdf.js (262), interior-shapes.js (436), interior-hang.js | sanctuary composition, sculpture SDF, altar, ceiling, screens, canopy, lanterns | Future offline sculpture bake and original HIGHFLY figures; no runtime SDF on phone |
| bridge.js (1518 lines) | detailed procedural bridge | Adapt to actual shared terrain/deck record; no cosmetic-only collision |

## Acceptance rules
- Each building uses a semantic blueprint: footprint, bays, load-bearing posts, roofs, rooms, circulation, ornament hierarchy and materials; transform all local coordinates consistently.
- Preserve regional identity; no Golden Temple clone pasted everywhere. Temples ceremonial, dojo timber/training, castle stone tenshu and defensive geometry, merchant house modest.
- M09 upper addition is a fictional explorable floor, not a historically faithful second floor of the donor. Original donor upper shell decorative; no stairs or playable interior built.
- Bake complex mesh offline, use compact buffers, sector culling, LOD; measure GPU/CPU/thermal performance on S23 Ultra. Near/far culling alone does not release memory. 50–60 FPS objective not guarantee.
- Collision uses shared stair/slab records and simplified structural shells; test entry, ascent, descent, landing, continuity, and rendering. Decorative collisions remain incremental.
- Maintain versioned backups, publish only validated build; browser/Android acceptance separate from CPU QA.
## Next priorities
1. Upper chamber + M09 two original variant prototypes, validate on device.
2. Pagoda kit: donor roof/storey proportions and original interior circulation with actual safe stairs, not historical claim.
3. Castle: facade bays, authentic structural proportions, distinct interior; preserve M07 access.
4. Gates, bridges, lanterns, homes, workshops and gardens; full original map.
5. Offline sculptural geometry, material fidelity, light and vegetation; profile GPU and memory.
