import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Océan de nuit : un ciel étoilé, une lune, des vagues lentes et un petit navire.
// Quand l'app est en mode clair, la même scène passe de jour : un soleil voilé et des nuages.
const SCENE_NAME = 'ocean-nuit'

// --- Couleurs de l'app, dans ses deux modes : bleu nuit, et bleu de plein jour ---
const { theme, problems } = makeColors({
  label: 'Océan de nuit',
  dark: {
    roles: { accent: '#5aa9e6', danger: '#e06c5a', success: '#5fb37a', warning: '#e0a63a', pro: '#9b7fd4' },
    gray: {
      anchors: {
        'surface-0': '#0a1424',
        'surface-1': '#0f1b2e',
        'surface-2': '#132238',
        'surface-3': '#17273e',
        'text-primary': '#e8eef7',
        'text-secondary': '#c2cddd',
        'text-muted': '#9aa8bc',
      },
    },
  },
  light: {
    roles: { accent: '#2a78ad', danger: '#b94a3a', success: '#38834f', warning: '#9c6a12', pro: '#6a4bb0' },
    git: { added: '#2f7d45', removed: '#b83a3a', modified: '#8f6410', merged: '#6d4fc0', closed: '#b83a3a', conflicting: '#a8501c', draft: '#56687a' },
    gray: {
      anchors: {
        'surface-0': '#f4f8fa',
        'surface-1': '#f8fafb',
        'surface-2': '#fdfefe', // le même que surface-3 : l'app les peint pareil en clair
        'surface-3': '#fdfefe',
        'text-primary': '#0f1f2b',
        'text-secondary': '#36495a',
        'text-muted': '#485b6a',
      },
    },
  },
})

// --- Les couleurs de la scène, [de nuit, de jour] ---
// Le dessin ne connaît que leur nom ; la scène choisit la colonne selon le mode clair ou sombre de l'app.
const INK = {
  // Ciel et mer
  sky0: ['#03070f', '#9fbdd3'],
  sky1: ['#081329', '#c6d9e3'],
  sky2: ['#16294a', '#eceee6'],
  sea0: ['#0c1d38', '#b4ccd6'],
  sea1: ['#02060d', '#7da3b6'],
  wave1: ['#0b1b35', '#a9c4d0'],
  wave2: ['#09172e', '#98b8c7'],
  crest2: ['#1a3358', '#bcd2dc'],
  wave3: ['#071326', '#8db0c0'],
  crest3: ['#16304f', '#b3cdd8'],
  wave4: ['#040c1a', '#80a6b9'],
  crest4: ['#122845', '#a8c5d2'],
  haze: ['#7896c8', '#ffffff'],
  glint: ['#f3ecd2', '#fffaea'],
  // Navire
  hull: ['#040a16', '#5d473c'],
  plank: ['#12233f', '#86695a'],
  rope: ['#0a1528', '#8d7b6d'],
  sail: ['#060e1d', '#f1e9d9'],
  rim: ['#27446c', '#c7b697'],
  flag: ['#060e1d', '#b9655a'],
  window: ['#ffcf7a', '#f3e3bb'],
  flame: ['#ffd98f', '#f0dcae'],
  // Îles
  sand: ['#0a172e', '#e0d3b1'],
  sandRim: ['#223f68', '#f3ebd4'],
  trunk: ['#0a172e', '#8f755e'],
  palm: ['#0a172e', '#5f8b73'],
  rock: ['#0a172e', '#8c9aa5'],
  rockRim: ['#223f68', '#b7c3ca'],
  rockEdge: ['#2a4a74', '#d3dce0'],
  hill: ['#0a172e', '#86a894'],
  hillRim: ['#223f68', '#aac4b4'],
  tree: ['#0a172e', '#6b917c'],
  islet: ['#0a172e', '#93aa9a'],
  isletRim: ['#223f68', '#b3c6b8'],
  tower: ['#0a172e', '#f4eee2'],
  towerRim: ['#223f68', '#cdc2b1'],
  roof: ['#0a172e', '#bd6f63'],
  // Oiseaux
  wingFar: ['#34455f', '#8898a5'],
  gull: ['#4a5d7c', '#eef1f1'],
  wingNear: ['#5a6f90', '#b1bec8'],
  wingTip: ['#222f48', '#4d5a66'],
  legs: ['#3f4f6b', '#b08a55'],
  albatross: ['#4f6385', '#647888'],
  // Effets ; de jour, l'eau projetée est blanche avec un fin contour bleu, pour se voir sur le ciel comme sur la mer
  smoke0: ['#8391ab', '#a3b6c2'],
  smoke1: ['#66748f', '#b1c1cb'],
  smoke2: ['#4e5a72', '#c3d0d7'],
  jet0: ['#b4c4dc', '#ffffff'],
  jet1: ['#9fb2cf', '#ffffff'],
  jet2: ['#7f95b8', '#eaf3f6'],
  jetEdge: ['none', '#8fb4c5'],
  drop: ['#9fb2cf', '#ffffff'],
  dropEdge: ['none', '#7fa7ba'],
  foam: ['#8ea3c2', '#eef6f9'],
  ball: ['#b8c6dc', '#3d3a3c'],
  ballTrail: ['#8ea3c2', '#7f8d97'],
  breeze: ['#7e93b5', '#8aa2b1'],
  gustLine: ['#5a6f90', '#8aa2b1'],
  whale0: ['#0a1628', '#5c7687'],
  whale1: ['#050b17', '#465f70'],
  whaleRim: ['#4a6a96', '#90a8b5'],
  dolphin: ['#1a3054', '#728b9b'],
  dolphinRim: ['#5a7aa8', '#51697a'],
} as const

// Une couleur de la scène, par son nom : C.sail donne « var(--sail) ».
const C = Object.fromEntries(Object.keys(INK).map(name => [name, `var(--${name})`])) as Record<keyof typeof INK, string>
const inks = (column: 0 | 1) => Object.entries(INK).map(([name, pair]) => `--${name}: ${pair[column]};`).join(' ')

// Ce qui n'existe que de nuit (les étoiles, les chauves-souris), ou que de jour (les nuages, les hirondelles).
const night = (svg: string) => `<g class="night">${svg}</g>`
const day = (svg: string) => `<g class="day">${svg}</g>`

// --- La scène, construite une seule fois ---

// Une vague : une ligne ondulée de 0 à 3200, fermée vers le bas.
function wave(y: number, amp: number, period: number): string {
  const half = period / 2
  let d = `M0 ${y} Q${period / 4} ${y - amp} ${half} ${y}`
  for (let x = period; x <= 3200; x += half) {
    d += ` T${x} ${y}`
  }
  return d + ' L3200 1010 L0 1010 Z'
}

// Étoiles placées au hasard, mais toujours au même endroit (graine fixe).
function stars(): string {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  let out = ''
  for (let i = 0; i < 80; i++) {
    const x = Math.round(rand() * 1600)
    const y = Math.round(rand() * 540)
    const r = (0.6 + rand() * 1.3).toFixed(1)
    const o = (0.35 + rand() * 0.6).toFixed(2)
    const cls = i % 5 === 0 ? ` class="tw${(i / 5) % 3}"` : ''
    out += `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"${cls}/>`
  }
  return out
}

// Reflet de la lune sur l'eau : des traits qui scintillent doucement.
function reflection(): string {
  let out = ''
  for (let i = 0; i < 14; i++) {
    const y = 615 + i * 22
    const w = 18 + i * 7
    const x = 1180 - w / 2 + (i % 2 === 0 ? -6 : 6)
    out += `<rect x="${x}" y="${y}" width="${w}" height="2.5" rx="1.2" class="sh${i % 3}"/>`
  }
  return out
}

// Les nuages du jour : [x, y, taille, opacité]. Chaque rangée est dessinée deux fois, à 1700 d'écart,
// pour glisser vers la gauche et recommencer sans que ça se voie.
type Cloud = readonly [number, number, number, number]
const NEAR_CLOUDS: readonly Cloud[] = [[120, 210, 1.5, 0.8], [980, 330, 1.25, 0.6], [1420, 250, 1.6, 0.75]]
const FAR_CLOUDS: readonly Cloud[] = [[620, 130, 1.05, 0.65], [360, 400, 0.85, 0.5]]
function clouds(row: readonly Cloud[], cls: string, mirrored: boolean): string {
  const drawn = [0, 1700].flatMap(shift => row.map(([x, y, size, opacity]) =>
    `<g transform="translate(${x + shift} ${y}) scale(${mirrored ? -size : size} ${size})" opacity="${opacity}">`
    + `<path d="M-6 2 Q-34 1 -31 -14 Q-28 -29 -8 -27 Q-3 -50 24 -47 Q42 -68 68 -53 Q84 -60 97 -44 Q122 -45 124 -24 Q150 -26 153 -10 Q153 2 130 2 Z" fill="url(#cloud)"/>`
    + `<path d="M24 -47 Q42 -68 68 -53" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/></g>`))
  return `<g class="${cls}">${drawn.join('')}</g>`
}

const STARS = stars()
const CLOUDS = clouds(NEAR_CLOUDS, 'cl1', false) + clouds(FAR_CLOUDS, 'cl2', true)
const REFLECTION = reflection()
const WAVE1 = wave(612, 4, 200)
const WAVE2 = wave(665, 8, 320)
const WAVE3 = wave(760, 14, 480)
const WAVE4 = wave(880, 22, 640)

// --- Le navire ---
// Posé sur y = 0, la proue à droite : c'est par là qu'il avance (les îles viennent à sa rencontre).
// Une voile carrée sous sa vergue, gonflée vers l'avant : centre, haut, bas, demi-largeurs en haut et en bas, creux.
function squareSail(cx: number, top: number, bottom: number, halfTop: number, halfBottom: number, belly: number): string {
  const mid = (top + bottom) / 2
  const front = `Q${cx + halfTop + belly} ${mid} ${cx + halfBottom} ${bottom}`
  return `<g class="sail"><path d="M${cx - halfTop} ${top} L${cx + halfTop} ${top} ${front} Q${cx + 2} ${bottom - 6} ${cx - halfBottom} ${bottom} Q${cx - halfBottom + belly} ${mid} ${cx - halfTop} ${top} Z" fill="${C.sail}"/>`
    + `<path d="M${cx + halfTop} ${top} ${front}" fill="none" stroke="${C.rim}" stroke-width="0.9"/></g>`
    + `<path d="M${cx - halfTop - 2} ${top} L${cx + halfTop + 2} ${top}" stroke="${C.hull}" stroke-width="1.6" stroke-linecap="round"/>`
}

const SHIP = `<!-- cordages -->
<path d="M-2 -98 L32 -84 L84 -35 M-2 -98 L-34 -76 L-58 -30 M-34 -76 L-12 -20 M-2 -98 L18 -17 M32 -84 L52 -22" fill="none" stroke="${C.rope}" stroke-width="0.8"/>
<!-- mats et beaupre -->
<g stroke="${C.hull}" stroke-linecap="round"><path d="M-2 -15 L-2 -100" stroke-width="3"/><path d="M-34 -18 L-34 -78" stroke-width="2.4"/><path d="M32 -16 L32 -86" stroke-width="2.6"/><path d="M50 -20 L85 -35" stroke-width="2.4"/></g>
<!-- voiles -->
<path d="M35 -72 L81 -34 Q62 -34 49 -27 Q48 -50 35 -72 Z" fill="${C.sail}"/>
<path d="M35 -72 L81 -34" stroke="${C.rim}" stroke-width="0.9"/>
<path class="sail aft" d="M-35 -50 L-53 -57 Q-53 -42 -59 -31 L-35 -27 Z" fill="${C.sail}"/>
${squareSail(-34, -73, -53, 8, 10, 5)}
${squareSail(-2, -56, -25, 15, 17, 8)}
${squareSail(-2, -88, -59, 11, 15, 7)}
${squareSail(32, -50, -24, 11, 13, 7)}
${squareSail(32, -77, -53, 8, 11, 6)}
<path class="flag" d="M-2 -101 Q6 -104 12 -100 T25 -100 Q14 -95 -2 -95 Z" fill="${C.flag}"/>
<!-- coque -->
<path d="M-63 -31 L-38 -27 L-36 -18 Q0 -11 34 -16 L37 -21 L60 -24 Q56 -8 43 2 L-48 2 Q-57 -10 -63 -31 Z" fill="${C.hull}"/>
<path d="M-63 -31 L-38 -27 L-36 -18 Q0 -11 34 -16 L37 -21 L60 -24" fill="none" stroke="${C.rim}" stroke-width="1"/>
<path d="M-57 -14 Q0 -3 55 -13" fill="none" stroke="${C.plank}" stroke-width="1"/>
<g fill="${C.window}" opacity="0.6"><rect x="-56" y="-23.5" width="3" height="3.6" rx="0.6"/><rect x="-50.5" y="-22.6" width="3" height="3.6" rx="0.6"/><rect x="-45" y="-21.8" width="3" height="3.6" rx="0.6"/></g>
<!-- lanterne, a l'arriere -->
<path d="M-62 -31 L-64 -39" stroke="${C.hull}" stroke-width="1.6"/>
<g class="lamp">
<circle class="halo" cx="-64" cy="-41" r="14" fill="url(#lamp)"/>
<circle cx="-64" cy="-41" r="2.2" fill="${C.flame}"/>
</g>`

