export type Stat = 'FOR' | 'DEX' | 'INT' | 'SAG' | 'CHA' | 'CON'

/** La fiche qui dure d'une session à l'autre ($.store). */
export type Fiche = {
  xp: number
  comptes: Record<Stat, number>
  sessions: number
  degats: number
  critiques: number
  quetes: number
}

export type Butin = { xp: number; texte: string; genre: 'gain' | 'critique' | 'quete' | 'degat' | 'niveau' }

export type Vue = {
  nom: string
  fiche: Fiche
  session: { debut: number; xp: number; coups: number; degats: number; critiques: number }
  vitaux: { contexte?: number; endurance?: number; or?: number }
  butin: Butin[]
}

declare module 'claude-code' {
  interface PluginState {
    'rpg-stats': { vue: Shaped<Vue> }
  }
}
