import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Océan de nuit : un ciel étoilé, une lune, des vagues lentes et un petit navire.
const SCENE_NAME = 'ocean-nuit'

// --- Couleurs de l'app, teintées bleu nuit (mode sombre seulement) ---
const { theme, problems } = makeColors({
  label: 'Océan de nuit',
  only: 'dark',
  roles: { accent: '#5aa9e6', danger: '#e06c5a', success: '#5fb37a', warning: '#e0a63a', pro: '#9b7fd4' },
  dark: {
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
})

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

const STARS = stars()
const REFLECTION = reflection()
const WAVE1 = wave(612, 4, 200)
const WAVE2 = wave(665, 8, 320)
const WAVE3 = wave(760, 14, 480)
const WAVE4 = wave(880, 22, 640)

// La scène entière : `extraStyle` reprend les animations là où elles en sont,
// `island` dessine l'île qui passe et `sky` les oiseaux qui volent (ou rien).
function sceneMarkup(extraStyle: string, island: string, sky: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#03070f"/>
<stop offset="0.45" stop-color="#081329"/>
<stop offset="0.6" stop-color="#16294a"/>
</linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0c1d38"/>
<stop offset="1" stop-color="#02060d"/>
</linearGradient>
<radialGradient id="glow">
<stop offset="0" stop-color="#f3ecd2" stop-opacity="0.32"/>
<stop offset="1" stop-color="#f3ecd2" stop-opacity="0"/>
</radialGradient>
<radialGradient id="lamp">
<stop offset="0" stop-color="#ffcf7a" stop-opacity="0.7"/>
<stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/>
</radialGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#7896c8" stop-opacity="0"/>
<stop offset="0.5" stop-color="#7896c8" stop-opacity="0.1"/>
<stop offset="1" stop-color="#7896c8" stop-opacity="0"/>
</linearGradient>
<linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
<stop offset="1" stop-color="#ffffff" stop-opacity="0.9"/>
</linearGradient>
</defs>
<style>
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
.ship { transform-box: fill-box; transform-origin: 50% 100%; animation: rock 9s ease-in-out infinite; }
@keyframes rock {
0%, 100% { transform: rotate(-3deg) translateY(0px); }
30% { transform: rotate(0.5deg) translateY(-1.5px); }
55% { transform: rotate(2.8deg) translateY(0.5px); }
80% { transform: rotate(-0.5deg) translateY(-1px); }
}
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
.flapA, .flapB, .flapC, .batflap, .glide { transform-box: fill-box; transform-origin: 50% 60%; }
.flapA { animation: flap 0.7s ease-in-out infinite; }
.flapB { animation: flap 0.75s ease-in-out 0.2s infinite; }
.flapC { animation: flap 0.65s ease-in-out 0.45s infinite; }
@keyframes flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(-0.5); } }
.batflap { animation: batflap 0.4s ease-in-out infinite; }
@keyframes batflap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.3); } }
.glide { animation: glide 2.6s ease-in-out infinite alternate; }
@keyframes glide { from { transform: scaleY(1); } to { transform: scaleY(0.55); } }
.flut1 { animation: flut 1.7s ease-in-out infinite alternate; }
.flut2 { animation: flut 1.3s ease-in-out 0.4s infinite alternate; }
.flut3 { animation: flut 1.9s ease-in-out 0.8s infinite alternate; }
@keyframes flut { from { transform: translate(-6px, -5px); } to { transform: translate(5px, 6px); } }
${extraStyle}
</style>
<!-- ciel -->
<rect width="1600" height="1000" fill="url(#sky)"/>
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
<!-- oiseaux -->
${sky}
<!-- mer -->
<rect y="600" width="1600" height="400" fill="url(#sea)"/>
<!-- ile -->
${island}
<!-- navire au loin -->
<g class="shippos">
<g class="ship">
<path d="M-62 -14 L62 -14 L50 0 L-46 0 Z" fill="#040a16"/>
<path d="M-62 -14 L-70 -24 L-50 -14 Z" fill="#040a16"/>
<rect x="-2" y="-92" width="3" height="78" fill="#040a16"/>
<rect x="-34" y="-70" width="2.5" height="56" fill="#040a16"/>
<rect x="28" y="-62" width="2.5" height="48" fill="#040a16"/>
<path d="M-24 -86 Q-4 -76 -24 -54 L22 -54 Q30 -72 22 -86 Z" fill="#060e1d"/>
<path d="M-52 -64 Q-36 -56 -52 -40 L-14 -40 Q-8 -54 -14 -64 Z" fill="#060e1d"/>
<path d="M12 -56 Q26 -48 12 -34 L46 -34 Q52 -46 46 -56 Z" fill="#060e1d"/>
<path d="M0 -92 L18 -88 L0 -84 Z" fill="#060e1d"/>
<g class="lamp">
<circle cx="54" cy="-20" r="14" fill="url(#lamp)"/>
<circle cx="54" cy="-20" r="2.2" fill="#ffd98f"/>
</g>
</g>
</g>
<!-- brume sur l'horizon -->
<rect y="560" width="1600" height="90" fill="url(#mist)"/>
<!-- vagues -->
<path class="w1" d="${WAVE1}" fill="#0b1b35"/>
<g class="bob"><path class="w2" d="${WAVE2}" fill="#09172e" stroke="#1a3358" stroke-width="1.2"/></g>
<!-- reflet de la lune -->
<g fill="#f3ecd2" class="rx">${REFLECTION}</g>
<g class="bob2"><path class="w3" d="${WAVE3}" fill="#071326" stroke="#16304f" stroke-width="1.4" stroke-opacity="0.8"/></g>
<g class="bob"><path class="w4" d="${WAVE4}" fill="#040c1a" stroke="#122845" stroke-width="1.6" stroke-opacity="0.7"/></g>
</svg>`
}

// --- Les îles qui passent ---

// Chaque dessin a sa base sur y = 0 et s'élève vers le haut (y négatif).
const ISLE_FILL = '#0a172e'
const ISLE_RIM = '#223f68'

const ISLANDS: readonly string[] = [
  // Îlot avec deux palmiers
  `<path d="M-120 0 Q-80 -26 -24 -30 Q30 -34 72 -18 Q98 -8 120 0 Z" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1.2"/>
