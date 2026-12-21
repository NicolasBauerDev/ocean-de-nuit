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

// La course du boulet : il part du flanc (70, -10), monte en cloche et retombe en (300, -12).
const BALL_KEYFRAMES = `@keyframes ball {
${Array.from({ length: 11 }, (_, i) => {
  const t = i / 10
  const x = 230 * t
  const y = -2 * t - 240 * t * (1 - t)
  const opacity = i === 0 || i === 10 ? 0 : 1
  return `${i * 10}% { opacity: ${opacity}; transform: translate(${x.toFixed(1)}px, ${y.toFixed(1)}px); }`
}).join('\n')}
}`

// Ce que la scène reçoit en plus de son décor fixe, chaque partie à sa place.
type Parts = {
  island: string // l'île qui passe
  sky: string // les oiseaux, les étoiles filantes
  shipIn: string // ce qui tangue avec le navire (la lanterne qui monte au mât)
  shipFx: string // ce qui bouge avec le navire (fumée du canon)
  shipSea: string // ce qui part du navire sur l'eau (gerbe du boulet)
  front: string // devant tout (le dauphin)
}

// La scène entière : `extraStyle` reprend les animations là où elles en sont.
function sceneMarkup(extraStyle: string, parts: Parts): string {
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
<linearGradient id="beamL" x1="1" y1="0" x2="0" y2="0">
<stop offset="0" stop-color="#ffe6a8" stop-opacity="0.22"/>
<stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/>
</linearGradient>
<linearGradient id="beamR" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffe6a8" stop-opacity="0.22"/>
<stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/>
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
.kick { transform-origin: 0px 0px; }
.pop { transform-box: fill-box; transform-origin: 50% 50%; }
.rise { transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes kick {
0% { transform: rotate(0deg); }
7% { transform: rotate(-8deg) translateX(-5px); }
24% { transform: rotate(6deg); }
42% { transform: rotate(-4deg); }
60% { transform: rotate(2.5deg); }
80% { transform: rotate(-1deg); }
100% { transform: rotate(0deg); }
}
@keyframes cflash { 0% { opacity: 0; transform: scale(0.3); } 5% { opacity: 1; transform: scale(1); } 16% { opacity: 0; transform: scale(1.7); } 100% { opacity: 0; } }
@keyframes flare { 0% { opacity: 0; } 6% { opacity: 1; } 60% { opacity: 0; } 100% { opacity: 0; } }
@keyframes puff0 { 0% { opacity: 0; } 4% { opacity: 0.75; transform: translate(0px, 0px) scale(0.4); } 100% { opacity: 0; transform: translate(46px, -34px) scale(2.6); } }
@keyframes puff1 { 0% { opacity: 0; } 6% { opacity: 0.6; transform: translate(0px, 0px) scale(0.4); } 100% { opacity: 0; transform: translate(70px, -20px) scale(2.2); } }
@keyframes puff2 { 0% { opacity: 0; } 8% { opacity: 0.5; transform: translate(0px, 0px) scale(0.3); } 100% { opacity: 0; transform: translate(30px, -52px) scale(3); } }
@keyframes column { 0% { opacity: 0; transform: scaleY(0); } 10% { opacity: 0.8; transform: scaleY(1); } 45% { opacity: 0.4; transform: scaleY(0.5); } 60% { opacity: 0; transform: scaleY(0.1); } 100% { opacity: 0; } }
@keyframes dropA { 0% { opacity: 0; transform: translate(0px, 0px); } 10% { opacity: 0.8; } 45% { transform: translate(-14px, -30px); } 100% { opacity: 0; transform: translate(-24px, 6px); } }
@keyframes dropB { 0% { opacity: 0; transform: translate(0px, 0px); } 10% { opacity: 0.8; } 45% { transform: translate(12px, -38px); } 100% { opacity: 0; transform: translate(22px, 6px); } }
@keyframes dropC { 0% { opacity: 0; transform: translate(0px, 0px); } 10% { opacity: 0.7; } 45% { transform: translate(-5px, -46px); } 100% { opacity: 0; transform: translate(-8px, 4px); } }
@keyframes dropD { 0% { opacity: 0; transform: translate(0px, 0px); } 10% { opacity: 0.7; } 45% { transform: translate(6px, -24px); } 100% { opacity: 0; transform: translate(30px, 8px); } }
@keyframes ring { 0% { opacity: 0; transform: scale(0.2); } 15% { opacity: 0.6; } 100% { opacity: 0; transform: scale(1.6); } }
@keyframes streak { 0% { opacity: 0; transform: translate(0px, 0px); } 8% { opacity: 1; } 100% { opacity: 0; transform: translate(300px, 110px); } }
@keyframes sway { 0% { transform: skewX(0deg); } 12% { transform: skewX(-16deg); } 30% { transform: skewX(11deg); } 48% { transform: skewX(-7deg); } 66% { transform: skewX(4deg); } 84% { transform: skewX(-2deg); } 100% { transform: skewX(0deg); } }
@keyframes wind { 0% { opacity: 0; transform: translate(170px, 0px); } 20% { opacity: 0.5; } 100% { opacity: 0; transform: translate(-210px, 0px); } }
@keyframes sweepL { 0% { opacity: 0; } 15% { opacity: 1; } 32% { opacity: 0; } 62% { opacity: 1; } 79% { opacity: 0; } 100% { opacity: 0; } }
@keyframes sweepR { 0% { opacity: 0; } 30% { opacity: 0; } 46% { opacity: 1; } 62% { opacity: 0; } 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes takeoff { 0% { opacity: 0; transform: translate(0px, 0px); } 10% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-260px, -300px); } }
@keyframes leap {
0% { opacity: 0; transform: translate(-100px, 12px) rotate(-55deg); }
8% { opacity: 1; }
25% { transform: translate(-50px, -80px) rotate(-30deg); }
50% { transform: translate(0px, -108px) rotate(0deg); }
75% { transform: translate(50px, -80px) rotate(30deg); }
92% { opacity: 1; }
100% { opacity: 0; transform: translate(100px, 12px) rotate(55deg); }
}
@keyframes loopy { to { transform: rotate(-360deg); } }
${BALL_KEYFRAMES}
@keyframes climb {
0% { opacity: 0; transform: translate(0px, 0px); }
6% { opacity: 1; }
28% { transform: translate(0px, -68px); }
80% { transform: translate(0px, -68px); }
96% { opacity: 1; transform: translate(0px, 0px); }
100% { opacity: 0; transform: translate(0px, 0px); }
}
@keyframes blink3 { 0%, 30% { opacity: 1; } 36% { opacity: 0.15; } 44% { opacity: 1; } 50% { opacity: 0.15; } 58% { opacity: 1; } 64% { opacity: 0.15; } 72%, 100% { opacity: 1; } }
@keyframes heel {
0% { transform: rotate(0deg) translateX(0px); }
18% { transform: rotate(-3deg) translateX(-10px); }
50% { transform: rotate(-4deg) translateX(-30px); }
80% { transform: rotate(-1.5deg) translateX(-14px); }
100% { transform: rotate(0deg) translateX(0px); }
}
.sail, .flag { transform-box: fill-box; }
.sail { transform-origin: 50% 50%; }
.flag { transform-origin: 0% 50%; }
@keyframes swell { 0% { transform: scale(1, 1); } 20% { transform: scale(1.14, 1.05); } 70% { transform: scale(1.1, 1.04); } 100% { transform: scale(1, 1); } }
@keyframes flagflap { from { transform: scale(1, 1) skewY(0deg); } to { transform: scale(0.7, 1) skewY(10deg); } }
@keyframes whaleback {
0% { opacity: 1; transform: translate(0px, 30px); }
18% { opacity: 1; transform: translate(0px, 0px); }
42% { opacity: 1; transform: translate(10px, 0px); }
60% { opacity: 1; transform: translate(30px, 32px); }
100% { opacity: 0; transform: translate(30px, 32px); }
}
@keyframes fluke {
0%, 55% { opacity: 1; transform: translate(0px, 40px) rotate(0deg); }
68% { opacity: 1; transform: translate(0px, 0px) rotate(-4deg); }
80% { opacity: 1; transform: translate(2px, 0px) rotate(3deg); }
94% { opacity: 1; transform: translate(6px, 40px) rotate(0deg); }
100% { opacity: 0; transform: translate(6px, 40px) rotate(0deg); }
}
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
<path d="M-62 -14 L62 -14 L50 0 L-46 0 Z" fill="#040a16"/>
<path d="M-62 -14 L-70 -24 L-50 -14 Z" fill="#040a16"/>
<rect x="-2" y="-92" width="3" height="78" fill="#040a16"/>
<rect x="-34" y="-70" width="2.5" height="56" fill="#040a16"/>
<rect x="28" y="-62" width="2.5" height="48" fill="#040a16"/>
<path class="sail" d="M-24 -86 Q-4 -76 -24 -54 L22 -54 Q30 -72 22 -86 Z" fill="#060e1d"/>
<path class="sail" d="M-52 -64 Q-36 -56 -52 -40 L-14 -40 Q-8 -54 -14 -64 Z" fill="#060e1d"/>
<path class="sail" d="M12 -56 Q26 -48 12 -34 L46 -34 Q52 -46 46 -56 Z" fill="#060e1d"/>
<path class="flag" d="M0 -92 L18 -88 L0 -84 Z" fill="#060e1d"/>
<g class="lamp">
<circle cx="54" cy="-20" r="14" fill="url(#lamp)"/>
<circle cx="54" cy="-20" r="2.2" fill="#ffd98f"/>
</g>
${parts.shipIn}
</g>
${parts.shipFx}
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
<!-- effets -->
${parts.front}
</svg>`
}

// --- Les îles qui passent ---

// Chaque dessin a sa base sur y = 0 et s'élève vers le haut (y négatif).
const ISLE_FILL = '#0a172e'
const ISLE_RIM = '#223f68'

const ISLANDS: readonly string[] = [
  // Îlot avec deux palmiers
  `<path d="M-120 0 Q-80 -26 -24 -30 Q30 -34 72 -18 Q98 -8 120 0 Z" fill="${ISLE_FILL}" stroke="${ISLE_RIM}" stroke-width="1.2"/>
<g fill="none" stroke="${ISLE_FILL}" stroke-linecap="round" class="palms">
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

// Le trajet d'un vol : d'où il part, où il va, et à quelle hauteur.
function flightPath(flyer: Flyer, species: Species) {
  // Assez loin des bords pour que tout le groupe, le dernier compris, entre et sorte hors de l'écran.
  const behind = Math.max(0, ...flyer.members.map(m => -m.x))
  const margin = flyer.scale * (behind + species.width) + 40
  const [from, to] = flyer.toRight ? [-margin, 1600 + margin] : [1600 + margin, -margin]
  return { from, to }
}

// La hauteur du vol à un moment t (0 au départ, 1 à l'arrivée) : il ondule un peu.
const WOBBLE: readonly (readonly [number, number])[] = [[0, 0], [0.25, -18], [0.5, 10], [0.75, -12], [1, 0]]
function wobble(t: number): number {
  for (let i = 1; i < WOBBLE.length; i++) {
    const [t1, y1] = WOBBLE[i] ?? [1, 0]
    const [t0, y0] = WOBBLE[i - 1] ?? [0, 0]
    if (t <= t1) {
      return y0 + ((y1 - y0) * (t - t0)) / (t1 - t0)
    }
  }
  return 0
}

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
  const place = (x: number, y: number) => `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) scale(${sx}, ${s})`
  const members = flyer.members.map((m, i) => `<g class="m${i}">${species.draw(Math.round(m.x), Math.round(m.y), m.anim)}</g>`).join('')
  const art = `<g class="loopy">${members}</g>`
  let style: string

  if (flyer.flee === undefined) {
    const { from, to } = flightPath(flyer, species)
    const at = (t: number) => from + (to - from) * t
    style = `.fly { opacity: 0; animation: fly ${(flyer.durationMs / 1000).toFixed(1)}s linear ${(-elapsed / 1000).toFixed(2)}s both; }
@keyframes fly {
${WOBBLE.map(([t, dy]) => `${t * 100}% { opacity: 1; transform: ${place(at(t), flyer.y + dy)}; }`).join('\n')}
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
.fly .flapA, .fly .flapB, .fly .flapC { animation-duration: 0.36s; }
.fly .batflap { animation-duration: 0.34s; }`
  }
  const n = flyer.members.length
  const label = n === 1 ? species.name : `${n} ${species.plural}`
  return { svg: `<g class="fly">${art}</g>`, style, label }
}