// --- Outils de mouvement ---
// Une animation calculée point par point : `at` donne le style à chaque instant t, de 0 à 1.
function keyframes(name: string, steps: number, at: (t: number) => string): string {
  return `@keyframes ${name} {\n${Array.from({ length: steps + 1 }, (_, i) => `${((100 * i) / steps).toFixed(1)}% { ${at(i / steps)} }`).join('\n')}\n}\n`
}

// Passe en douceur de 0 (avant a) à 1 (après b).
function ramp(a: number, b: number, t: number): number {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

// Une goutte lancée de (x, y) : une vraie course en cloche.
const dropKeyframes = (name: string, x: number, y: number, dx: number, height: number) =>
  keyframes(name, 12, t => `opacity: ${(0.85 * ramp(0, 0.05, t) * (1 - ramp(0.8, 1, t))).toFixed(2)}; transform: translate(${(x + dx * t).toFixed(1)}px, ${(y - 4 * height * t * (1 - t)).toFixed(1)}px);`)

// La gerbe d'eau, commune à tous les effets : [écart, hauteur, rayon] de chaque goutte.
const SPLASH_DROPS = [[-30, 34, 1.7], [-18, 48, 2], [-7, 58, 1.6], [8, 54, 2], [19, 42, 1.8], [33, 30, 1.6], [-42, 18, 1.4], [44, 17, 1.3]] as const
// [angle, hauteur, demi-largeur, retard] de chaque panache.
const SPLASH_JETS = [[-24, 26, 5, 0.05], [24, 24, 5, 0.08], [0, 46, 7, 0], [-10, 34, 5, 0.03], [12, 31, 5, 0.05]] as const
const SPLASH_KEYFRAMES = keyframes('jet', 20, t => `opacity: ${(ramp(0, 0.06, t) * (1 - ramp(0.6, 1, t))).toFixed(2)}; transform: scale(${(0.7 + 0.6 * t).toFixed(2)}, ${Math.sin(Math.PI * t ** 0.62).toFixed(3)});`)
  + keyframes('ring', 10, t => `opacity: ${(0.55 * ramp(0, 0.1, t) * (1 - t)).toFixed(2)}; transform: scale(${(0.25 + 1.1 * (1 - (1 - t) ** 2)).toFixed(2)});`)
  + SPLASH_DROPS.map(([dx, height], i) => dropKeyframes(`drop${i}`, 0, 0, dx, height)).join('')

// Le saut du dauphin : il part sous l'eau, sort en cloche et replonge plus loin.
// Beaucoup de points pour une courbe sans cassure ; le corps suit toujours la pente de sa course.
const LEAP_STEPS = 24
const LEAP_KEYFRAMES = `@keyframes leap {
${Array.from({ length: LEAP_STEPS + 1 }, (_, i) => {
  const t = i / LEAP_STEPS
  const x = -140 + 280 * t
  const y = 70 - 712 * t * (1 - t) // sommet à -108
  const angle = Math.atan2(-712 * (1 - 2 * t), 280) * 180 / Math.PI
  const opacity = i === 0 || i === LEAP_STEPS ? 0 : 1
  return `${(100 * t).toFixed(2)}% { opacity: ${opacity}; transform: translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg); }`
}).join('\n')}
}`

// Ce que la scène reçoit en plus de son décor fixe, chaque partie à sa place.
type Parts = {
  island: string // l'île qui passe
  sky: string // les oiseaux, les étoiles filantes
  shipFx: string // ce qui bouge avec le navire (fumée du canon)
  shipSea: string // ce qui part du navire sur l'eau (gerbe du boulet)
  perched: string // les oiseaux posés sur le navire : ils bougent avec lui, réactions comprises
  perch: string // les mêmes en vol, vers le navire ou loin de lui
  front: string // devant tout (le dauphin)
}