<g fill="none" stroke="${ISLE_FILL}" stroke-linecap="round">
<path d="M-14 -30 Q-10 -62 4 -92" stroke-width="5"/>
<path d="M4 -92 Q-18 -102 -42 -86 M4 -92 Q-6 -112 -30 -116 M4 -92 Q20 -108 42 -104 M4 -92 Q28 -92 44 -74 M4 -92 Q-22 -88 -34 -66" stroke-width="4"/>
<path d="M38 -24 Q42 -46 54 -66" stroke-width="4"/>
<path d="M54 -66 Q36 -74 20 -62 M54 -66 Q50 -82 32 -86 M54 -66 Q68 -78 84 -72 M54 -66 Q72 -64 80 -50" stroke-width="3"/>
</g>`,
  // Rocher pointu
  `<path d="M-96 0 L-66 -22 L-44 -18 L-24 -66 L-4 -60 L12 -98 L30 -52 L52 -42 L72 -16 L100 0 Z" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1.2"/>
<path d="M12 -98 L30 -52 L52 -42" fill="none" stroke="#2a4a74" stroke-width="1.4" opacity="0.7"/>`,
  // Grande île à collines, avec des arbres
  `<path d="M-270 0 Q-220 -40 -160 -46 Q-110 -92 -46 -86 Q8 -124 72 -98 Q134 -72 174 -46 Q226 -32 270 0 Z" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1.2"/>
<g fill="${ISLE_FILL}">
<circle cx="-120" cy="-70" r="9"/><circle cx="-104" cy="-76" r="11"/><circle cx="-86" cy="-80" r="8"/>
<circle cx="-30" cy="-92" r="10"/><circle cx="-14" cy="-100" r="12"/><circle cx="4" cy="-104" r="9"/>
<circle cx="90" cy="-86" r="10"/><circle cx="108" cy="-80" r="8"/><circle cx="150" cy="-58" r="9"/>
</g>`,
  // Îlot avec un phare
  `<path d="M-80 0 Q-46 -26 0 -28 Q46 -26 80 0 Z" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1.2"/>