// --- Les effets quand on clique ---

type EffectKind = 'cannon' | 'signal' | 'gust' | 'whale' | 'shower' | 'dolphin' | 'palm' | 'crash' | 'flock' | 'beam'

// Ce que fait le navire quand on clique dessus : une de ces réactions, tirée au sort.
const SHIP_KINDS: readonly EffectKind[] = ['cannon', 'signal', 'gust', 'whale']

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
  cannon: 4600, signal: 6800, gust: 6000, whale: 7500, shower: 6000, dolphin: 3400, palm: 5000, crash: 3200, flock: 6400, beam: 7000,
}

// Une animation qui part au début de l'effet, reprise là où elle en est.
const anim = (name: string, seconds: number, since: number, extra = 0, easing = 'ease-out') =>
  `animation: ${name} ${seconds}s ${easing} ${(extra - since).toFixed(2)}s 1 both;`

// Une gerbe d'eau : quatre gouttes et un rond qui s'élargit.
function splash(x: number, y: number, since: number, delay: number, color = '#8ea3c2'): string {
  const drop = (name: string, r: number) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="0" style="${anim(name, 0.9, since, delay)}"/>`
  return `<ellipse class="pop" cx="${x}" cy="${y + 2}" rx="18" ry="4" fill="none" stroke="${color}" stroke-width="1.5" opacity="0" style="${anim('ring', 1.1, since, delay)}"/>`
    + drop('dropA', 2.4) + drop('dropB', 2) + drop('dropC', 2.6) + drop('dropD', 1.8)
}

type EffectParts = { shipIn: string; shipFx: string; shipSea: string; sky: string; front: string; isle: string; style: string }

function effectsMarkup(effects: readonly Effect[], now: number): EffectParts {
  const out: EffectParts = { shipIn: '', shipFx: '', shipSea: '', sky: '', front: '', isle: '', style: '' }
  for (const fx of effects) {
    const since = (now - fx.startedAt) / 1000
    if (fx.kind === 'cannon') {
      // Coup de canon : éclair et fumée sur le flanc, le navire encaisse le recul, le boulet tombe plus loin.
      out.style += `.kick { ${anim('kick', 4.5, since)} }\n`
      out.shipFx += `<circle cx="54" cy="-20" r="34" fill="url(#lamp)" opacity="0" style="${anim('flare', 3, since)}"/>`
        + `<circle class="pop" cx="68" cy="-9" r="7" fill="#ffcf7a" opacity="0" style="${anim('cflash', 2, since)}"/>`
        + `<circle class="pop" cx="72" cy="-10" r="9" fill="#5d6a82" opacity="0" style="${anim('puff0', 3.2, since, 0.05)}"/>`
        + `<circle class="pop" cx="74" cy="-8" r="7" fill="#56627a" opacity="0" style="${anim('puff1', 3, since, 0.12)}"/>`
        + `<circle class="pop" cx="70" cy="-12" r="8" fill="#4e5a72" opacity="0" style="${anim('puff2', 3.4, since, 0.2)}"/>`
      // Le boulet, gris clair pour qu'on le voie voler sur le ciel de nuit.
      out.shipSea += `<g transform="translate(70 -10)"><g opacity="0" style="${anim('ball', 1.05, since, 0.05, 'linear')}">`
        + `<circle r="7" fill="url(#lamp)" opacity="0.6"/><circle r="3.2" fill="#b8c6dc"/></g></g>`
      out.shipSea += `<rect class="rise" x="297" y="-48" width="6" height="36" rx="3" fill="#8ea3c2" opacity="0" style="${anim('column', 1.6, since, 1.1)}"/>`
        + splash(300, -12, since, 1.1) // au-dessus de la première vague, pour qu'on la voie
    } else if (fx.kind === 'signal') {
      // Signal : une lanterne monte en haut du grand mât, clignote lentement trois fois, puis redescend.
      out.shipIn += `<g transform="translate(-0.5 -18)"><g opacity="0" style="${anim('climb', 6.6, since, 0, 'ease-in-out')}">`
        + `<g style="${anim('blink3', 6.6, since, 0, 'ease-in-out')}">`
        + `<circle r="16" fill="url(#lamp)"/><circle r="2.6" fill="#ffd98f"/></g></g></g>`
    } else if (fx.kind === 'gust') {
      // Coup de vent : les voiles se gonflent, le pavillon claque, le navire gîte et file un peu, puis tout se calme.
      out.style += `.kick { ${anim('heel', 5.8, since, 0, 'ease-in-out')} }\n`
        + `.sail { ${anim('swell', 5.4, since, 0, 'ease-in-out')} }\n`
        + `.flag { animation: flagflap 0.4s ease-in-out ${(-since).toFixed(2)}s 12 alternate both; }\n`
      out.shipFx += [-80, -55, -30].map((y, i) =>
        `<line x1="90" y1="${y}" x2="150" y2="${y}" stroke="#5a6f90" stroke-width="1.5" stroke-linecap="round" opacity="0" style="${anim('wind', 1.6, since, i * 0.45, 'linear')}"/>`).join('')
    } else if (fx.kind === 'whale') {
      // Une baleine fait surface près du navire, souffle, replonge et montre sa queue.
      // Le souffle : un jet qui monte, puis des gouttes qui retombent de chaque côté.
      const spray = `<rect class="rise" x="-26" y="-53" width="4" height="36" rx="2" fill="#8ea3c2" opacity="0" style="${anim('column', 1.8, since, 1.4)}"/>`
        + ['dropA', 'dropB', 'dropC', 'dropD', 'dropA', 'dropB'].map((drop, i) =>
          `<circle cx="-24" cy="-49" r="2.2" fill="#8ea3c2" opacity="0" style="${anim(drop, 1.1, since, 1.6 + i * 0.15)}"/>`).join('')
      out.shipSea += `<g transform="translate(175 0) scale(0.75)">`
        + `<clipPath id="whaleclip"><rect x="-200" y="-300" width="400" height="302"/></clipPath>`
        + `<g clip-path="url(#whaleclip)">`
        + `<g opacity="0" style="${anim('whaleback', 7, since, 0, 'ease-in-out')}"><path d="M-84 2 Q-64 -14 -24 -17 Q8 -18 30 -12 L40 -22 L44 -10 Q60 -6 72 2 Z" fill="#050b17" stroke="#2e4c78" stroke-width="1.2"/></g>`
        + `<g transform="translate(78 0)"><g opacity="0" style="${anim('fluke', 7, since, 0, 'ease-in-out')}"><path d="M0 4 L-3 -14 Q-20 -30 -34 -24 Q-16 -20 -1 -10 L1 -10 Q16 -20 34 -24 Q20 -30 3 -14 Z" fill="#050b17" stroke="#2e4c78" stroke-width="1.2"/></g></g>`
        + `</g>${spray}${splash(80, -12, since, 6.4, '#6f86a8')}</g>`
    } else if (fx.kind === 'shower') {
      // Pluie d'étoiles filantes.
      fx.seeds.forEach((seed, i) => {
        const x = 80 + ((seed * 9973) % 1) * 1200
        const y = 30 + ((seed * 7919) % 1) * 260
        out.sky += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + 90).toFixed(0)}" y2="${(y + 33).toFixed(0)}" stroke="url(#trail)" stroke-width="2" stroke-linecap="round" opacity="0" style="${anim('streak', 1.2, since, i * 0.6 + seed * 0.3, 'linear')}"/>`
      })
    } else if (fx.kind === 'dolphin') {
      // Un dauphin saute là où on a cliqué, avec une gerbe en sortant et en retombant.
      const flip = fx.flip ? ' scale(-1 1)' : ''
      out.front += `<g transform="translate(${fx.x.toFixed(0)} ${fx.y.toFixed(0)})${flip}">`
        + `<g opacity="0" style="${anim('leap', 2.3, since, 0.1, 'linear')}">`
        + `<path d="M-36 2 Q-18 -14 10 -12 Q26 -10 38 -1 Q26 3 12 4 Q-8 8 -30 6 L-42 14 L-40 3 L-48 -6 Z M-2 -12 L6 -24 L12 -11 Z" fill="#1a3054" stroke="#5a7aa8" stroke-width="1.2"/>`
        + `</g>${splash(-100, 6, since, 0, '#6f86a8')}${splash(100, 6, since, 2.2, '#6f86a8')}</g>`
    } else if (fx.kind === 'palm') {
      // Coup de vent : les palmiers ploient, des traits de vent passent.
      out.style += `.palms { transform-box: fill-box; transform-origin: 50% 100%; ${anim('sway', 5, since, 0, 'ease-in-out')} }\n`
      out.isle += [-70, -45, -95].map((y, i) =>
        `<line x1="-30" y1="${y}" x2="30" y2="${y}" stroke="#5a6f90" stroke-width="1.5" stroke-linecap="round" opacity="0" style="${anim('wind', 1.5, since, i * 0.5, 'linear')}"/>`).join('')
    } else if (fx.kind === 'crash') {
      // Une vague s'écrase sur le rocher.
      out.isle += splash(-60, -6, since, 0) + splash(44, -6, since, 0.45) + splash(-10, -10, since, 0.9)
    } else if (fx.kind === 'flock') {
      // Des oiseaux s'envolent de la grande île.
      const birds = fx.seeds.map((seed, i) => {
        const x = -60 + ((seed * 9973) % 1) * 180
        const y = -96 - ((seed * 7919) % 1) * 30
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(0.6)"><g opacity="0" style="${anim('takeoff', 5, since, i * 0.25, 'ease-in')}">${GULL(0, 0, i % 2 === 0 ? 'flapA' : 'flapB')}</g></g>`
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

// Où le navire et la lune sont posés selon la forme de la fenêtre (comme les règles @media de la scène).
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
    const key = [
      isle.svg === '' ? '-' : island?.startedAt,
      sky.svg === '' ? '-' : `${flyer?.startedAt}${flyer?.flee === undefined ? '' : '!'}`,
      effects.map(f => f.id).join(','),
    ].join('|')

    let scene = shown.get(drawing)

    if (scene?.key !== key) {
      const source = sceneMarkup(`${resumeStyle(now / 1000)}\n${isle.style}\n${sky.style}\n${fx.style}`, {
        island: isle.svg,
        sky: sky.svg + fx.sky,
        shipIn: fx.shipIn,
        shipFx: fx.shipFx,
        shipSea: fx.shipSea,
        front: fx.front,
      })
      const extras = [isle.svg === '' ? '' : 'une île qui passe', sky.label].filter(part => part !== '')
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
    } else if (hit === 'moon') {
      start('shower')
    } else if (hit === 'ship') {
      // Tant qu'une réaction joue, un nouveau clic sur le navire attend qu'elle finisse
      // (la couper ferait sauter le navire d'un coup à sa place de départ).
      if (effects.some(f => SHIP_KINDS.includes(f.kind) && now - f.startedAt < f.durationMs)) {
        return next(e)
      }
      // Une réaction au hasard, jamais deux fois la même de suite.
      const choices = SHIP_KINDS.filter(kind => kind !== lastShipKind)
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
  function whatIsAt(at: { x: number; y: number }, aspect: number, now: number): 'flyer' | 'moon' | 'ship' | 'island' | 'sea' | undefined {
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
