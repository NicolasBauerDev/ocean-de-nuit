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

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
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
.shippos { transform: translate(430px, 604px); }
@media (max-aspect-ratio: 9/10) {
.mx, .rx { transform: translateX(-160px); }
.shippos { transform: translate(590px, 604px); }
}
@media (max-aspect-ratio: 3/5) {
.mx, .rx { transform: translateX(-220px); }
.shippos { transform: translate(650px, 604px); }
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
</style>
<!-- ciel -->
<rect width="1600" height="1000" fill="url(#sky)"/>
<g fill="#dfe8ff">${stars()}</g>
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
<!-- mer -->
<rect y="600" width="1600" height="400" fill="url(#sea)"/>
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
<path class="w1" d="${wave(612, 4, 200)}" fill="#0b1b35"/>
<g class="bob"><path class="w2" d="${wave(665, 8, 320)}" fill="#09172e" stroke="#1a3358" stroke-width="1.2"/></g>
<!-- reflet de la lune -->
<g fill="#f3ecd2" class="rx">${reflection()}</g>
<g class="bob2"><path class="w3" d="${wave(760, 14, 480)}" fill="#071326" stroke="#16304f" stroke-width="1.4" stroke-opacity="0.8"/></g>
<g class="bob"><path class="w4" d="${wave(880, 22, 640)}" fill="#040c1a" stroke="#122845" stroke-width="1.6" stroke-opacity="0.7"/></g>
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE_NAME, glass: { blur: 18, tint: '#0a1424', opacity: 0.5 } },
}

export const register: Register = on => {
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

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE_NAME) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Un océan de nuit : la lune, des étoiles, des vagues lentes et un petit navire au loin" isInteractive />
  })
}
