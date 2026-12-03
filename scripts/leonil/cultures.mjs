// Persistent design rules, not a claim that all cultures are implemented.
export const SETTLEMENTS=Object.freeze([
 ['Arvelia','aventureros y suministros'],['Valdoria','alimentos, cultivos y hierbas'],['Sylvaris','madera y cuero'],['Puertaria','pesca y materiales marinos'],['Ferrondral','minerales y fabricación'],['Lumeria','comercio y artesanía'],['Auralis','magia y conocimientos'],['Valtheria','defensa y entrenamiento']
].map(([name,economy])=>({name,economy,placement:'pending-survey'})));
export const CULTURES=Object.freeze({
 aetheria:{status:'r25-adaptation',structure:['ashlar','timber-frame','vault','pointed-arch'],roof:['curved-gable','cross-gable','tower'],materials:['limestone','marble','oak','slate','brass','glass','linen'],palette:['#312b65','#c9a25f','#d3bc99'],interior:['guild','tavern','forge','dwelling','shop','library']},
 monolith:{status:'design-only',structure:['sandstone','courtyard','vault','arcade'],roof:['dome','terrace'],materials:['sandstone','plaster','copper','ceramic','woven-cloth']},
 athenaion:{status:'design-only',structure:['doric','ionic','corinthian','pediment','stoa'],roof:['terracotta-gable'],materials:['marble','bronze','terracotta','mosaic']},
 mizuhara:{status:'design-only',structure:['post-and-beam','shoji','engawa','torii'],roof:['curved-eaves','pagoda'],materials:['cedar','lacquer','paper','tatami','gold']},
 celestia:{status:'design-only',structure:['marble-arcade','terrace','monumental-arch'],roof:['vault','dome'],materials:['ivory-marble','brass','crystal']},
 subterranean:{status:'design-only',structure:['rock-cut','vault','timber-support'],roof:['stone-vault'],materials:['granite','iron','copper','crystal']},
 elven:{status:'design-only',structure:['organic-curve','rib','living-tree'],roof:['leaf-vault'],materials:['carved-wood','stone','glass']},
 nexus:{status:'design-only',structure:['arcane-frame','crystal','cantilever'],roof:['faceted-dome'],materials:['stone','metal','crystal']}
});
export const RULES=Object.freeze({codeOnly:true,externalWorlds:false,externalModels:false,routeBeforeOrnament:true,stairRiserMax:.18,stairTreadMin:.30,landingMin:1.5,doors:'native-interact',retainOriginalTerrain:true,minimumMobileFps:40,targetMobileFps:60,visualApproval:'required'});
