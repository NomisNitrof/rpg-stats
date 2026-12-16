import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import {
  appliquer, barre, classe, ficheVide, gainDe, niveau, rang, score, statDe, STATS,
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

function nombre(n: number): string {
  return n.toLocaleString('fr-CA')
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
    const f = v.fiche
    const nv = niveau(f.xp)
    const titreSection = (t: string) => <Text bold dimColor>{`── ${t} ──`}</Text>
    const couleurPv = (p: number) => (p > 50 ? '#3fae6a' : p > 20 ? '#e0a030' : '#d9534f')
    const jauge = (part: number, max: number, couleur: string) => (
      <Text color={couleur}>{barre(Math.round((20 * part) / Math.max(1, max)))}</Text>
    )

    return (
      <Box flexDirection="column">
        <Text bold>{`⚔ ${v.nom}`}</Text>
        <Text>{`Niveau ${nv.niveau} · ${rang(nv.niveau)}`}</Text>
        <Text dimColor>{classe(f)}</Text>

        <Box flexDirection="column" marginTop={1}>
          <Text>{`✨ XP  ${nombre(f.xp - nv.depuis)} / ${nombre(nv.prochain - nv.depuis)}`}</Text>
          {jauge(f.xp - nv.depuis, nv.prochain - nv.depuis, '#b366d1')}
          {v.vitaux.contexte !== undefined && (
            <Box flexDirection="column">
              <Text>{`❤ PV (contexte restant)  ${Math.round(v.vitaux.contexte)} %`}</Text>
              {jauge(v.vitaux.contexte, 100, couleurPv(v.vitaux.contexte))}
            </Box>
          )}
          {v.vitaux.endurance !== undefined && (
            <Box flexDirection="column">
              <Text>{`✦ Mana (forfait 5 h)  ${Math.round(v.vitaux.endurance)} %`}</Text>
              {jauge(v.vitaux.endurance, 100, '#4a90d9')}
            </Box>
          )}
          {v.vitaux.or !== undefined && <Text>{`💰 Or dépensé  ${v.vitaux.or.toFixed(2).replace('.', ',')} $`}</Text>}
        </Box>

        <Box flexDirection="column" marginTop={1}>
          {titreSection('Caractéristiques')}
          {STATS.map(s => {
            const sc = score(f.comptes[s.cle])
            return (
              <Box key={s.cle} flexDirection="column">
                <Text>
                  <Text bold color={s.couleur}>{s.cle}</Text>
                  <Text>{` ${String(sc).padStart(2)} `}</Text>
                  <Text color={s.couleur}>{barre(sc)}</Text>
                </Text>
                <Text dimColor>{`   ${s.nom} · ${nombre(f.comptes[s.cle])} ${s.quoi}`}</Text>
              </Box>
            )
          })}
        </Box>

        <Box flexDirection="column" marginTop={1}>
          {titreSection('Combat en cours')}
          <Text>{`⏱ ${v.session.debut ? duree(maintenant - v.session.debut) : '—'} · +${nombre(v.session.xp)} XP · ${v.session.coups} coups`}</Text>
          <Text>{`🎯 ${v.session.critiques} critiques · 💥 ${v.session.degats} dégâts subis`}</Text>
        </Box>

        <Box flexDirection="column" marginTop={1}>
          {titreSection('Butin récent')}
          {v.butin.length === 0 && <Text dimColor>Rien encore. À l'ouvrage !</Text>}
          {v.butin.map((b, i) => (
            <Text key={String(i)}
              bold={b.genre === 'niveau' || b.genre === 'quete'}
              color={b.genre === 'degat' ? '#d9534f' : b.genre === 'niveau' ? '#b366d1' : b.genre === 'quete' || b.genre === 'critique' ? '#e0a030' : undefined}
              dimColor={b.genre === 'gain'}>
              {b.genre === 'niveau' ? `⬆ ${b.texte}` : b.genre === 'degat' ? `💥 ${b.texte}` : `+${b.xp} XP  ${b.texte}`}
            </Text>
          ))}
        </Box>

        <Box flexDirection="column" marginTop={1}>
          {titreSection('Palmarès')}
          <Text dimColor>{`${f.sessions} sessions · ${f.quetes} quêtes (PR) · ${f.critiques} commits · ${f.degats} dégâts`}</Text>
        </Box>
      </Box>
    )
  })
}
