import { portrait } from './portrait'
import { STATS, seuil } from './regles'
import { atelier, piste } from './atelier'
import { expect, test } from 'claude-code/testing'
import { MODE_EMPLOI } from './register'

import { appliquer, classe, ficheVide, gainDe, niveau, score, statDe } from './regles'

const PANE = {
  plugin: 'rpg-stats',
  component: 'Pane',
  requestId: 'rpg-stats',
  props: {
    title: 'Fiche de personnage', isFocused: false, bodyColumns: 40, placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 }, view: {},
  },
} as const

test('les règles : stats, gains, niveaux', () => {
  expect(statDe('Bash'))!.toBe('FOR')
  expect(statDe('Edit'))!.toBe('DEX')
  expect(statDe('Grep'))!.toBe('INT')
  expect(statDe('mcp__cb52__get_me'))!.toBe('SAG')
  expect(statDe('Agent'))!.toBe('CHA')
  expect(statDe('TaskStop'))!.toBe(null)
  expect(gainDe('Bash', 'git commit -m "x"')!.genre)!.toBe('critique')
  expect(gainDe('Bash', 'gh pr create --fill')!.xp)!.toBe(25)
  expect(gainDe('Edit', undefined, 'a.ts')!.texte)!.toBe('Edit a.ts')
  expect(niveau(0).niveau)!.toBe(1)
  expect(niveau(99).niveau)!.toBe(1)
  expect(niveau(100).niveau)!.toBe(2)
  expect(niveau(300).niveau)!.toBe(3)
  expect(score(400))!.toBe(20)
  let f = ficheVide()
  expect(classe(f))!.toBe('Vagabond sans classe')
  f = appliquer(f, 'DEX', { xp: 3, texte: 'Edit', genre: 'gain' })
  f = appliquer(f, null, { xp: 0, texte: 'Bash a échoué', genre: 'degat' })
  expect(f.xp)!.toBe(3)
  expect(f.degats)!.toBe(1)
  expect(classe(f))!.toBe('Ébéniste des fichiers')
})

test('la fiche se dessine partout', async ($, on) => {
  const fiche = { ...ficheVide(), xp: 1234, sessions: 7, comptes: { FOR: 400, DEX: 120, INT: 900, SAG: 30, CHA: 12, CON: 80 } }
  on('state.get', () => ({
    value: {
      value: { shape: 'vue-1', value: {
        nom: 'Testeur', fiche,
        session: { debut: 1000, xp: 42, coups: 10, degats: 1, critiques: 2 },
        vitaux: { contexte: 62, endurance: 80, or: 3.5 },
        butin: [{ xp: 0, texte: 'Niveau 5 ! Compagnon', genre: 'niveau' }, { xp: 3, texte: 'Edit a.ts', genre: 'gain' }],
      } },
      version: 1,
    },
  }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=' } }))
  on('clock.now', () => ({ value: 1000 + 75 * 60000 }))

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /Niveau 5 · Compagnon/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Érudit des archives/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /1 h 15/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /62 %/ })).toBeDefined()
    expect((await ui.find({ type: 'Link' }))?.props.href).toBe(MODE_EMPLOI)
    if (surface === 'desktop' || surface === 'terminal') {
      expect(await ui.find({ type: surface === 'desktop' ? 'Svg' : 'Image' })).toBeDefined()
    } else {
      expect(await ui.find({ type: 'Text', text: /▄█▀/ })).toBeDefined()
    }
    await ui.unmount()
  }
})

test('la fiche reste lisible aux seuils de largeur et de niveau', () => {
  const fiche = { ...ficheVide(), xp: 43500, comptes: { ...ficheVide().comptes, SAG: 900, FOR: 400 } }
  for (const w of [20, 24, 32, 33, 34, 40, 54]) {
    const lignes = atelier({
      nom: 'Long'.repeat(20), fiche,
      session: { debut: 1, xp: 200, coups: 123, degats: 0, critiques: 12 },
      vitaux: { contexte: 100, endurance: 0, or: 0 },
      butin: [{ xp: 3, genre: 'gain', texte: 'Edit ' + 'a'.repeat(80) }],
    }, '1 h 15', w).map(l => l.map(m => m.texte).join(''))
    expect(lignes.every(l => l.length <= w)).toBe(true)
    expect(lignes.some(l => l.includes('◆SAG'))).toBe(true)
    expect(lignes.some(l => /3\s000/.test(l))).toBe(true)
  }
  expect(piste(20, 30, 12, 'red')[0]!.texte).toBe('████████▸')
  expect(piste(30, 30, 12, 'red')[0]!.texte).toBe('████████████')
})

test('chaque classe possède cinq portraits aux seuils des rangs', () => {
  expect(portrait(ficheVide())).toBe('portraits/DEX1.png')
  for (const { cle } of STATS) {
    const f = ficheVide()
    f.comptes[cle] = 1
    for (const n of [1, 5, 10, 20, 30]) {
      f.xp = seuil(n)
      expect(portrait(f)).toBe('portraits/' + cle + n + '.png')
      f.xp = seuil(n + 1) - 1
      expect(portrait(f)).toBe('portraits/' + cle + n + '.png')
    }
  }
})

test('un portrait manquant laisse la fiche disponible', async ($, on) => {
  on('fs.read', () => ({ value: { base64: '' } }))
  on('clock.now', () => ({ value: 1 }))
  on('state.get', () => ({ value: { value: undefined, version: 0 } }))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Vagabond sans classe/ })).toBeDefined()
  expect(await ui.find({ type: 'Svg' })).toBe(undefined)
  await ui.unmount()
})

test('une session au repos rattrape la fiche partagée', async ($, on) => {
  const autre = { ...ficheVide(), xp: 5000, sessions: 9, comptes: { ...ficheVide().comptes, FOR: 300 } }
  on('store.get', () => ({ value: autre }))
  on('fs.read', () => ({ value: { base64: '' } }))
  on('clock.now', () => ({ value: 1 }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  // Le banc d'essai complète origin et presentation ; son type ne le dit pas.
  await $.command.run({ command: 'rpg', args: '' } as Parameters<typeof $.command.run>[0])
  const ui = await $.ui.mount({ ...PANE, surface: 'vscode' })
  expect(await ui.find({ type: 'Text', text: /Niveau 10 · Maître/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /9 sessions/ })).toBeDefined()
  await ui.unmount()
})