// La scène entière : `extraStyle` reprend les animations là où elles en sont.
function sceneMarkup(extraStyle: string, parts: Parts): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${C.sky0}"/>
<stop offset="0.45" stop-color="${C.sky1}"/>
<stop offset="0.6" stop-color="${C.sky2}"/>
</linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${C.sea0}"/>
<stop offset="1" stop-color="${C.sea1}"/>
</linearGradient>
<radialGradient id="glow">
<stop offset="0" stop-color="#f3ecd2" stop-opacity="0.32"/>
<stop offset="1" stop-color="#f3ecd2" stop-opacity="0"/>
</radialGradient>
<radialGradient id="sunglow">
<stop offset="0" stop-color="#fff3d2" stop-opacity="0.8"/>
<stop offset="1" stop-color="#fff3d2" stop-opacity="0"/>
</radialGradient>
<linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff"/>
<stop offset="0.6" stop-color="#f4f7f8" stop-opacity="0.9"/>
<stop offset="1" stop-color="#dbe6ec" stop-opacity="0.35"/>
</linearGradient>
<radialGradient id="smoke">
<stop offset="0" stop-color="${C.smoke0}" stop-opacity="0.75"/>
<stop offset="0.55" stop-color="${C.smoke1}" stop-opacity="0.45"/>
<stop offset="1" stop-color="${C.smoke2}" stop-opacity="0"/>
</radialGradient>
<linearGradient id="jet" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${C.jet0}" stop-opacity="0.15"/>
<stop offset="0.5" stop-color="${C.jet1}" stop-opacity="0.6"/>
<stop offset="1" stop-color="${C.jet2}" stop-opacity="0.85"/>
</linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${C.whale0}"/>
<stop offset="1" stop-color="${C.whale1}"/>
</linearGradient>
<radialGradient id="lamp">
<stop offset="0" stop-color="#ffcf7a" stop-opacity="0.7"/>
<stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/>
</radialGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${C.haze}" stop-opacity="0"/>
<stop offset="0.5" stop-color="${C.haze}" stop-opacity="0.1"/>
<stop offset="1" stop-color="${C.haze}" stop-opacity="0"/>
</linearGradient>
<linearGradient id="beamL" x1="1" y1="0" x2="0" y2="0">
<stop class="ray" offset="0" stop-color="#ffe6a8" stop-opacity="0.22"/>
<stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/>
</linearGradient>
<linearGradient id="beamR" x1="0" y1="0" x2="1" y2="0">
<stop class="ray" offset="0" stop-color="#ffe6a8" stop-opacity="0.22"/>
<stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/>
</linearGradient>
<linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
<stop offset="1" stop-color="#ffffff" stop-opacity="0.9"/>
</linearGradient>
</defs>
<style>
/* la nuit, puis le jour en mode clair ; ce qui est cache continue de bouger, pour ne pas sauter au changement */
svg { ${inks(0)} }
.day { visibility: hidden; }
@media (prefers-color-scheme: light) {
svg { ${inks(1)} }
.day { visibility: visible; }
.night { visibility: hidden; }
.halo { opacity: 0.3; }
.ray { stop-opacity: 0.7; }
}
.tw0 { animation: tw 6s ease-in-out infinite; }
.tw1 { animation: tw 8s ease-in-out 2s infinite; }
.tw2 { animation: tw 7s ease-in-out 4s infinite; }
@keyframes tw { 0%, 100% { opacity: 0.9; } 50% { opacity: 0.25; } }
.sh0 { animation: sh 5s ease-in-out infinite; }
.sh1 { animation: sh 6s ease-in-out 1.5s infinite; }
.sh2 { animation: sh 7s ease-in-out 3s infinite; }
@keyframes sh { 0%, 100% { opacity: 0.55; } 50% { opacity: 0.15; } }
.w1 { animation: w1 90s linear infinite; }
.w2 { animation: w2 70s linear infinite; }
.w3 { animation: w3 55s linear infinite; }
.w4 { animation: w4 45s linear infinite; }
@keyframes w1 { to { transform: translateX(-800px); } }
@keyframes w2 { to { transform: translateX(-960px); } }
@keyframes w3 { to { transform: translateX(-960px); } }
@keyframes w4 { to { transform: translateX(-1280px); } }
.bob { animation: bob 9s ease-in-out infinite alternate; }
.bob2 { animation: bob 7s ease-in-out 1s infinite alternate; }
@keyframes bob { from { transform: translateY(-3px); } to { transform: translateY(4px); } }
/* point fixe : les oiseaux poses, dans un second groupe .ship, tanguent exactement avec lui */
.ship { transform-origin: 4px 2px; animation: rock 9s ease-in-out infinite; }
@keyframes rock {
0%, 100% { transform: rotate(-3deg) translateY(0px); }
30% { transform: rotate(0.5deg) translateY(-1.5px); }
55% { transform: rotate(2.8deg) translateY(0.5px); }
80% { transform: rotate(-0.5deg) translateY(-1px); }
}
.perkA { animation: perk 7s ease-in-out infinite; }
.perkB { animation: perk 9s ease-in-out 3s infinite; }
@keyframes perk { 0%, 62%, 100% { transform: rotate(0deg); } 68% { transform: rotate(9deg); } 74% { transform: rotate(9deg); } 80% { transform: rotate(-5deg); } 88% { transform: rotate(0deg); } }
.dangle { animation: dangle 3.4s ease-in-out infinite alternate; }
@keyframes dangle { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
@keyframes poseOn { from { opacity: 0; } to { opacity: 1; } }
@keyframes poseOff { from { opacity: 1; } to { opacity: 0; } }
.cl1 { animation: drift 420s linear infinite; }
.cl2 { animation: drift 300s linear infinite; }
@keyframes drift { to { transform: translateX(-1700px); } }
.shippos { transform: translate(430px, 615px); }
@media (max-aspect-ratio: 9/10) {
.mx, .rx { transform: translateX(-160px); }
.shippos { transform: translate(590px, 615px); }
}
@media (max-aspect-ratio: 3/5) {
.mx, .rx { transform: translateX(-220px); }
.shippos { transform: translate(650px, 615px); }
}
@media (min-aspect-ratio: 2/1) {
.mx { transform: translateY(60px); }
}
.lamp { animation: lamp 5s ease-in-out infinite alternate; }
@keyframes lamp { from { opacity: 0.6; } to { opacity: 1; } }
.shoot { animation: shoot 28s linear 6s infinite; }
@keyframes shoot {
0%, 90% { opacity: 0; transform: translate(0px, 0px); }
91% { opacity: 1; }
95% { opacity: 0; transform: translate(360px, 130px); }
100% { opacity: 0; transform: translate(360px, 130px); }
}
.beacon { animation: beacon 3s ease-in-out infinite alternate; }
@keyframes beacon { from { opacity: 0.35; } to { opacity: 1; } }
.flapA { animation: cruise 5.6s ease-in-out infinite; }
.flapB { animation: cruise 6.2s ease-in-out 2.1s infinite; }
.flapC { animation: cruise 5.1s ease-in-out 3.7s infinite; }
@keyframes cruise { 0%, 14%, 28%, 42%, 56% { transform: scaleY(1); } 7%, 21%, 35%, 49% { transform: scaleY(-0.65); } 64% { transform: scaleY(0.42); } 92% { transform: scaleY(0.5); } 100% { transform: scaleY(1); } }
.lift { animation-name: lift; }
@keyframes lift { 0%, 14%, 28%, 42%, 56% { transform: translateY(1.2px); } 7%, 21%, 35%, 49% { transform: translateY(-1.2px); } 64% { transform: translateY(0px); } 92% { transform: translateY(3px); } 100% { transform: translateY(1.2px); } }
@keyframes flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(-0.65); } }
.bat1 { animation: batwing 0.4s ease-in-out infinite alternate; }
.bat2 { animation: batwing 0.36s ease-in-out 0.1s infinite alternate; }
.bat3 { animation: batwing 0.44s ease-in-out 0.3s infinite alternate; }
@keyframes batwing { from { transform: rotate(24deg); } to { transform: rotate(-28deg); } }
.batlift { animation-name: batlift; }
@keyframes batlift { from { transform: translateY(1.5px); } to { transform: translateY(-1.5px); } }
.glideA { animation: glide 3.2s ease-in-out infinite alternate; }
.glideB { animation: glide 3.8s ease-in-out 1.7s infinite alternate; }
@keyframes glide { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
.flut1 { animation: flut 1.7s ease-in-out infinite alternate; }
.flut2 { animation: flut 1.3s ease-in-out 0.4s infinite alternate; }
.flut3 { animation: flut 1.9s ease-in-out 0.8s infinite alternate; }
.sw1 { animation: swift 2.6s ease-in-out infinite; }
.sw2 { animation: swift 2.2s ease-in-out 0.5s infinite; }
.sw3 { animation: swift 3s ease-in-out 1.1s infinite; }
@keyframes swift { 0%, 16%, 32%, 48%, 100% { transform: scaleY(1); } 8%, 24%, 40% { transform: scaleY(0.3); } 72% { transform: scaleY(0.86); } }
@keyframes bow { 0%, 100% { opacity: 0; } 30%, 70% { opacity: 0.38; } }
@keyframes flut { from { transform: translate(-6px, -5px); } to { transform: translate(5px, 6px); } }
.kick { transform-origin: 0px 0px; }
${SPLASH_KEYFRAMES}
@keyframes streak { 0% { opacity: 0; transform: translate(0px, 0px); } 8% { opacity: 1; } 100% { opacity: 0; transform: translate(300px, 110px); } }
@keyframes sway { 0% { transform: skewX(0deg); } 12% { transform: skewX(-16deg); } 30% { transform: skewX(11deg); } 48% { transform: skewX(-7deg); } 66% { transform: skewX(4deg); } 84% { transform: skewX(-2deg); } 100% { transform: skewX(0deg); } }
@keyframes wind { 0% { opacity: 0; transform: translate(-170px, 0px); } 20% { opacity: 0.5; } 100% { opacity: 0; transform: translate(210px, 0px); } }
@keyframes sweepL { 0% { opacity: 0; } 15% { opacity: 1; } 32% { opacity: 0; } 62% { opacity: 1; } 79% { opacity: 0; } 100% { opacity: 0; } }
@keyframes sweepR { 0% { opacity: 0; } 30% { opacity: 0; } 46% { opacity: 1; } 62% { opacity: 0; } 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes takeoff { 0% { opacity: 0; transform: translate(0px, 0px); } 10% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-260px, -300px); } }
${LEAP_KEYFRAMES}
@keyframes loopy { to { transform: rotate(-360deg); } }
.sail, .flag { transform-box: fill-box; }
.sail { transform-origin: 30% 0%; }
.aft { transform-origin: 100% 50%; }
.flag { transform-origin: 0% 50%; }
@keyframes swell { 0% { transform: scale(1, 1); } 22% { transform: scale(1.22, 1.04); } 34% { transform: scale(1.14, 1.03); } 48% { transform: scale(1.22, 1.04); } 70% { transform: scale(1.1, 1.02); } 100% { transform: scale(1, 1); } }
@keyframes flagflap { from { transform: scale(1, 1) skewY(0deg); } to { transform: scale(0.7, 1) skewY(10deg); } }
${extraStyle}
</style>
<!-- ciel -->
<rect width="1600" height="1000" fill="url(#sky)"/>
<g class="night">
<g fill="#dfe8ff">${STARS}</g>
<!-- etoile filante -->
<line x1="260" y1="110" x2="360" y2="146" stroke="url(#trail)" stroke-width="2" stroke-linecap="round" opacity="0" class="shoot"/>
<!-- lune -->
<g class="mx">
<circle cx="1180" cy="190" r="180" fill="url(#glow)"/>
<circle cx="1180" cy="190" r="46" fill="#f3ecd2"/>
<circle cx="1166" cy="178" r="9" fill="#d9d0b2" opacity="0.5"/>
<circle cx="1196" cy="204" r="6" fill="#d9d0b2" opacity="0.45"/>
<circle cx="1188" cy="172" r="4" fill="#d9d0b2" opacity="0.4"/>
</g>
</g>
<g class="day">
<!-- soleil voile -->
<g class="mx">
<circle cx="1180" cy="190" r="300" fill="url(#sunglow)"/>
<circle cx="1180" cy="190" r="110" fill="url(#sunglow)"/>
<circle cx="1180" cy="190" r="50" fill="#fff6de"/>
</g>
<!-- nuages, et bancs de brume loin sur l'horizon -->
${CLOUDS}
<g fill="#ffffff" opacity="0.45"><ellipse cx="300" cy="574" rx="330" ry="9"/><ellipse cx="940" cy="560" rx="260" ry="7"/><ellipse cx="1360" cy="580" rx="300" ry="10"/></g>
</g>
<!-- oiseaux -->
${parts.sky}
<!-- mer -->
<rect y="600" width="1600" height="400" fill="url(#sea)"/>
<!-- ile -->
${parts.island}
<!-- navire au loin -->
<g class="shippos">
${parts.shipSea}
<g class="kick">
<g class="ship">
${SHIP}
${parts.perched}
</g>
${parts.shipFx}
</g>
<g class="ship">${parts.perch}</g>
</g>
<!-- brume sur l'horizon -->
<rect y="560" width="1600" height="90" fill="url(#mist)"/>
<!-- vagues -->
<path class="w1" d="${WAVE1}" fill="${C.wave1}"/>
<g class="bob"><path class="w2" d="${WAVE2}" fill="${C.wave2}" stroke="${C.crest2}" stroke-width="1.2"/></g>
<!-- reflet de la lune ou du soleil -->
<g fill="${C.glint}" class="rx">${REFLECTION}</g>
<g class="bob2"><path class="w3" d="${WAVE3}" fill="${C.wave3}" stroke="${C.crest3}" stroke-width="1.4" stroke-opacity="0.8"/></g>
<g class="bob"><path class="w4" d="${WAVE4}" fill="${C.wave4}" stroke="${C.crest4}" stroke-width="1.6" stroke-opacity="0.7"/></g>
<!-- effets -->
${parts.front}
</svg>`
}

// --- Les îles qui passent ---

// Chaque dessin a sa base sur y = 0 et s'élève vers le haut (y négatif).
const ISLANDS: readonly string[] = [
  // Îlot avec deux palmiers ; de jour, de l'herbe sur le sable
  `<path d="M-120 0 Q-80 -26 -24 -30 Q30 -34 72 -18 Q98 -8 120 0 Z" fill="${C.sand}" stroke="${C.sandRim}" stroke-width="1.2"/>
<path class="day" d="M-84 -14 Q-50 -30 -22 -29 Q26 -33 66 -18 Q40 -20 14 -17 Q-34 -20 -84 -14 Z" fill="#8fb09a"/>
<g fill="none" stroke="${C.palm}" stroke-linecap="round" class="palms">
<path d="M-14 -30 Q-10 -62 4 -92" stroke="${C.trunk}" stroke-width="5"/>
<path d="M4 -92 Q-18 -102 -42 -86 M4 -92 Q-6 -112 -30 -116 M4 -92 Q20 -108 42 -104 M4 -92 Q28 -92 44 -74 M4 -92 Q-22 -88 -34 -66" stroke-width="4"/>
<path d="M38 -24 Q42 -46 54 -66" stroke="${C.trunk}" stroke-width="4"/>
<path d="M54 -66 Q36 -74 20 -62 M54 -66 Q50 -82 32 -86 M54 -66 Q68 -78 84 -72 M54 -66 Q72 -64 80 -50" stroke-width="3"/>
</g>`,
  // Rocher pointu ; de jour, une face au soleil
  `<path d="M-96 0 L-66 -22 L-44 -18 L-24 -66 L-4 -60 L12 -98 L30 -52 L52 -42 L72 -16 L100 0 Z" fill="${C.rock}" stroke="${C.rockRim}" stroke-width="1.2"/>
<path class="day" d="M12 -98 L30 -52 L52 -42 L72 -16 L100 0 L34 0 L20 -40 Z" fill="#a3b0b9"/>
<path d="M12 -98 L30 -52 L52 -42" fill="none" stroke="${C.rockEdge}" stroke-width="1.4" opacity="0.7"/>`,
  // Grande île à collines, avec des arbres
  `<path d="M-270 0 Q-220 -40 -160 -46 Q-110 -92 -46 -86 Q8 -124 72 -98 Q134 -72 174 -46 Q226 -32 270 0 Z" fill="${C.hill}" stroke="${C.hillRim}" stroke-width="1.2"/>
<g fill="${C.tree}">
<circle cx="-120" cy="-70" r="9"/><circle cx="-104" cy="-76" r="11"/><circle cx="-86" cy="-80" r="8"/>
<circle cx="-30" cy="-92" r="10"/><circle cx="-14" cy="-100" r="12"/><circle cx="4" cy="-104" r="9"/>
<circle cx="90" cy="-86" r="10"/><circle cx="108" cy="-80" r="8"/><circle cx="150" cy="-58" r="9"/>
</g>`,
  // Îlot avec un phare ; de jour, des bandes rouges
  `<path d="M-80 0 Q-46 -26 0 -28 Q46 -26 80 0 Z" fill="${C.islet}" stroke="${C.isletRim}" stroke-width="1.2"/>
<path d="M-9 -26 L9 -26 L6 -96 L-6 -96 Z" fill="${C.tower}" stroke="${C.towerRim}" stroke-width="1"/>
<path class="day" d="M-8.2 -42 L8.2 -42 L7.4 -58 L-7.4 -58 Z M-6.9 -74 L6.9 -74 L6.3 -88 L-6.3 -88 Z" fill="#c98377"/>
<rect x="-8" y="-108" width="16" height="12" fill="${C.tower}" stroke="${C.towerRim}" stroke-width="1"/>
<path d="M-10 -108 L0 -118 L10 -108 Z" fill="${C.roof}"/>
<g class="beacon">
<circle class="halo" cx="0" cy="-102" r="26" fill="url(#lamp)"/>
<circle cx="0" cy="-102" r="3.5" fill="${C.flame}"/>
</g>`,
]

type Island = {
  kind: number
  scale: number
  mirrored: boolean
  startedAt: number
  durationMs: number
}

// Un nombre au hasard entre 0 et 1.
function random(): number {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return (values[0] ?? 0) / 4294967296
}

function newIsland(now: number): Island {
  return {
    kind: Math.floor(random() * ISLANDS.length),
    scale: 0.7 + random() * 0.6,
    mirrored: random() < 0.5,
    startedAt: now,
    durationMs: 110000 + random() * 40000,
  }
}

const HORIZON = 615 // même ligne de flottaison que le navire, sous la première vague
// Les îles arrivent par la droite et filent vers la gauche, à la rencontre du navire.
const ISLE_FROM = 1980
const ISLE_TO = -380
// Demi-largeur et hauteur de chaque dessin d'île, pour savoir si un clic la touche.
const ISLE_SIZE: readonly (readonly [number, number])[] = [[120, 116], [100, 98], [270, 124], [80, 118]]

// Où est l'île maintenant (x de son pied), ou rien si elle n'est pas là.
function islandX(island: Island | undefined, now: number): number | undefined {
  if (island === undefined) {
    return undefined
  }
  const t = (now - island.startedAt) / island.durationMs
  return t < 0 || t >= 1 ? undefined : ISLE_FROM + (ISLE_TO - ISLE_FROM) * t
}

// L'île et son passage d'un bord à l'autre ; rien si elle est déjà passée.
function islandMarkup(island: Island | undefined, now: number, fx = ''): { svg: string; style: string } {
  if (island === undefined) {
    return { svg: '', style: '' }
  }
  const elapsed = now - island.startedAt
  if (elapsed >= island.durationMs) {
    return { svg: '', style: '' }
  }
  const art = ISLANDS[island.kind] ?? ISLANDS[0] ?? ''
  const s = island.scale.toFixed(2)
  const sx = island.mirrored ? `-${s}` : s
  const [from, to] = [ISLE_FROM, ISLE_TO]
  const style = `.isle { opacity: 0; animation: isle ${(island.durationMs / 1000).toFixed(1)}s linear ${(-elapsed / 1000).toFixed(2)}s both; }
