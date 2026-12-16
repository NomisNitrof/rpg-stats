import type { Butin, Fiche, Stat } from '../types'

export const STATS: { cle: Stat; nom: string; quoi: string; classe: string; couleur: string }[] = [
  { cle: 'FOR', nom: 'Force', quoi: 'commandes', classe: 'Bûcheron du terminal', couleur: '#d9534f' },
  { cle: 'DEX', nom: 'Dextérité', quoi: 'fichiers modifiés', classe: 'Ébéniste des fichiers', couleur: '#e0a030' },
  { cle: 'INT', nom: 'Intelligence', quoi: 'lectures et recherches', classe: 'Érudit des archives', couleur: '#4a90d9' },
  { cle: 'SAG', nom: 'Sagesse', quoi: 'connecteurs', classe: 'Druide des connecteurs', couleur: '#3fae6a' },
  { cle: 'CHA', nom: 'Charisme', quoi: 'agents et sessions', classe: 'Barde invocateur', couleur: '#b366d1' },
  { cle: 'CON', nom: 'Constitution', quoi: 'messages envoyés', classe: 'Paladin infatigable', couleur: '#8d8d8d' },
]

const XP_PAR_STAT: Record<Stat, number> = { FOR: 2, DEX: 3, INT: 1, SAG: 2, CHA: 5, CON: 1 }

export function ficheVide(): Fiche {
  return {
    xp: 0,
    comptes: { FOR: 0, DEX: 0, INT: 0, SAG: 0, CHA: 0, CON: 0 },
    sessions: 0, degats: 0, critiques: 0, quetes: 0,
  }
}

/** La caractéristique qu'un outil fait monter ; null pour un outil qui ne compte pas. */
export function statDe(outil: string): Stat | null {
  if (outil === 'Bash' || outil === 'PowerShell') return 'FOR'
  if (outil === 'Edit' || outil === 'Write' || outil === 'NotebookEdit') return 'DEX'
  if (['Read', 'Grep', 'Glob', 'WebFetch', 'WebSearch'].includes(outil)) return 'INT'
  if (['Agent', 'Task', 'SendMessage', 'Workflow', 'Skill'].includes(outil)) return 'CHA'
  if (outil.startsWith('mcp__ccd_session')) return 'CHA'
  if (outil.startsWith('mcp__ccd_') || outil.startsWith('mcp__Claude_Browser')) return 'SAG'
  if (outil.startsWith('mcp__')) return 'SAG'
  return null
}

/** Ce qu'un appel réussi rapporte. */
export function gainDe(outil: string, commande?: string, cible?: string): Butin | null {
  const stat = statDe(outil)
  if (!stat) return null
  if (stat === 'FOR' && commande) {
    if (/\bgh\s+pr\s+create\b/.test(commande)) return { xp: 25, texte: 'Quête accomplie : PR ouverte', genre: 'quete' }
    if (/\bgit\s+commit\b/.test(commande)) return { xp: 10, texte: 'Coup critique : commit', genre: 'critique' }
  }
  const court = outil.startsWith('mcp__') ? outil.split('__').slice(-1)[0]! : outil
  return { xp: XP_PAR_STAT[stat], texte: cible ? `${court} ${cible}` : court, genre: 'gain' }
}

/** XP qu'il faut avoir pour atteindre le niveau n (1 → 0, 2 → 100, 3 → 300, 4 → 600…). */
export function seuil(n: number): number {
  return 50 * n * (n - 1)
}

export function niveau(xp: number): { niveau: number; depuis: number; prochain: number } {
  let n = 1
  while (seuil(n + 1) <= xp) n++
  return { niveau: n, depuis: seuil(n), prochain: seuil(n + 1) }
}

export function rang(n: number): string {
  if (n >= 30) return "Légende de l'atelier"
  if (n >= 20) return 'Maître ébéniste'
  if (n >= 10) return 'Maître'
  if (n >= 5) return 'Compagnon'
  return 'Apprenti'
}

/** Le score affiché : la racine du nombre d'actions, comme un dé qu'on améliore lentement. */
export function score(compte: number): number {
  return Math.floor(Math.sqrt(Math.max(0, compte)))
}

export function classe(f: Fiche): string {
  let meilleur = STATS[0]!
  for (const s of STATS) if (f.comptes[s.cle] > f.comptes[meilleur.cle]) meilleur = s
  return f.comptes[meilleur.cle] === 0 ? 'Vagabond sans classe' : meilleur.classe
}

/** Applique un gain à la fiche, sans la muter. */
export function appliquer(f: Fiche, stat: Stat | null, b: Butin): Fiche {
  const comptes = stat ? { ...f.comptes, [stat]: f.comptes[stat] + 1 } : f.comptes
  return {
    ...f,
    xp: f.xp + b.xp,
    comptes,
    degats: f.degats + (b.genre === 'degat' ? 1 : 0),
    critiques: f.critiques + (b.genre === 'critique' ? 1 : 0),
    quetes: f.quetes + (b.genre === 'quete' ? 1 : 0),
  }
}

export function barre(valeur: number, max = 20): string {
  const n = Math.max(0, Math.min(max, valeur))
  return '█'.repeat(n) + '░'.repeat(max - n)
}