<path d="M-9 -26 L9 -26 L6 -96 L-6 -96 Z" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1"/>
<rect x="-8" y="-108" width="16" height="12" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1"/>
<path d="M-10 -108 L0 -118 L10 -108 Z" fill="${ISLE_FILL}"/>
<g class="beacon">
<circle cx="0" cy="-102" r="26" fill="url(#lamp)"/>
<circle cx="0" cy="-102" r="3.5" fill="#ffd98f"/>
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

// L'île et son passage d'un bord à l'autre ; rien si elle est déjà passée.
function islandMarkup(island: Island | undefined, now: number): { svg: string; style: string } {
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
  // Les îles arrivent par la droite et filent vers la gauche, à la rencontre du navire.
  const [from, to] = [1980, -380]
  const style = `.isle { opacity: 0; animation: isle ${(island.durationMs / 1000).toFixed(1)}s linear ${(-elapsed / 1000).toFixed(2)}s both; }
@keyframes isle {
0% { opacity: 0; transform: translate(${from}px, ${HORIZON}px) scale(${sx}, ${s}); }
10% { opacity: 1; }
90% { opacity: 1; }
100% { opacity: 0; transform: translate(${to}px, ${HORIZON}px) scale(${sx}, ${s}); }
}`
  return { svg: `<g class="isle">${art}</g>`, style }
}

// --- Les oiseaux et autres animaux qui volent ---

// Chaque dessin regarde vers la droite, centré sur (0, 0).
const GULL = (x: number, y: number, flap: string) =>
  `<g transform="translate(${x} ${y})"><g class="${flap}"><path d="M-16 2 Q-8 -8 0 0 Q8 -8 16 2" fill="none" stroke="#5a6f90" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>`

const BAT = (x: number, y: number, flutter: string) =>
  `<g transform="translate(${x} ${y}) scale(1.6)"><g class="${flutter}"><g class="batflap"><path d="M0 -2 Q-4 -6 -8 -4 Q-12 -9 -18 -6 Q-15 -2 -18 2 Q-12 0 -9 3 Q-5 0 0 3 Q5 0 9 3 Q12 0 18 2 Q15 -2 18 -6 Q12 -9 8 -4 Q4 -6 0 -2 Z" fill="#04080f"/></g></g></g>`

const ALBATROSS = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><g class="glide"><path d="M-34 4 Q-18 -6 -4 -1 L0 -3 L4 -1 Q18 -6 34 4 Q18 -1 4 3 L0 5 L-4 3 Q-18 -1 -34 4 Z" fill="#4f6385"/></g></g>`

// Une espèce : son dessin, le nombre d'individus possible, sa hauteur de vol et sa vitesse.
type Species = {
  name: string
  plural: string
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
    counts: [1, 1, 1, 2, 2, 3, 4, 5, 6, 7], low: false, secondsMin: 24, secondsMax: 38, width: 34, height: 12,
  },
  {
    name: 'une chauve-souris', plural: 'chauves-souris', draw: BAT, anims: ['flut1', 'flut2', 'flut3'],
    counts: [1, 1, 2, 2, 3, 4, 5], low: true, secondsMin: 18, secondsMax: 26, width: 62, height: 26,
  },
  {
    name: 'un albatros', plural: 'albatros', draw: (x, y) => ALBATROSS(x, y), anims: [''],
    counts: [1, 1, 1, 2], low: false, secondsMin: 32, secondsMax: 44, width: 70, height: 14,
  },
]

type Member = { x: number; y: number; anim: string }

type Flyer = {
  kind: number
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
      members.push({ x: -30 * rank + random() * 6, y: i === 0 ? 0 : side * 14 * rank + random() * 4, anim })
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

// Le vol d'un bord à l'autre, en ondulant un peu ; rien s'il est déjà passé.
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
  // Assez loin des bords pour que tout le groupe, le dernier compris, entre et sorte hors de l'écran.
  const behind = Math.max(0, ...flyer.members.map(m => -m.x))
  const margin = flyer.scale * (behind + species.width) + 40
  const [from, to] = flyer.toRight ? [-margin, 1600 + margin] : [1600 + margin, -margin]
  const at = (t: number) => (from + (to - from) * t).toFixed(0)
  const y = flyer.y
  const style = `.fly { opacity: 0; animation: fly ${(flyer.durationMs / 1000).toFixed(1)}s linear ${(-elapsed / 1000).toFixed(2)}s both; }