@keyframes isle {
0% { opacity: 0; transform: translate(${from}px, ${HORIZON}px) scale(${sx}, ${s}); }
10% { opacity: 1; }
90% { opacity: 1; }
100% { opacity: 0; transform: translate(${to}px, ${HORIZON}px) scale(${sx}, ${s}); }
}`
  return { svg: `<g class="isle">${art}${fx}</g>`, style }
}

// --- Les oiseaux et autres animaux qui volent ---

// Chaque dessin regarde vers la droite, centré sur (0, 0).
// La mouette, de profil : seules les ailes battent (autour de l'épaule), le corps monte et descend à peine.
// L'aile du fond est plus sombre que celle de devant.
const GULL = (x: number, y: number, flap: string) =>
  `<g transform="translate(${x} ${y})"><g class="${flap} lift">`
  + `<g transform="translate(5 -2)"><path class="${flap}" d="M3 0 Q5 -9 -1 -19 Q-5 -10 -4 0 Z" fill="${C.wingFar}"/></g>`
  + `<path d="M-16 1.5 L-9 -0.5 Q0 -4.5 8 -3.4 Q11 -5 13.6 -3 L17 -1.6 L13.4 -1 Q9 3 0 3 Q-6 3 -10 1.6 L-16 3.4 Z" fill="${C.gull}"/>`
  + `<g transform="translate(2 -1.5)"><g class="${flap}"><path d="M5 0 Q3 -11 -9 -21 Q-9 -10 -6 0 Z" fill="${C.wingNear}"/><path d="M-9 -21 L-3.4 -15.6 L-8.9 -14 Z" fill="${C.wingTip}"/></g></g>`
  + `</g></g>`

// La chauve-souris, de face : un corps à deux oreilles, et deux ailes découpées qui pivotent à l'épaule.
const BAT = (x: number, y: number, flutter: string) => {
  const beat = flutter.replace('flut', 'bat')
  const wing = `<g transform="translate(-2 -1)"><path class="${beat}" d="M0 -2 Q-6 -3 -10 -10 Q-18 -9 -25 -1 Q-20 -2 -17 3 Q-13 -0.5 -9 4 Q-5 0.5 0 4 Z"/></g>`
  return `<g transform="translate(${x} ${y}) scale(1.2)"><g class="${flutter}"><g class="${beat} batlift" fill="#04080f">`
    + `${wing}<g transform="scale(-1 1)">${wing}</g>`
    + `<path d="M-2.6 -4 L-3.4 -9 L-0.9 -6.6 L0.9 -6.6 L3.4 -9 L2.6 -4 Q4 0 2 5 L0 8 L-2 5 Q-4 0 -2.6 -4 Z"/>`
    + `</g></g></g>`
}

// L'hirondelle prend la place de la chauve-souris quand il fait jour : une queue fourchue, des ailes en faucille.
const SWALLOW = (x: number, y: number, flutter: string) =>
  `<g transform="translate(${x} ${y}) rotate(-8) scale(0.85 0.61)"><g class="${flutter}" fill="#4c6072">`
  + `<path class="${flutter.replace('flut', 'sw')}" d="M6 -3 Q0 -17 -20 -25 Q-11 -12 -8 0 Q-11 12 -20 25 Q0 17 6 3 Z"/>`
  + `<path d="M20 0 Q14 -4 6 -4 Q-1 -4.6 -8 -3 Q-18 -4 -34 -9 L-19 0 L-34 9 Q-18 4 -8 3 Q-1 4.6 6 4 Q14 4 20 0 Z"/></g></g>`

// L'albatros plane : il penche doucement d'un côté puis de l'autre, sans battre des ailes.
const ALBATROSS = (x: number, y: number, glide: string) =>
  `<g transform="translate(${x} ${y})"><g class="${glide}"><path d="M-34 4 Q-18 -6 -4 -1 L0 -3 L4 -1 Q18 -6 34 4 Q18 -1 4 3 L0 5 L-4 3 Q-18 -1 -34 4 Z" fill="${C.albatross}"/></g></g>`

// Une espèce : son dessin, le nombre d'individus possible, sa hauteur de vol et sa vitesse.
type Species = {
  name: string
  plural: string
  byDay?: readonly [string, string] // ce qui passe à sa place quand il fait jour : un seul, plusieurs
  draw: (x: number, y: number, anim: string) => string
  anims: readonly string[]
  counts: readonly number[] // tirées au sort : plus un nombre revient, plus il est fréquent
  low: boolean
  secondsMin: number
  secondsMax: number
  width: number // taille d'un individu dessiné, battements compris
  height: number
}

const SPECIES: readonly Species[] = [
  {
    name: 'une mouette', plural: 'mouettes', draw: GULL, anims: ['flapA', 'flapB', 'flapC'],
    counts: [1, 1, 1, 2, 2, 3, 4, 5, 6, 7], low: false, secondsMin: 24, secondsMax: 38, width: 34, height: 30,
  },
  {
    name: 'une chauve-souris', plural: 'chauves-souris', byDay: ['une hirondelle', 'hirondelles'],
    draw: (x, y, anim) => night(BAT(x, y, anim)) + day(SWALLOW(x, y, anim)), anims: ['flut1', 'flut2', 'flut3'],
    counts: [1, 1, 2, 2, 3, 4, 5], low: true, secondsMin: 18, secondsMax: 26, width: 66, height: 34,
  },
  {
    name: 'un albatros', plural: 'albatros', draw: ALBATROSS, anims: ['glideA', 'glideB'],
    counts: [1, 1, 1, 2], low: false, secondsMin: 32, secondsMax: 44, width: 70, height: 18,
  },
]

type Member = { x: number; y: number; anim: string }

type Flee = {
  startedAt: number
  durationMs: number
  x: number
  y: number
  scatter: readonly (readonly [number, number])[]
}

type Flyer = {
  kind: number
  flee?: Flee
  members: readonly Member[]
  scale: number
  toRight: boolean
  y: number
  startedAt: number
  durationMs: number
}

function pick<T>(list: readonly T[], fallback: T): T {
  return list[Math.floor(random() * list.length)] ?? fallback
}

// La place de chacun dans le groupe : en V à partir de quatre mouettes, sinon en désordre.
function formation(species: Species, count: number): Member[] {
  const members: Member[] = []
  for (let i = 0; i < count; i++) {
    const anim = pick(species.anims, '')
    if (species.plural === 'mouettes' && count >= 4) {
      const rank = Math.ceil(i / 2)
      const side = i % 2 === 0 ? 1 : -1
      members.push({ x: -36 * rank + random() * 6, y: i === 0 ? 0 : side * 17 * rank + random() * 4, anim })
    } else {
      // Chacun à sa place, sans se chevaucher : on retire au sort jusqu'à trouver un trou.
      let spot = { x: 0, y: 0 }
      for (let tries = 0; i > 0 && tries < 40; tries++) {
        spot = { x: -species.width * (0.6 + random() * 1.6), y: (random() * 2 - 1) * species.height * 2.5 }
        const free = members.every(m => Math.abs(m.x - spot.x) >= species.width * 1.05 || Math.abs(m.y - spot.y) >= species.height + 8)
        if (free) {
          break
        }
        spot = { x: spot.x - species.width * (tries + 1) * 0.3, y: spot.y }
      }
      members.push({ ...spot, anim })
    }
  }
  return members
}

function newFlyer(now: number): Flyer {
  const kind = Math.floor(random() * SPECIES.length)
  const species = SPECIES[kind] ?? SPECIES[0]
  if (species === undefined) {
    throw new Error('no species')
  }
  const count = pick(species.counts, 1)
  return {
    kind,
    members: formation(species, count),
    scale: 0.8 + random() * 0.5,
    toRight: random() < 0.5,
    y: species.low ? 420 + random() * 110 : 210 + random() * 240,
    startedAt: now,
    durationMs: (species.secondsMin + random() * (species.secondsMax - species.secondsMin)) * 1000,
  }
}

// Le trajet d'un vol : d'où il part, où il va, et à quelle hauteur.
function flightPath(flyer: Flyer, species: Species) {
  // Assez loin des bords pour que tout le groupe, le dernier compris, entre et sorte hors de l'écran.
  const behind = Math.max(0, ...flyer.members.map(m => -m.x))
  const margin = flyer.scale * (behind + species.width) + 40
  const [from, to] = flyer.toRight ? [-margin, 1600 + margin] : [1600 + margin, -margin]
  return { from, to }
}

// La hauteur du vol à un moment t (0 au départ, 1 à l'arrivée) : il ondule un peu.
// Une vraie courbe : il monte, redescend et remonte, sans cassure.
const FLIGHT_STEPS = 24
const wobble = (t: number) => -16 * Math.sin(3 * Math.PI * t)

// Où est le groupe maintenant (son meneur), ou rien s'il n'est pas là ou s'enfuit déjà.
function flyerPosition(flyer: Flyer | undefined, now: number): { x: number; y: number } | undefined {
  const species = flyer === undefined ? undefined : SPECIES[flyer.kind]
  if (flyer === undefined || species === undefined || flyer.flee !== undefined) {
    return undefined
  }
  const t = (now - flyer.startedAt) / flyer.durationMs
  if (t < 0 || t >= 1) {
    return undefined
  }
  const { from, to } = flightPath(flyer, species)
  return { x: from + (to - from) * t, y: flyer.y + wobble(t) }
}

// Des mouettes pressées (fuite, envol) : elles battent des ailes sans s'arrêter pour planer.
function hurry(scope: string, delay: number): string {
  return [['flapA', 0.36], ['flapB', 0.4], ['flapC', 0.34]]
    .map(([cls, seconds]) => `${scope} .${cls} { animation: flap ${seconds}s ease-in-out ${delay.toFixed(2)}s infinite; }`)
    .join('\n') + `\n${scope} .lift { animation: none; }`
}

// Le vol d'un bord à l'autre, en ondulant un peu ; ou la fuite, après un clic ; rien s'il est passé.
function flyerMarkup(flyer: Flyer | undefined, now: number): { svg: string; style: string; label: string } {
  const none = { svg: '', style: '', label: '' }
  if (flyer === undefined) {
    return none
  }
  const elapsed = now - flyer.startedAt
  const species = SPECIES[flyer.kind]
  if (species === undefined || elapsed >= flyer.durationMs) {
    return none
  }
  const s = flyer.scale.toFixed(2)
  const sx = flyer.toRight ? s : `-${s}`
  const dir = flyer.toRight ? 1 : -1
  const place = (x: number, y: number) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sx}, ${s})`
  const members = flyer.members.map((m, i) => `<g class="m${i}">${species.draw(Math.round(m.x), Math.round(m.y), m.anim)}</g>`).join('')
  const art = `<g class="loopy">${members}</g>`
  let style: string

  if (flyer.flee === undefined) {
    const { from, to } = flightPath(flyer, species)
    const at = (t: number) => from + (to - from) * t
    style = `.fly { opacity: 0; animation: fly ${(flyer.durationMs / 1000).toFixed(1)}s linear ${(-elapsed / 1000).toFixed(2)}s both; }
@keyframes fly {
${Array.from({ length: FLIGHT_STEPS + 1 }, (_, i) => {
  const t = i / FLIGHT_STEPS
  return `${(100 * t).toFixed(2)}% { opacity: 1; transform: ${place(at(t), flyer.y + wobble(t))}; }`
}).join('\n')}
}`
  } else {
    // La fuite : le groupe file vers le haut et chacun s'écarte de son côté, en battant des ailes plus vite.
    const flee = flyer.flee
    const since = -(now - flee.startedAt) / 1000
    const dur = (flee.durationMs / 1000).toFixed(1)
    const isAlbatross = species.plural === 'albatros'
    const path = isAlbatross
      ? `0% { opacity: 1; transform: ${place(flee.x, flee.y)}; }
45% { transform: ${place(flee.x + dir * 50, flee.y - 10)}; }
85% { opacity: 1; }
100% { opacity: 0; transform: ${place(flee.x + dir * 900, flee.y - 260)}; }`
      : `0% { opacity: 1; transform: ${place(flee.x, flee.y)}; }
80% { opacity: 1; }
100% { opacity: 0; transform: ${place(flee.x + dir * 520, flee.y - 520)}; }`
    const scatter = flee.scatter
      .map(([dx, dy], i) => `.m${i} { animation: m${i} ${dur}s ease-out ${since.toFixed(2)}s 1 both; }
@keyframes m${i} { to { transform: translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px); } }`)
      .join('\n')
    const loop = isAlbatross
      ? `.loopy { transform-origin: 0px -70px; animation: loopy 1.6s ease-in-out ${since.toFixed(2)}s 1 both; }`
      : ''
    style = `.fly { opacity: 0; animation: fly ${dur}s ease-in ${since.toFixed(2)}s both; }
@keyframes fly {
${path}
}
${scatter}
${loop}
${hurry('.fly', since)}
.fly .bat1, .fly .bat2, .fly .bat3 { animation: batwing 0.18s ease-in-out ${since.toFixed(2)}s infinite alternate; }
.fly .batlift { animation-name: batlift; }
.fly .sw1, .fly .sw2, .fly .sw3 { animation: swift 1.1s ease-in-out ${since.toFixed(2)}s infinite; }`
  }
  const n = flyer.members.length
  const byDay = species.byDay === undefined ? '' : ` (de jour, ${n === 1 ? species.byDay[0] : `${n} ${species.byDay[1]}`})`
  const label = (n === 1 ? species.name : `${n} ${species.plural}`) + byDay
  return { svg: `<g class="fly">${art}</g>`, style, label }
}

