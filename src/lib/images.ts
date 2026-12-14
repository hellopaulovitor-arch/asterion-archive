import {withBase} from './paths';
const themes:Record<string,string> = {
  'char-aldric':'aldric','char-sylvaris':'sylvaris','char-thorgar':'thorgar',
  'civ-abissais':'obs-calamidade','civ-cidadelas-de-ferrolume':'ferrolume','civ-eterianos':'obs-eterianos','civ-forjados':'ferrolume','civ-orcs':'orcs','civ-velaria-coroa-humana':'velaria','civ-verdemora-elfos':'verdemora','cre-elementais':'verdemora',
  'evt-grande-calamidade':'obs-calamidade','evt-imperio-asterion':'obs-hero','evt-queda-da-coroa':'obs-ruinas-asterion','evt-regressao-tecnologica':'arena',
  'fil-cosmognosia':'obs-hero','loc-ruinas-de-asterion':'obs-ruinas-asterion','loc-vale-disputado':'arena','loc-velaria':'velaria','mag-crise-ontologica':'obs-calamidade','mag-energia-ancestral-e-barreiras':'obs-hero','mag-ressonancia-cosmica':'obs-mapa-estelar','org-os-esquecidos':'obs-ruinas-asterion','rel-culto-lunar':'obs-eterianos','rel-culto-solar':'velaria',
  mundo:'obs-ruinas-asterion',historia:'obs-calamidade',povos:'verdemora',conhecimento:'obs-mapa-estelar'
};
export const imageFor=(id:string)=>withBase('/images/'+(themes[id]||'obs-biblioteca')+'.webp');
