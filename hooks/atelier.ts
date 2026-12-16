import { classe, niveau, rang, score, STATS } from './regles'
import type { Vue } from '../types'

const or = '#edb653', gris = '#8995aa', vert = '#4cc79a', rouge = '#f36b73'
const bleu = '#62b4ef', mauve = '#bb91fa'
const teintes = [rouge, or, bleu, vert, mauve, '#9faec8']
const coiffes = [
  ['  ▄████▄  ', ' ▟██▀▀██▙ ', ' ████████ '],
  ['   ▄▄▄▄▄  ', ' ▄██████▙ ', '▀▀███████ '],
  ['     ▄█▀  ', '   ▄███▄  ', '▀████████▀'],
  ['▙  ▄  ▄  ▟', ' ▀█▄██▄█▀ ', '  ██████  '],
  ['       ▄█▀', '  ▄████▀  ', ' ████████▀'],
  [' ▄  ▄▄  ▄ ', ' ████████ ', ' ▀██▄▄██▀ '],
  ['   ▄▄▄▄   ', '  ██████  ', ' ██▀▀▀▀██ '],
]
type Fragment = { texte: string; couleur?: string; gras: boolean }
const t = (texte: string, couleur?: string, gras = false): Fragment => ({ texte, couleur, gras })
const nombre = (n: number) => n.toLocaleString('fr-CA')
const espace = (n: number) => ' '.repeat(Math.max(0, n))

// Réserver deux colonnes pour les pictogrammes et les caractères larges.
export function court(s: string, max: number) {
  let res = '', taille = 0
  for (const c of s.replace(/[\x00-\x1f\x7f-\x9f]/g, ' ')) {
    taille += c.codePointAt(0)! >= 0x2e80 ? 2 : 1
    if (taille > max) return Array.from(res).slice(0, -1).join('') + '…'
    res += c
  }
  return res
}

export function piste(valeur: number, total: number, largeur: number, couleur: string) {
  const fraction = Math.min(1, Math.max(0, valeur / Math.max(1, total)))
  const pleins = fraction === 1 ? largeur : Math.floor(fraction * largeur)
  const pointe = pleins < largeur && fraction > 0 ? '▸' : ''
  return [t('█'.repeat(pleins) + pointe, couleur), t('─'.repeat(largeur - pleins - pointe.length), gris)]
}

export function atelier(v: Vue, duree: string, colonnes: number, photo = false) {
  const w = Math.min(54, Math.max(20, Math.floor(colonnes)))
  const lignes: Fragment[][] = []
  const ligne = (...m: Fragment[]) => lignes.push(m)
  const section = (nom: string) => ligne(t('◆ ' + nom + ' ', or, true), t('─'.repeat(w - nom.length - 3), gris))
  const duo = (a: string, b: string, couleur?: string) => {
    if (a.length + b.length >= w) {
      ligne(t(a, couleur, true))
      ligne(t(b))
      return
    }
    ligne(t(a, couleur, true), t(espace(Math.max(1, w - a.length - b.length)) + b))
  }
  const f = v.fiche, n = niveau(f.xp), s = v.session
  const metier = classe(f)
  const index = STATS.findIndex(x => x.classe === metier)
  const accent = teintes[index] ?? or
  const coiffe = coiffes[index] ?? coiffes[6]!
  const niveauTexte = 'Niveau ' + n.niveau + ' · ' + rang(n.niveau)
  const reste = n.prochain - f.xp
  const large = !photo && w >= 34 && niveauTexte.length <= w - 12
  const portrait = [...coiffe, ' █ ▀  ▀ █ ', '  ▙ ▄▄ ▟  ', ' ▄██▄▄██▄ ', '██▀ ▐▌ ▀██']
  const infos = [
    t(court(v.nom, w - (large ? 12 : 0)), undefined, true),
    t(niveauTexte, or, true), t(metier, accent),
    t(''), t(nombre(f.xp) + ' XP au total'),
    t('Prochain niveau', gris), t(nombre(reste) + ' XP à gagner', vert),
  ]
  if (large) {
    portrait.forEach((pixels, i) => ligne(t(pixels, i === 3 || i === 4 ? '#df996d' : accent), t('  '), infos[i]!))
  } else {
    ligne(infos[0]!)
    if (niveauTexte.length <= w) ligne(infos[1]!)
    else {
      ligne(t('Niveau ' + n.niveau, or, true))
      ligne(t(rang(n.niveau), or))
    }
    ligne(t(court(metier, w), accent))
    ligne(infos[4]!)
    ligne(infos[6]!)
  }

  const acquis = f.xp - n.depuis, palier = n.prochain - n.depuis
  duo('✦ XP', nombre(acquis) + ' / ' + nombre(palier), mauve)
  ligne(...piste(acquis, palier, w, mauve))
  const vital = (label: string, p: number | undefined, couleur: string) => {
    if (p === undefined) return
    const valeur = Math.min(100, Math.max(0, p))
    duo(label, Math.round(valeur) + ' %', valeur <= 20 ? rouge : couleur)
    ligne(...piste(valeur, 100, w, valeur <= 20 ? rouge : couleur))
  }
  vital(w < 22 ? '♥ PV' : '♥ PV · contexte', v.vitaux.contexte, vert)
  vital('♦ Mana · 5 h', v.vitaux.endurance, bleu)
  if (v.vitaux.or !== undefined) duo('◈ Or dépensé', v.vitaux.or.toFixed(2).replace('.', ',') + ' $', or)

  section('APTITUDES')
  const plafond = Math.max(20, ...STATS.map(x => score(f.comptes[x.cle])))
  const titres = ['commandes', 'fichiers', 'lectures', 'connexions', 'agents', 'messages']
  STATS.forEach(({ cle }, i) => {
    const compte = f.comptes[cle], sc = score(compte)
    const prefixe = (i === index ? '◆' : ' ') + cle + ' ' + String(sc).padStart(2) + ' '
    let suffixe = ' ' + nombre(compte) + (w >= 34 ? ' ' + titres[i] : '')
    if (suffixe.length + prefixe.length >= w) suffixe = ' ' + nombre(compte)
    const place = w - prefixe.length - Math.max(w >= 34 ? 16 : 5, suffixe.length)
    if (place < 1) {
      ligne(t(prefixe.trimEnd(), teintes[i], i === index))
      ligne(t(suffixe.trim()))
      return
    }
    ligne(t(prefixe, teintes[i], i === index), ...piste(sc, plafond, Math.max(1, place), teintes[i]!),
      t(espace(w - prefixe.length - place - suffixe.length) + suffixe))
  })

  section('COMBAT')
  duo('+' + nombre(s.xp) + ' XP', duree, vert)
  duo(nombre(s.coups) + ' coups', nombre(s.critiques) + ' crit.')
  duo('Dégâts subis', nombre(s.degats), s.degats ? rouge : undefined)
  section('BUTIN')
  if (!v.butin.length) ligne(t('À vos outils !', gris))
  for (const b of v.butin) {
    const special = b.genre !== 'gain'
    const couleur = b.genre === 'degat' ? rouge : b.genre === 'niveau' ? mauve : special ? or : vert
    const tag = b.genre === 'niveau' ? '↑' : b.genre === 'degat' ? '×' : '+' + b.xp + ' XP'
    ligne(t(tag + ' ', couleur, special), t(court(b.texte, w - tag.length - 1), special ? couleur : undefined, special))
  }
  section('PALMARÈS')
  duo(nombre(f.sessions) + ' sessions', nombre(f.quetes) + ' PR')
  duo(nombre(f.critiques) + ' commits', nombre(f.degats) + ' dégâts')
  return lignes
}
