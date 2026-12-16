import { atelier } from './atelier'
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import {
  appliquer, classe, ficheVide, gainDe, niveau, rang, statDe,
} from './regles'
import type { Butin, Fiche, Stat, Vue } from '../types'

const PANE = 'rpg-stats'
const TITRE = 'Fiche de personnage'
const CLE = 'fiche'
const MINUTE = 60 * 1000

const vue = atom(
  { plugin: 'rpg-stats', key: 'vue' } as const,
  {
    nom: 'Héros',
    fiche: ficheVide(),
    session: { debut: 0, xp: 0, coups: 0, degats: 0, critiques: 0 },
    vitaux: {},
    butin: [],
  } as Vue,
  { shape: 'vue-1' },
)

/** Lit la fiche du store, la transforme et la réécrit, en réessayant si une autre session l'a changée entre-temps. */
async function changerFiche($: EngineInterface, fn: (f: Fiche) => Fiche): Promise<{ avant: Fiche; apres: Fiche }> {
  for (let essai = 0; essai < 5; essai++) {
    const lu = (await $.store.get(CLE, { isVersioned: true })) as { value?: Fiche; version: number }
    const avant = { ...ficheVide(), ...(lu.value ?? {}) }
    avant.comptes = { ...ficheVide().comptes, ...avant.comptes }
    const apres = fn(avant)
    const r = await $.store.set(CLE, apres, { ifVersion: lu.version })
    if (r.isSet) return { avant, apres }
  }
  const f = ((await $.store.get(CLE)) as Fiche | undefined) ?? ficheVide()
  return { avant: f, apres: f }
}

async function lireVitaux($: EngineInterface): Promise<Vue['vitaux']> {
  try {
    const u = await $.session.usage()
    const cinq = u.rateLimits.find(r => r.kind === 'five_hour')
    return {
      contexte: u.context.percent === undefined ? undefined : Math.max(0, 100 - u.context.percent),
      endurance: cinq ? Math.max(0, 100 - cinq.percentUsed) : undefined,
      or: u.cost?.usd,
    }
  } catch {
    return {}
  }
}

async function gagner($: EngineInterface, stat: Stat | null, b: Butin) {
  const { avant, apres } = await changerFiche($, f => appliquer(f, stat, b))
  const vitaux = await lireVitaux($)
  const nAvant = niveau(avant.xp).niveau
  const nApres = niveau(apres.xp).niveau
  const lignes: Butin[] = [b]
  if (nApres > nAvant) {
    lignes.unshift({ xp: 0, texte: `Niveau ${nApres} ! ${rang(nApres)}`, genre: 'niveau' })
    $.ui.toast(`⬆ Niveau ${nApres} ! ${rang(nApres)} — ${classe(apres)}`)
  }
  await update($, vue, (v: Vue) => ({
    ...v,
    fiche: apres,
    vitaux,
    session: {
      ...v.session,
      xp: v.session.xp + b.xp,
      coups: v.session.coups + (stat && stat !== 'CON' ? 1 : 0),
      degats: v.session.degats + (b.genre === 'degat' ? 1 : 0),
      critiques: v.session.critiques + (b.genre === 'critique' || b.genre === 'quete' ? 1 : 0),
    },
    butin: [...lignes, ...v.butin].slice(0, 8),
  }))
}

function nomCourt(chemin: unknown): string | undefined {
  return typeof chemin === 'string' ? chemin.split(/[\\/]/).pop() : undefined
}

function duree(ms: number): string {
  const min = Math.max(0, Math.floor(ms / MINUTE))
  return min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'rpg', description: 'Ouvre la fiche de personnage' })
    try {
      const u = await $.session.usage()
      const deja = await read($, vue)
      let nom = deja.nom
      const git = await $.process.run(['git', 'config', 'user.name'], { timeoutMs: 5000 }).catch(() => undefined)
      if (git && git.exitCode === 0 && git.stdout.trim()) nom = git.stdout.trim()
      // Un rechargement du mod rejoue session.start : ne compter la session qu'une fois.
      const nouvelle = deja.session.debut !== u.startedAt
      const { apres } = nouvelle
        ? await changerFiche($, f => ({ ...f, sessions: f.sessions + 1 }))
        : await changerFiche($, f => f)
      const vitaux = await lireVitaux($)
      await update($, vue, (v: Vue) => ({
        ...v,
        nom,
        fiche: apres,
        vitaux,
        session: nouvelle ? { debut: u.startedAt, xp: 0, coups: 0, degats: 0, critiques: 0 } : v.session,
        butin: nouvelle ? [] : v.butin,
      }))
    } catch {
      // La fiche reste celle par défaut ; le jeu ne doit jamais gêner le travail.
    }
    $.clock.every(MINUTE, () => {
      void lireVitaux($).then(vitaux => update($, vue, (v: Vue) => ({ ...v, vitaux })))
    })
    void $.ui.open({ id: PANE, title: TITRE })
    return next(e)
  })

  on('command.run', { command: 'rpg' }, async $ => {
    await $.ui.open({ id: PANE, title: TITRE })
    return { text: 'Fiche de personnage ouverte.' }
  })

  on('prompt.submit', async ($, e, next) => {
    void gagner($, 'CON', { xp: 1, texte: 'Message envoyé', genre: 'gain' }).catch(() => undefined)
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    try {
      if (ran.deny !== undefined) return ran
      const brut = e as unknown as { command?: unknown; file_path?: unknown; notebook_path?: unknown }
      if (ran.isError === true) {
        void gagner($, null, { xp: 0, texte: `${e.tool} a échoué`, genre: 'degat' }).catch(() => undefined)
        return ran
      }
      const commande = typeof brut.command === 'string' ? brut.command : undefined
      const b = gainDe(e.tool, commande, nomCourt(brut.file_path ?? brut.notebook_path))
      if (b) void gagner($, statDe(e.tool), b).catch(() => undefined)
    } catch {
      // idem : on ne touche jamais au résultat de l'outil
    }
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const v = await read($, vue)
    const maintenant = await $.clock.now()
    const largeur = (e as { props?: { bodyColumns?: number } }).props?.bodyColumns ?? 32
    const temps = v.session.debut ? duree(maintenant - v.session.debut) : '—'
    return (
      <Box flexDirection="column">
        {atelier(v, temps, largeur).map((ligne, i) => (
          <Text key={String(i)}>
            {ligne.map((m, j) => (
              <Text key={String(j)} color={m.couleur} bold={m.gras}>{m.texte}</Text>
            ))}
          </Text>
        ))}
      </Box>
    )
  })
}
