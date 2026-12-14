// Liste des exercices créés automatiquement au tout premier lancement de l'app.

import type { Exercice } from '../types';
import { nouvelId } from '../lib/id';

type ExerciceDeDepart = Pick<Exercice, 'nom' | 'groupe' | 'materiel' | 'reposParDefautSec'>;

const LISTE: ExerciceDeDepart[] = [
  { nom: 'Traction supination', groupe: 'dos', materiel: 'poids_du_corps', reposParDefautSec: 120 },
  { nom: 'Traction pronation', groupe: 'dos', materiel: 'poids_du_corps', reposParDefautSec: 120 },
  { nom: 'Dips', groupe: 'triceps', materiel: 'poids_du_corps', reposParDefautSec: 120 },
  { nom: 'Curl biceps', groupe: 'biceps', materiel: 'halteres', reposParDefautSec: 90 },
  { nom: 'Curl marteau', groupe: 'biceps', materiel: 'halteres', reposParDefautSec: 90 },
  { nom: 'Pompes', groupe: 'pectoraux', materiel: 'poids_du_corps', reposParDefautSec: 90 },
  { nom: 'Développé couché', groupe: 'pectoraux', materiel: 'barre', reposParDefautSec: 180 },
  { nom: 'Squat', groupe: 'jambes', materiel: 'barre', reposParDefautSec: 180 },
  { nom: 'Soulevé de terre', groupe: 'dos', materiel: 'barre', reposParDefautSec: 180 },
  { nom: 'Développé militaire', groupe: 'epaules', materiel: 'barre', reposParDefautSec: 120 },
  { nom: 'Rowing barre', groupe: 'dos', materiel: 'barre', reposParDefautSec: 120 },
  { nom: 'Rowing haltère', groupe: 'dos', materiel: 'halteres', reposParDefautSec: 90 },
];

export function exercicesDeDepart(): Exercice[] {
  const maintenant = Date.now();
  return LISTE.map((e) => ({
    ...e,
    id: nouvelId(),
    archive: false,
    predefini: true,
    creeLe: maintenant,
  }));
}
