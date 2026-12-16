import type { Fiche } from '../types'
import { classe, niveau, rang, STATS } from './regles'

export function portrait(f: Fiche) {
  const metier = classe(f)
  const cle = STATS.find(s => s.classe === metier)?.cle ?? 'DEX'
  const titre = rang(niveau(f.xp).niveau)
  const palier = [30, 20, 10, 5, 1].find(n => rang(n) === titre) ?? 1
  return 'portraits/' + cle + palier + '.png'
}

// Le SVG de Desktop est limité à 131 072 caractères, PNG compris.
export function cadre(png: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="264" height="264" viewBox="0 0 264 264">
    <rect width="264" height="264" rx="6" fill="#15171a"/>
    <image x="4" y="4" width="256" height="256" href="data:image/png;base64,${png}"/>
    <rect x="4" y="4" width="256" height="256" fill="none" stroke="#997042"/>
    <path d="M4 33V4H33 M231 4H260V33 M260 231V260H231 M33 260H4V231" stroke="#eac487" stroke-width="3" fill="none"/>
    <path d="M120 259l12-8 12 8-12 5z" fill="#15171a"/>
    <path d="M126 258l6-4 6 4-6 4z" fill="#eac487"/>
  </svg>`
}