// --- Les oiseaux qui se posent sur le navire ---
// Tout est dans le repère du navire : (0, 0) est le milieu de sa ligne de flottaison.

// Au repos, les pattes sur (0, 0) : la mouette, ailes repliées, regarde vers la droite ; la chauve-souris pend en dessous.
const GULL_REST = `<path d="M-1 -5 L-1 0 M3 -5 L3 0" stroke="${C.legs}" stroke-width="1.2"/>
<path d="M-15 -3 L-9 -7 Q-3 -13.5 4 -14 Q6 -19 10 -18 L15 -16 L11 -14.6 Q10.5 -7 4 -4.4 Q-4 -2.6 -9 -4.4 Z" fill="${C.gull}"/>
<path d="M-17 -4.6 Q-7 -12.6 4 -12 Q3 -6.4 -5 -5.6 Z" fill="${C.wingNear}"/><path d="M-17 -4.6 Q-13 -8 -9 -9.8 L-8 -5.4 Z" fill="${C.wingTip}"/>`
const BAT_REST = `<g transform="scale(1.35)" fill="#04080f"><path d="M-1.4 0 L1.4 0 Q7.4 2.5 6.6 8.5 L5.2 14.5 L3.2 11.6 L0 13 L-3.2 11.6 L-5.2 14.5 L-6.6 8.5 Q-7.4 2.5 -1.4 0 Z"/>
<circle cy="14.2" r="2.7"/><path d="M-2.6 14.4 L-3.9 19.6 L-0.6 16.6 Z M2.6 14.4 L3.9 19.6 L0.6 16.6 Z"/><path d="M0.6 1 Q2.6 6.5 -1 12.4" fill="none" stroke="#1a3054" stroke-width="0.7"/></g>`

// L'hirondelle, elle, se pose sur le perchoir où la chauve-souris pend.
const SWALLOW_REST = `<g transform="translate(0 -2)"><path d="M0 -3 L0 0 M3 -3 L3 0" stroke="#4d5a66" stroke-width="1"/>
<path d="M-24 7 L-11 -3 Q-5 -11 3 -12.4 Q5 -17 9.4 -16.2 L14 -13.6 L10 -12.4 Q9.6 -5 3 -2.6 Q-3 -1.4 -8 -1.8 L-19 8 L-14 0 Z" fill="#4c6072"/>
<path d="M9.8 -12.2 Q9.4 -5 3 -2.7 Q5.6 -7 6 -11.4 Z" fill="#e9e2d3"/><path d="M13 -13.4 L9.9 -12.3 L6 -11.4 Q7.6 -14 11 -14.2 Z" fill="#b9705c"/></g>`

// Les perchoirs : le bout des vergues et le beaupré ; les chauves-souris pendent là où le ciel est derrière elles.
const PERCHES = {
  gull: [[-42, -73.8], [-11, -88.8], [40, -77.8], [74, -31.5]],
  bat: [[68, -26.5], [-18, -86.8]],
} as const
const PERCH_SCALE = { gull: 0.5, bat: 0.6 } as const

type PerchBird = {
  x: number
  y: number
  from: 1 | -1 // le côté d'où il arrive : 1, la droite
  to: 1 | -1 // le côté vers où il repart
  startX: number
  delayMs: number
  arriveMs: number
  looksRight: boolean
}

type Perch = {
  kind: 'gull' | 'bat'
  startedAt: number
  leaveAt: number
  isFleeing: boolean // partis à cause d'un clic, et non d'eux-mêmes
  birds: readonly PerchBird[]
}

function newPerch(now: number): Perch {
  const kind = random() < 2 / 3 ? 'gull' : 'bat'
  const spots = [...PERCHES[kind]].map(spot => ({ spot, rank: random() })).sort((a, b) => a.rank - b.rank)
  const count = kind === 'gull' ? pick([1, 1, 2, 2, 3], 1) : pick([1, 1, 2], 1)
  const side = () => (random() < 0.5 ? 1 : -1)
  const from = side()
  const to = side()
  const birds = spots.slice(0, count).map(({ spot: [x, y] }, i): PerchBird => ({
    x, y, from, to,
    startX: from * (600 + random() * 140),
    delayMs: i * (1200 + random() * 1500),
    arriveMs: 9000 + random() * 2000,
    looksRight: random() < 0.5,
  }))
  const landed = Math.max(...birds.map(b => b.delayMs + b.arriveMs))
  return { kind, startedAt: now, leaveAt: now + landed + 40000 + random() * 50000, isFleeing: false, birds }
}

// Entre deux départs, et la durée d'un départ.
const leaveGapMs = (perch: Perch) => (perch.isFleeing ? 120 : 700)
const leaveMs = (perch: Perch) => (perch.isFleeing ? 3500 : 8000)
const perchEndsAt = (perch: Perch) => perch.leaveAt + (perch.birds.length - 1) * leaveGapMs(perch) + leaveMs(perch)

// Où en est un oiseau de son arrivée : 0, pas encore parti ; 1, posé.
function landing(perch: Perch, bird: PerchBird, at: number): number {
  return Math.min(1, Math.max(0, (at - perch.startedAt - bird.delayMs) / bird.arriveMs))
}

type Pose = { x: number; y: number; scale: number }

// L'arrivée : il descend du ciel en ralentissant, passe un peu sous le perchoir et remonte s'y poser.
function arrival(perch: Perch, bird: PerchBird, p: number): Pose {
  const e = 1 - (1 - p) ** 1.8
  const height = bird.y + 740
  return {
    x: bird.startX + (bird.x - bird.startX) * e,
    y: bird.y - height * (1 - e) + 0.36 * height * Math.sin(Math.PI * e),
    scale: 0.9 + (PERCH_SCALE[perch.kind] - 0.9) * e,
  }
}

// Le départ : il prend de la vitesse vers le haut ; une chauve-souris se laisse d'abord tomber.
function departure(perch: Perch, start: Pose, to: number, u: number): Pose {
  const q = u ** (perch.isFleeing ? 1.2 : 1.6)
  const drop = perch.kind === 'bat' ? 14 * Math.sin(Math.PI * Math.min(1, 5 * u)) : 0
  return {
    x: start.x + to * (perch.isFleeing ? 480 : 620) * q,
    y: start.y + (-760 - start.y) * q + drop,
    scale: start.scale + (0.9 - start.scale) * q,
  }
}

const PERCH_STEPS = 24

function perchKeyframes(name: string, facing: number, pose: (t: number) => Pose): string {
  const steps = Array.from({ length: PERCH_STEPS + 1 }, (_, i) => {
    const t = i / PERCH_STEPS
    const { x, y, scale } = pose(t)
    return `${(100 * t).toFixed(2)}% { transform: translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(facing * scale).toFixed(3)}, ${scale.toFixed(3)}); }`
  })
  return `@keyframes ${name} {\n${steps.join('\n')}\n}`
}

// Les oiseaux du navire à cet instant. L'arrivée et le repos sont un seul dessin ; le départ en est un autre.
function perchMarkup(perch: Perch | undefined, now: number): { flying: string; resting: string; style: string; label: string } {
  const none = { flying: '', resting: '', style: '', label: '' }
  if (perch === undefined || now >= perchEndsAt(perch)) {
    return none
  }
  const isLeaving = now >= perch.leaveAt
  const anims = perch.kind === 'gull' ? ['flapA', 'flapB', 'flapC'] : ['flut1', 'flut2', 'flut3']
  const restScale = PERCH_SCALE[perch.kind]
  let flyingSvg = ''
  let restingSvg = ''
  let style = isLeaving && perch.kind === 'gull' ? `${hurry('.perch', (perch.leaveAt - now) / 1000)}\n` : ''
  perch.birds.forEach((bird, i) => {
    const beat = anims[i % anims.length] ?? ''
    // En vol, le corps est au-dessus du perchoir (mouette) ou en dessous (chauve-souris), comme au repos.
    const flying = perch.kind === 'gull' ? GULL(0, -8, beat) : night(BAT(0, 10, beat)) + day(SWALLOW(0, -8, beat))
    const perk = i % 2 === 0 ? 'perkA' : 'perkB'
    const resting = perch.kind === 'gull'
      ? `<g class="${perk}">${GULL_REST}</g>`
      : night(`<g class="dangle">${BAT_REST}</g>`) + day(`<g class="${perk}">${SWALLOW_REST}</g>`)
    const restAt = `translate(${bird.x} ${bird.y}) scale(${bird.looksRight ? restScale : -restScale} ${restScale})`
    let motion: string
    let flyingPose: string
    let restingPose: string

    if (!isLeaving) {
      const begins = (perch.startedAt + bird.delayMs - now) / 1000
      const lands = begins + bird.arriveMs / 1000
      motion = `perch${i} ${(bird.arriveMs / 1000).toFixed(2)}s linear ${begins.toFixed(2)}s both`
      flyingPose = `poseOff 0.25s linear ${lands.toFixed(2)}s both`
      restingPose = `poseOn 0.25s linear ${lands.toFixed(2)}s both`
      style += `${perchKeyframes(`perch${i}`, -bird.from, t => arrival(perch, bird, t))}\n`
    } else {
      const p = landing(perch, bird, perch.leaveAt)
      if (p <= 0) {
        return // il n'était pas encore arrivé dans le ciel : il ne vient plus
      }
      const isPosed = p >= 1
      const to = isPosed ? bird.to : -bird.from // surpris en vol, il continue tout droit
      const start = arrival(perch, bird, p)
      const leaves = (perch.leaveAt + (isPosed ? i * leaveGapMs(perch) : 0) - now) / 1000
      motion = `perch${i} ${(leaveMs(perch) / 1000).toFixed(2)}s linear ${leaves.toFixed(2)}s both`
      flyingPose = isPosed ? `poseOn 0.15s linear ${leaves.toFixed(2)}s both` : 'none'
      restingPose = `poseOff 0.15s linear ${leaves.toFixed(2)}s both`
      style += `${perchKeyframes(`perch${i}`, to, t => departure(perch, start, to, t))}\n`
      if (!isPosed) {
        flyingSvg += `<g style="animation: ${motion}">${flying}</g>`
        return
      }
    }
    flyingSvg += `<g style="animation: ${motion}"><g style="animation: ${flyingPose}">${flying}</g></g>`
    restingSvg += `<g transform="${restAt}"><g style="animation: ${restingPose}">${resting}</g></g>`
  })
  if (flyingSvg === '') {
    return none
  }
  const n = perch.birds.length
  const label = perch.kind === 'gull'
    ? (n === 1 ? 'une mouette sur le navire' : `${n} mouettes sur le navire`)
    : (n === 1 ? 'une chauve-souris suspendue au navire (de jour, une hirondelle)' : `${n} chauves-souris suspendues au navire (de jour, des hirondelles)`)
  return { flying: `<g class="perch">${flyingSvg}</g>`, resting: restingSvg, style, label }
}