@keyframes fly {
0% { opacity: 1; transform: translate(${at(0)}px, ${y.toFixed(0)}px) scale(${sx}, ${s}); }
25% { transform: translate(${at(0.25)}px, ${(y - 18).toFixed(0)}px) scale(${sx}, ${s}); }
50% { transform: translate(${at(0.5)}px, ${(y + 10).toFixed(0)}px) scale(${sx}, ${s}); }
75% { transform: translate(${at(0.75)}px, ${(y - 12).toFixed(0)}px) scale(${sx}, ${s}); }
100% { opacity: 1; transform: translate(${at(1)}px, ${y.toFixed(0)}px) scale(${sx}, ${s}); }
}`
  const art = flyer.members.map(m => species.draw(Math.round(m.x), Math.round(m.y), m.anim)).join('')
  const n = flyer.members.length
  const label = n === 1 ? species.name : `${n} ${species.plural}`
  return { svg: `<g class="fly">${art}</g>`, style, label }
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
  ['ship', 9, 0], ['lamp', 10, 0], ['shoot', 28, 6], ['beacon', 6, 0],
  ['flapA', 0.7, 0], ['flapB', 0.75, 0.2], ['flapC', 0.65, 0.45], ['batflap', 0.4, 0],
  ['glide', 5.2, 0], ['flut1', 3.4, 0], ['flut2', 2.6, 0.4], ['flut3', 3.8, 0.8],
]

function resumeStyle(nowSeconds: number): string {
  return LOOPS.map(([cls, period, delay]) => {
    const phase = (((nowSeconds - delay) % period) + period) % period
    return `.${cls} { animation-delay: ${(-phase).toFixed(2)}s; }`
  }).join('\n')
}

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE_NAME, glass: { blur: 18, tint: '#0a1424', opacity: 0.5 } },
}

const ALT = 'Un océan de nuit : la lune, des étoiles, des vagues lentes et un petit navire au loin'

export const register: Register = (on, options) => {
  // Minutes en moyenne entre deux îles, et entre deux passages d'oiseaux ; 0 : jamais.
  const islandMinutes = Number(options.islandMinutes ?? 5)
  const flyerMinutes = Number(options.flyerMinutes ?? 2)
  let island: Island | undefined
  let flyer: Flyer | undefined
  // La dernière scène envoyée et ce qu'elle montrait : tant que rien ne change,
  // on renvoie exactement la même, pour que l'app ne la recharge pas (un
  // redimensionnement ou un autre mod qui redessine ne font alors rien bouger).
  // Une mémoire par dessin (l'app de bureau et le téléphone peuvent l'afficher en même temps).
  const shown = new Map<string, { key: string; source: string; alt: string }>()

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
    const isle = islandMarkup(island, now)
    const sky = flyerMarkup(flyer, now)
    const key = `${isle.svg === '' ? '-' : island?.startedAt}|${sky.svg === '' ? '-' : flyer?.startedAt}`

    const drawing = `${e.surface}|${e.requestId}`
    let scene = shown.get(drawing)

    if (scene?.key !== key) {
      const source = sceneMarkup(`${resumeStyle(now / 1000)}\n${isle.style}\n${sky.style}`, isle.svg, sky.svg)
      const extras = [isle.svg === '' ? '' : 'une île qui passe', sky.label].filter(part => part !== '')
      const alt = extras.length === 0 ? ALT : `${ALT}, et ${extras.join(' et ')}`
      scene = { key, source, alt }
      shown.set(drawing, scene)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene.source} alt={scene.alt} isInteractive />
  })
}