// --- Les effets quand on clique ---

type EffectKind = 'cannon' | 'gust' | 'whale' | 'shower' | 'rainbow' | 'dolphin' | 'palm' | 'crash' | 'flock' | 'beam'

// Ce que fait le navire quand on clique dessus : une de ces réactions, tirée au sort.
const SHIP_KINDS: readonly EffectKind[] = ['cannon', 'gust', 'whale']

type Effect = {
  id: number
  kind: EffectKind
  startedAt: number
  durationMs: number
  x: number
  y: number
  flip: boolean
  seeds: readonly number[]
}

const EFFECT_MS: Record<EffectKind, number> = {
  cannon: 5200, gust: 6600, whale: 9600, shower: 6000, rainbow: 7200, dolphin: 4500, palm: 5000, crash: 3300, flock: 6400, beam: 7000,
}

// Une animation qui part au début de l'effet, reprise là où elle en est.
const anim = (name: string, seconds: number, since: number, extra = 0, easing = 'ease-out') =>
  `animation: ${name} ${seconds}s ${easing} ${(extra - since).toFixed(2)}s 1 both;`

// Une gerbe d'eau : des panaches qui montent et retombent, des gouttes et deux ronds qui s'élargissent.
function splash(x: number, y: number, since: number, delay: number, size = 1): string {
  const jets = SPLASH_JETS.map(([angle, h, w, late]) =>
    `<g transform="rotate(${angle})"><path d="M${-w} 0 Q${-w * 0.5} ${-h * 0.5} -1 ${(-h * 0.92).toFixed(1)} Q0 ${(-h * 1.05).toFixed(1)} 1 ${(-h * 0.92).toFixed(1)} Q${w * 0.5} ${-h * 0.5} ${w} 0 Z" fill="url(#jet)" stroke="${C.jetEdge}" stroke-width="0.7" opacity="0" style="${anim('jet', 1.3, since, delay + late, 'linear')}"/></g>`)
  const drops = SPLASH_DROPS.map(([, , r], i) =>
    `<circle r="${r}" fill="${C.drop}" stroke="${C.dropEdge}" stroke-width="0.8" opacity="0" style="${anim(`drop${i}`, 1 + (i % 3) * 0.15, since, delay + 0.05, 'linear')}"/>`)
  const rings = [[24, 0], [34, 0.35]].map(([rx = 24, late = 0]) =>
    `<ellipse rx="${rx}" ry="${(rx * 0.17).toFixed(1)}" fill="none" stroke="${C.foam}" stroke-width="1.2" opacity="0" style="${anim('ring', 1.8, since, delay + late, 'linear')}"/>`)
  return `<g transform="translate(${x} ${y}) scale(${size})">${jets.join('')}${drops.join('')}<g transform="translate(0 2)">${rings.join('')}</g></g>`
}

// Un petit nuage (fumée, brume) : il gonfle, dérive et se dissout.
type Puff = { x: number; y: number; r: number; dx: number; dy: number; grow: number; seconds: number; delay: number; peak: number }
function cloud(name: string, puffs: readonly Puff[], since: number): { svg: string; style: string } {
  const style = puffs.map((p, i) => keyframes(`${name}${i}`, 20, t => {
    const e = 1 - (1 - t) ** 2.4
    return `opacity: ${(p.peak * ramp(0, 0.08, t) * (1 - ramp(0.25, 1, t))).toFixed(2)}; transform: translate(${(p.x + p.dx * e).toFixed(1)}px, ${(p.y + p.dy * e).toFixed(1)}px) scale(${(0.35 + p.grow * e).toFixed(2)});`
  }))
  const svg = puffs.map((p, i) => `<circle r="${p.r}" fill="url(#smoke)" opacity="0" style="${anim(`${name}${i}`, p.seconds, since, p.delay, 'linear')}"/>`)
  return { svg: svg.join(''), style: style.join('') }
}

type EffectParts = { shipFx: string; shipSea: string; sky: string; bow: string; front: string; isle: string; style: string }

// Le recul du canon : le navire se cabre un peu, puis se balance de moins en moins.
const RECOIL_KEYFRAMES = keyframes('recoil', 40, t => {
  const angle = -4.2 * Math.sin(t * 13.3) * Math.exp(-3.4 * t) * ramp(0, 0.03, t) * (1 - ramp(0.85, 1, t))
  const back = -9 * Math.sin(Math.PI * Math.min(1, t * 2.2)) * Math.exp(-3 * t)
  return `transform: rotate(${angle.toFixed(2)}deg) translateX(${back.toFixed(1)}px);`
})
// La course du boulet : il part de la proue, monte en cloche et retombe 250 plus loin.
const BALL_KEYFRAMES = keyframes('ball', 24, t =>
  `opacity: ${t === 0 || t === 1 ? 0 : 1}; transform: translate(${(250 * t).toFixed(1)}px, ${(-2 * t - 264 * t * (1 - t)).toFixed(1)}px);`)
// L'élan du coup de vent : le navire file en avant, penche, puis revient doucement.
const SURGE_KEYFRAMES = keyframes('surge', 32, t => {
  const push = ramp(0, 0.35, t) * (1 - ramp(0.5, 1, t))
  return `transform: translateX(${(34 * push).toFixed(1)}px) rotate(${((3.4 + 0.8 * Math.sin(t * 22)) * push).toFixed(2)}deg);`
})
// La baleine : elle monte, nage, puis plonge ; sa queue sort juste après ; le navire se balance sur sa vague.
const WHALE_KEYFRAMES = keyframes('swim', 40, t => {
  const up = ramp(0.02, 0.2, t)
  const dive = ramp(0.42, 0.62, t)
  return `opacity: ${t === 1 ? 0 : 1}; transform: translate(${(-40 + 120 * t).toFixed(1)}px, ${(46 * (1 - up) + 58 * dive - 2 * Math.sin(t * 20) * up).toFixed(1)}px) rotate(${(-7 * (1 - up) + 17 * dive).toFixed(1)}deg);`
}) + keyframes('fluke', 40, t => {
  const up = ramp(0.44, 0.6, t)
  const down = ramp(0.76, 0.93, t)
  return `opacity: ${t === 1 ? 0 : 1}; transform: translate(${(18 * up + 12 * down).toFixed(1)}px, ${(70 * (1 - up) + 74 * down).toFixed(1)}px) rotate(${(-14 * (1 - up) + 9 * down).toFixed(1)}deg);`
}) + keyframes('lull', 40, t => `transform: rotate(${(1.9 * Math.sin(t * 6 * Math.PI) * ramp(0, 0.2, t) * (1 - ramp(0.45, 1, t))).toFixed(2)}deg);`)

function effectsMarkup(effects: readonly Effect[], now: number): EffectParts {
  const out: EffectParts = { shipFx: '', shipSea: '', sky: '', bow: '', front: '', isle: '', style: '' }
  for (const fx of effects) {
    const since = (now - fx.startedAt) / 1000
    if (fx.kind === 'cannon') {
      // Coup de canon : une flamme et de la fumée à la proue, un recul amorti ; le boulet vole et tombe dans une gerbe.
      const smoke = cloud('smoke', [
        [22, -2, 0.9], [44, -10, 1.2], [70, -8, 1], [36, -26, 1.4], [92, -18, 0.9],
        [62, -30, 1.3], [16, -18, 1], [84, -40, 1.1], [48, -46, 1.2], [112, -30, 0.8],
      ].map(([dx = 0, dy = 0, grow = 1], i) => ({ x: 58, y: -12, r: 11, dx, dy, grow, seconds: 3.2 + (i % 4) * 0.35, delay: 0.04 + i * 0.04, peak: 0.62 })), since)
      out.style += smoke.style + RECOIL_KEYFRAMES + BALL_KEYFRAMES
        + '@keyframes muzzle { 0% { opacity: 0; transform: scale(0.2, 0.5); } 18% { opacity: 1; transform: scale(1, 1); } 100% { opacity: 0; transform: scale(1.35, 0.7); } }\n'
        + '@keyframes flare { 0% { opacity: 0; } 8% { opacity: 0.9; } 100% { opacity: 0; } }\n'
        + `.kick { ${anim('recoil', 5, since, 0, 'linear')} }\n`
      out.shipFx += `<circle cx="60" cy="-12" r="44" fill="url(#lamp)" opacity="0" style="${anim('flare', 1.1, since)}"/>`
        + `<g transform="translate(54 -12) rotate(-8)"><g opacity="0" style="${anim('muzzle', 0.5, since)}">`
        + `<path d="M0 0 Q12 -9 26 -6 L22 -2 L42 0 L22 2 L26 6 Q12 9 0 0 Z" fill="#ffb85c"/><path d="M0 0 Q10 -4 24 0 Q10 4 0 0 Z" fill="#ffe9b8"/></g></g>`
        + smoke.svg
      // Le boulet, clair sur le ciel de nuit et sombre sur celui du jour pour qu'on le voie voler, et sa traînée : [retard, rayon, opacité].
      out.shipSea += `<g transform="translate(60 -12)">`
        + [[0.16, 1.4, 0.18], [0.11, 1.9, 0.28], [0.06, 2.4, 0.4]].map(([late = 0, r, opacity]) =>
          `<g opacity="0" style="${anim('ball', 1.5, since, 0.08 + late, 'linear')}"><circle r="${r}" fill="${C.ballTrail}" opacity="${opacity}"/></g>`).join('')
        + `<g opacity="0" style="${anim('ball', 1.5, since, 0.08, 'linear')}"><circle r="8" fill="url(#lamp)" opacity="0.45"/><circle r="3.4" fill="${C.ball}"/></g></g>`
        + splash(310, -7, since, 1.55)
    } else if (fx.kind === 'gust') {
      // Coup de vent, de l'arrière : des volutes traversent le ciel, les voiles se gonflent, le pavillon claque,
      // le navire file en avant avec de l'écume à la proue et un sillage, puis tout se calme.
      const spray = [0.9, 1.3, 1.8, 2.2, 2.7, 3.1]
      out.style += SURGE_KEYFRAMES
        + '@keyframes breeze { 0% { opacity: 0; stroke-dashoffset: 34; } 15% { opacity: 0.6; } 75% { opacity: 0.6; } 100% { opacity: 0; stroke-dashoffset: -100; } }\n'
        + '@keyframes foam { 0% { opacity: 0; } 25% { opacity: 0.75; } 55% { opacity: 0.7; } 100% { opacity: 0; } }\n'
        + spray.map((_, i) => dropKeyframes(`spray${i}`, 54, -6, 16 + (i % 3) * 9, 14 + ((i * 7) % 12))).join('')
        + `.kick { ${anim('surge', 6.4, since, 0, 'linear')} }\n`
        + `.sail { ${anim('swell', 6, since, 0, 'ease-in-out')} }\n`
        + `.flag { animation: flagflap 0.36s ease-in-out ${(-since).toFixed(2)}s 16 alternate both; }\n`
      // Chaque volute : [x, y, taille, retard] ; une sur deux s'enroule vers le bas.
      out.shipSea += [
        [-250, -118, 1.1, 0], [-200, -74, 1, 0.35], [-120, -128, 1.2, 0.8], [-260, -40, 0.9, 1],
        [-60, -96, 1, 1.5], [-210, -104, 1.15, 2], [-150, -58, 0.9, 2.5], [-30, -122, 1, 3],
      ].map(([x, y, size = 1, late], i) =>
        `<g transform="translate(${x} ${y}) scale(${size} ${i % 2 === 0 ? size : -size})"><path d="M0 0 Q50 -9 105 -1 T205 -3 Q232 -5 233 -19 Q232 -30 221 -29 Q212 -27 215 -19" pathLength="100" fill="none" stroke="${C.breeze}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="34 200" opacity="0" style="${anim('breeze', 1.9, since, late, 'ease-in-out')}"/></g>`).join('')
      out.shipFx += `<g opacity="0" style="${anim('foam', 5.6, since, 0.4, 'ease-in-out')}"><path d="M38 -1 Q47 -11 62 -10 Q56 -7 70 -5 Q62 -3 74 1 Z" fill="${C.foam}" opacity="0.75"/>`
        + `<path d="M-50 -3 Q-80 -7 -112 -3 M-56 0 Q-90 -4 -138 0" fill="none" stroke="${C.foam}" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/></g>`
        + spray.map((late, i) => `<circle r="1.5" fill="${C.drop}" stroke="${C.dropEdge}" stroke-width="0.8" opacity="0" style="${anim(`spray${i}`, 0.8, since, late, 'linear')}"/>`).join('')
    } else if (fx.kind === 'whale') {
      // Une baleine nage dans le sens du navire, souffle, plonge en roulant et lève la queue ; sa vague berce le navire.
      const mist = cloud('mist', [
        [-5, -22], [6, -30], [-14, -40], [14, -46], [-24, -54], [24, -58], [0, -50], [-34, -46], [36, -48],
      ].map(([dx = 0, dy = 0], i) => ({ x: 34, y: -28, r: 7, dx: dx + 5, dy, grow: 0.8 + (i % 3) * 0.25, seconds: 2.2, delay: 1.75 + i * 0.05, peak: 0.8 })), since)
      const spout = [[-22, 44], [-9, 58], [10, 60], [24, 46], [34, 30], [-32, 28]]
      const drips = [[-30, -34], [-14, -30], [12, -30], [30, -35]]
      out.style += mist.style + WHALE_KEYFRAMES
        + spout.map(([dx = 0, height = 0], i) => dropKeyframes(`spout${i}`, 34, -28, dx, height)).join('')
        + drips.map(([x = 0, y = 0], i) => keyframes(`drip${i}`, 8, t => `opacity: ${(t === 0 ? 0 : 0.8 * (1 - t)).toFixed(2)}; transform: translate(${x}px, ${(y + 34 * t * t).toFixed(1)}px);`)).join('')
        + `.kick { ${anim('lull', 7.6, since, 0.6, 'linear')} }\n`
      out.shipSea += `<g transform="translate(205 0)"><clipPath id="whaleclip"><rect x="-240" y="-300" width="480" height="301"/></clipPath><g clip-path="url(#whaleclip)">`
        + `<g opacity="0" style="${anim('swim', 8.4, since, 0, 'linear')}"><path d="M-98 26 Q-76 2 -54 -9 Q-58 -18 -64 -22 Q-48 -22 -38 -15 Q-4 -31 40 -27 Q78 -22 94 -4 Q101 8 100 26 Z" fill="url(#skin)" stroke="${C.whaleRim}" stroke-width="1.3"/>`
        + `<path d="M99 6 Q80 9 58 3" fill="none" stroke="${C.whaleRim}" stroke-width="1" opacity="0.7"/><circle cx="60" cy="-4" r="1.6" fill="${C.foam}"/></g>`
        + `<g transform="translate(-28 0)"><g opacity="0" style="${anim('fluke', 8.4, since, 0, 'linear')}"><path d="M-7 26 Q-5 0 -3 -16 Q-14 -32 -46 -36 Q-40 -42 -26 -42 Q-8 -40 0 -28 Q8 -40 26 -42 Q40 -42 46 -36 Q14 -32 3 -16 Q5 0 7 26 Z" fill="url(#skin)" stroke="${C.whaleRim}" stroke-width="1.3"/></g></g></g>`
        + mist.svg
        + spout.map((_, i) => `<circle r="1.6" fill="${C.drop}" stroke="${C.dropEdge}" stroke-width="0.8" opacity="0" style="${anim(`spout${i}`, 1.3, since, 1.75 + i * 0.06, 'linear')}"/>`).join('')
        + drips.map((_, i) => `<circle r="1.4" fill="${C.drop}" stroke="${C.dropEdge}" stroke-width="0.8" opacity="0" style="${anim(`drip${i}`, 0.8, since, 5.3 + i * 0.12, 'linear')}"/>`).join('')
        + splash(2, -6, since, 7.3, 0.62) + '</g>'
    } else if (fx.kind === 'shower') {
      // Pluie d'étoiles filantes, la nuit.
      const streaks = fx.seeds.map((seed, i) => {
        const x = 80 + ((seed * 9973) % 1) * 1200
        const y = 30 + ((seed * 7919) % 1) * 260
        return `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + 90).toFixed(0)}" y2="${(y + 33).toFixed(0)}" stroke="url(#trail)" stroke-width="2" stroke-linecap="round" opacity="0" style="${anim('streak', 1.2, since, i * 0.6 + seed * 0.3, 'linear')}"/>`
      })
      out.sky += night(streaks.join(''))
    } else if (fx.kind === 'rainbow') {
      // Un arc-en-ciel apparaît doucement puis s'efface, le jour.
      const bands = ['#d98b80', '#e3b382', '#e8d79a', '#a6c9a4', '#93b9d3', '#a99fc9'].map((color, i) =>
        `<circle cx="470" cy="660" r="${500 - i * 11}" stroke="${color}"/>`)
      out.bow += day(`<g fill="none" stroke-width="11" opacity="0" style="${anim('bow', 7, since, 0, 'ease-in-out')}">${bands.join('')}</g>`)
    } else if (fx.kind === 'dolphin') {
      // Un dauphin saute là où on a cliqué : il sort de l'eau, fait sa cloche et replonge,
      // avec une gerbe là où il perce la surface (ce qui est sous la surface est caché).
      const flip = fx.flip ? ' scale(-1 1)' : ''
      out.front += `<g transform="translate(${fx.x.toFixed(0)} ${fx.y.toFixed(0)})${flip}">`
        + `<clipPath id="dolphinclip${fx.id}"><rect x="-400" y="-400" width="800" height="408"/></clipPath>`
        + `<g clip-path="url(#dolphinclip${fx.id})">`
        + `<g opacity="0" style="${anim('leap', 2.4, since, 0.1, 'linear')}">`
        + `<path d="M-36 2 Q-18 -14 10 -12 Q26 -10 38 -1 Q26 3 12 4 Q-8 8 -30 6 L-42 14 L-40 3 L-48 -6 Z M-2 -12 L6 -24 L12 -11 Z" fill="${C.dolphin}" stroke="${C.dolphinRim}" stroke-width="1.2"/>`
        + `</g></g>${splash(-108, 6, since, 0.25, 0.65)}${splash(108, 6, since, 2.2, 0.75)}</g>`
    } else if (fx.kind === 'palm') {
      // Coup de vent : les palmiers ploient, des traits de vent passent.
      out.style += `.palms { transform-box: fill-box; transform-origin: 50% 100%; ${anim('sway', 5, since, 0, 'ease-in-out')} }\n`
      out.isle += [-70, -45, -95].map((y, i) =>
        `<line x1="-30" y1="${y}" x2="30" y2="${y}" stroke="${C.gustLine}" stroke-width="1.5" stroke-linecap="round" opacity="0" style="${anim('wind', 1.5, since, i * 0.5, 'linear')}"/>`).join('')
    } else if (fx.kind === 'crash') {
      // Une vague s'écrase sur le rocher.
      out.isle += splash(-60, -6, since, 0, 0.8) + splash(44, -6, since, 0.45, 0.7) + splash(-10, -8, since, 0.9)
    } else if (fx.kind === 'flock') {
      // Des oiseaux s'envolent de la grande île, vers la gauche (d'où le miroir : ils sont dessinés vers la droite).
      out.style += `${hurry('.isle', -since)}\n`
      const birds = fx.seeds.map((seed, i) => {
        const x = -60 + ((seed * 9973) % 1) * 180
        const y = -96 - ((seed * 7919) % 1) * 30
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(0.6)"><g opacity="0" style="${anim('takeoff', 5, since, i * 0.25, 'ease-in')}"><g transform="scale(-1 1)">${GULL(0, 0, i % 2 === 0 ? 'flapA' : 'flapB')}</g></g></g>`
      })
      out.isle += birds.join('')
    } else if (fx.kind === 'beam') {
      // Le phare balaie la mer de son faisceau.
      out.isle += `<path d="M0 -102 L-700 -165 L-700 -40 Z" fill="url(#beamL)" opacity="0" style="${anim('sweepL', 7, since, 0, 'ease-in-out')}"/>`
        + `<path d="M0 -102 L700 -165 L700 -40 Z" fill="url(#beamR)" opacity="0" style="${anim('sweepR', 7, since, 0, 'ease-in-out')}"/>`
        + `<circle cx="0" cy="-102" r="44" fill="url(#lamp)" opacity="0" style="${anim('sweepL', 7, since, 0, 'ease-in-out')}"/>`
    }
  }
  return out
}

// --- Savoir sur quoi on a cliqué ---

// Une case de texte est environ 0,42 fois plus large que haute : de quoi deviner la forme de la fenêtre.
// C'est une estimation : l'app ne donne pas la taille en pixels, et ne redessine pas quand seule
// la hauteur change. D'où des zones de clic un peu plus larges que les dessins.
const CELL_RATIO = 0.42

function aspectOf(viewport: { columns: number; rows: number } | undefined): number {
  if (viewport === undefined || viewport.rows <= 0 || viewport.columns <= 0) {
    return 1.6
  }
  return (viewport.columns * CELL_RATIO) / viewport.rows
}

// Le point cliqué (de 0 à 1 sur la fenêtre) dans le dessin de 1600 × 1000, rogné pour remplir la fenêtre.
function toScene(x: number, y: number, aspect: number): { x: number; y: number } {
  const scale = Math.max(aspect / 1600, 1 / 1000)
  return { x: 800 + (x - 0.5) * (aspect / scale), y: 500 + (y - 0.5) * (1 / scale) }
}

// Où le navire et la lune (ou le soleil) sont posés selon la forme de la fenêtre (comme les règles @media de la scène).
function shipX(aspect: number): number {
  return aspect < 0.6 ? 650 : aspect < 0.9 ? 590 : 430
}
function moonAt(aspect: number): { x: number; y: number } {
  const dx = aspect < 0.6 ? -220 : aspect < 0.9 ? -160 : 0
  return { x: 1180 + dx, y: 190 + (aspect >= 2 ? 60 : 0) }
}

// --- Reprendre les animations là où elles en étaient ---
// Redessiner la scène relance toutes ses animations. Pour que les vagues et le navire
// ne sautent pas, chaque boucle est calée sur l'heure réelle : quel que soit le moment
// où la scène est redessinée (ou le mod rechargé), elle reprend au même point.
// [classe, durée d'un cycle, délai de départ] en secondes.
const LOOPS: readonly (readonly [string, number, number])[] = [
  ['tw0', 6, 0], ['tw1', 8, 2], ['tw2', 7, 4],
  ['sh0', 5, 0], ['sh1', 6, 1.5], ['sh2', 7, 3],
  ['w1', 90, 0], ['w2', 70, 0], ['w3', 55, 0], ['w4', 45, 0],
  ['bob', 18, 0], ['bob2', 14, 1], // aller-retour : deux fois la durée
  ['perkA', 7, 0], ['perkB', 9, 3], ['dangle', 6.8, 0],
  ['cl1', 420, 0], ['cl2', 300, 0], ['sw1', 2.6, 0], ['sw2', 2.2, 0.5], ['sw3', 3, 1.1],
  ['ship', 9, 0], ['lamp', 10, 0], ['shoot', 28, 6], ['beacon', 6, 0],
  ['flapA', 5.6, 0], ['flapB', 6.2, 2.1], ['flapC', 5.1, 3.7],
  ['bat1', 0.8, 0], ['bat2', 0.72, 0.1], ['bat3', 0.88, 0.3], // aller-retour : deux fois la durée
  ['glideA', 6.4, 0], ['glideB', 7.6, 1.7], ['flut1', 3.4, 0], ['flut2', 2.6, 0.4], ['flut3', 3.8, 0.8],
]

function resumeStyle(nowSeconds: number): string {
  return LOOPS.map(([cls, period, delay]) => {
    const phase = (((nowSeconds - delay) % period) + period) % period
    return `.${cls} { animation-delay: ${(-phase).toFixed(2)}s; }`
  }).join('\n')
}

// Pas de teinte pour les panneaux : ils gardent celle de l'app, bleu nuit ou claire selon le mode.
const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_NAME, glass: { blur: 18, opacity: 0.6 } },
}

const ALT = 'Un océan calme : la lune et des étoiles la nuit, un soleil voilé et des nuages le jour, des vagues lentes et un petit navire au loin'

export const register: Register = (on, options) => {
  // Minutes en moyenne entre deux îles, et entre deux passages d'oiseaux ; 0 : jamais.
  const islandMinutes = Number(options.islandMinutes ?? 5)
  const flyerMinutes = Number(options.flyerMinutes ?? 2)
  let island: Island | undefined
  let flyer: Flyer | undefined
  let perch: Perch | undefined
  // La dernière scène envoyée et ce qu'elle montrait : tant que rien ne change,
  // on renvoie exactement la même, pour que l'app ne la recharge pas (un
  // redimensionnement ou un autre mod qui redessine ne font alors rien bouger).
  // Une mémoire par dessin (l'app de bureau et le téléphone peuvent l'afficher en même temps).
  const shown = new Map<string, { key: string; source: string; alt: string }>()
  // La forme de chaque dessin (largeur sur hauteur), pour savoir où tombe un clic.
  const aspects = new Map<string, number>()
  // Les effets en cours, déclenchés par des clics.
  let effects: Effect[] = []
  let nextEffectId = 1
  let lastClickAt = 0
  let lastShipKind: EffectKind | undefined

  on('session.start', async ($, e, next) => {
    // Pendant la mise au point : la ligne qui empêcherait l'app de peindre les couleurs.
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.log(`ocean-de-nuit : ${set.reason}`)
    }

    // Un passage tombe entre 60 % et 140 % du temps choisi après le précédent, pour que
    // ce ne soit jamais régulier, et jamais avant que le précédent ait fini de traverser.
    const every = (minutes: number, arrive: (now: number) => number) => {
      if (!Number.isFinite(minutes) || minutes <= 0) {
        return
      }
      const scheduleNext = (busyMs: number) => {
        const waitMs = Math.max(minutes * 60000 * (0.6 + random() * 0.8), busyMs + 5000)
        $.clock.after(waitMs, () => {
          void $.clock.now().then(now => {
            const durationMs = arrive(now)
            $.ui.invalidate('ui.render')
            // Une fois la traversée finie, on redessine sans elle.
            $.clock.after(durationMs + 500, () => $.ui.invalidate('ui.render'))
            scheduleNext(durationMs)
          })
        })
      }
      scheduleNext(0)
    }
    every(islandMinutes, now => {
      island = newIsland(now)
      return island.durationMs
    })
    every(flyerMinutes, now => {
      // Une fois sur trois, au lieu de traverser le ciel, ils viennent se poser sur le navire.
      if (random() < 1 / 3) {
        perch = newPerch(now)
        // À l'heure du départ, on redessine : le repos laisse place à l'envol.
        $.clock.after(perch.leaveAt - now + 50, () => $.ui.invalidate('ui.render'))
        return perchEndsAt(perch) - now
      }
      flyer = newFlyer(now)
      return flyer.durationMs
    })

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE_NAME) {
      return next(e)
    }

    const now = await $.clock.now()
    const drawing = `${e.surface}|${e.requestId}`
    aspects.set(drawing, aspectOf(e.viewport))
    effects = effects.filter(fx => now - fx.startedAt < fx.durationMs)
    const fx = effectsMarkup(effects, now)
    const isle = islandMarkup(island, now, fx.isle)
    const sky = flyerMarkup(flyer, now)
    const perched = perchMarkup(perch, now)
    const key = [
      isle.svg === '' ? '-' : island?.startedAt,
      sky.svg === '' ? '-' : `${flyer?.startedAt}${flyer?.flee === undefined ? '' : '!'}`,
      perched.flying === '' || perch === undefined ? '-' : `${perch.startedAt}${now >= perch.leaveAt ? `!${perch.leaveAt}` : ''}`,
      effects.map(f => f.id).join(','),
    ].join('|')

    let scene = shown.get(drawing)

    if (scene?.key !== key) {
      const source = sceneMarkup(`${resumeStyle(now / 1000)}\n${isle.style}\n${sky.style}\n${perched.style}\n${fx.style}`, {
        island: isle.svg,
        sky: fx.bow + sky.svg + fx.sky,
        shipFx: fx.shipFx,
        shipSea: fx.shipSea,
        perched: perched.resting,
        perch: perched.flying,
        front: fx.front,
      })
      const extras = [isle.svg === '' ? '' : 'une île qui passe', sky.label, perched.label].filter(part => part !== '')
      const alt = extras.length === 0 ? ALT : `${ALT}, et ${extras.join(' et ')}`
      scene = { key, source, alt }
      shown.set(drawing, scene)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene.source} alt={scene.alt} isInteractive />
  })

  // Un clic sur le fond : on regarde ce qu'il y a dessous, et la scène réagit.
  on('ui.pointer', async ($, e, next) => {
    if (e.scene !== SCENE_NAME) {
      return next(e)
    }
    const now = await $.clock.now()
    if (now - lastClickAt < 350) {
      return next(e) // un double clic compte pour un
    }
    lastClickAt = now
    const aspect = aspects.get(`${e.surface}|${e.requestId}`) ?? 1.6
    const at = toScene(e.x, e.y, aspect)

    const start = (kind: EffectKind, x = 0, y = 0) => {
      // Un même effet relancé repart de zéro au lieu de s'empiler.
      effects = effects.filter(f => f.kind !== kind)
      const seeds = Array.from({ length: 6 }, () => random())
      const effect: Effect = { id: nextEffectId++, kind, startedAt: now, durationMs: EFFECT_MS[kind], x, y, flip: random() < 0.5, seeds }
      effects.push(effect)
      // Une fois l'effet fini, on redessine sans lui.
      $.clock.after(effect.durationMs + 300, () => $.ui.invalidate('ui.render'))
    }

    // Les oiseaux du navire s'enfuient, posés ou en train d'arriver.
    const scarePerch = () => {
      if (perch === undefined || now >= perch.leaveAt) {
        return
      }
      perch = { ...perch, leaveAt: now, isFleeing: true }
      $.clock.after(perchEndsAt(perch) - now + 300, () => $.ui.invalidate('ui.render'))
    }

    const hit = whatIsAt(at, aspect, now)
    if (hit === 'flyer' && flyer !== undefined) {
      const species = SPECIES[flyer.kind]
      const pos = flyerPosition(flyer, now)
      if (species !== undefined && pos !== undefined) {
        const isBat = species.plural === 'chauves-souris'
        const scatter = flyer.members.map(() => {
          const dx = (random() - 0.5) * (isBat ? 320 : 160)
          const dy = isBat ? (random() - 0.5) * 240 : -40 - random() * 100
          return [dx, dy] as const
        })
        const durationMs = species.plural === 'albatros' ? 5000 : 3500
        flyer = {
          ...flyer,
          flee: { startedAt: now, durationMs, x: pos.x, y: pos.y, scatter },
          durationMs: now - flyer.startedAt + durationMs,
        }
        $.clock.after(durationMs + 300, () => $.ui.invalidate('ui.render'))
      }
    } else if (hit === 'perch') {
      scarePerch()
    } else if (hit === 'moon') {
      // Le mod ne sait pas s'il fait jour : il lance les deux, et la scène montre le bon.
      // Un arc-en-ciel déjà là va jusqu'au bout (le relancer le ferait disparaître d'un coup).
      start('shower')
      if (!effects.some(f => f.kind === 'rainbow' && now - f.startedAt < f.durationMs)) {
        start('rainbow')
      }
    } else if (hit === 'ship') {
      scarePerch()
      // Tant qu'une réaction joue, un nouveau clic sur le navire attend qu'elle finisse
      // (la couper ferait sauter le navire d'un coup à sa place de départ).
      if (effects.some(f => SHIP_KINDS.includes(f.kind) && now - f.startedAt < f.durationMs)) {
        $.ui.invalidate('ui.render')
        return next(e)
      }
      // Une réaction au hasard, jamais deux fois la même de suite.
      // Si des oiseaux sont juste en train de s'envoler un par un, seulement la baleine : elle berce à peine
      // le navire, et ceux qui attendent encore leur tour décollent bien de leur perchoir.
      const isTakingOff = perch !== undefined && !perch.isFleeing && now >= perch.leaveAt
        && now < perch.leaveAt + (perch.birds.length - 1) * leaveGapMs(perch)
      const choices = isTakingOff ? (['whale'] as const) : SHIP_KINDS.filter(kind => kind !== lastShipKind)
      const kind = choices[Math.floor(random() * choices.length)] ?? 'cannon'
      lastShipKind = kind
      effects = effects.filter(f => !SHIP_KINDS.includes(f.kind))
      start(kind)
    } else if (hit === 'island' && island !== undefined) {
      const kinds: readonly EffectKind[] = ['palm', 'crash', 'flock', 'beam']
      start(kinds[island.kind] ?? 'crash')
    } else if (hit === 'sea') {
      start('dolphin', at.x, Math.max(at.y, 650))
    }
    $.ui.invalidate('ui.render')
    return next(e)
  })

  // Ce qui se trouve sous le point cliqué, du plus proche au plus loin.
  function whatIsAt(at: { x: number; y: number }, aspect: number, now: number): 'flyer' | 'perch' | 'moon' | 'ship' | 'island' | 'sea' | undefined {
    const pad = 30 // un clic tombe sur une case de 1/64 de l'écran : on est indulgent
    const group = flyer
    const f = group === undefined ? undefined : SPECIES[group.kind]
    const pos = flyerPosition(group, now)
    if (group !== undefined && f !== undefined && pos !== undefined) {
      const sx = group.toRight ? group.scale : -group.scale
      const inside = group.members.some(m => {
        const x = pos.x + sx * m.x
        const y = pos.y + group.scale * m.y
        return Math.abs(at.x - x) < (f.width / 2) * group.scale + pad && Math.abs(at.y - y) < (f.height / 2) * group.scale + pad
      })
      if (inside) {
        return 'flyer'
      }
    }
    // Un oiseau en route vers le navire (une fois posé, c'est le navire qu'on touche).
    const visit = perch
    if (visit !== undefined && now < visit.leaveAt) {
      const isNear = visit.birds.some(bird => {
        const p = landing(visit, bird, now)
        const pose = arrival(visit, bird, p)
        return p > 0 && p < 1 && Math.abs(at.x - shipX(aspect) - pose.x) < 20 + pad && Math.abs(at.y - HORIZON - pose.y) < 16 + pad
      })
      if (isNear) {
        return 'perch'
      }
    }
    const moon = moonAt(aspect)
    if (Math.hypot(at.x - moon.x, at.y - moon.y) < 46 + pad + 20) {
      return 'moon'
    }
    const ship = shipX(aspect)
    if (Math.abs(at.x - ship) < 75 + pad / 2 && at.y > HORIZON - 100 && at.y < HORIZON + 20) {
      return 'ship'
    }
    const ix = islandX(island, now)
    if (island !== undefined && ix !== undefined) {
      const [w, h] = ISLE_SIZE[island.kind] ?? [100, 100]
      if (Math.abs(at.x - ix) < w * island.scale + pad / 2 && at.y > HORIZON - h * island.scale - pad && at.y < HORIZON + 20) {
        return 'island'
      }
    }
    if (at.y > HORIZON + 20) {
      return 'sea'
    }
    return undefined
  }
}
