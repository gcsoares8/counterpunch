// Illustrations as inline SVG, so the page needs no image files.

const glove = (id, main, dark, light, mark) => `
<g>
  <path d="M-92 34h96v104h-96q-14-52 0-104z" fill="${dark}"/>
  <path d="M-92 34h96v22h-100q0-12 4-22z" fill="${main}"/>
  <path d="M-74 38v96M-54 36v100" stroke="${light}" stroke-width="5" opacity=".45"/>
  <clipPath id="${id}"><path d="M-6 62C-8 18 34-8 104-8c78 0 122 36 122 92 0 60-42 92-118 92H34C6 176-4 150-6 118z"/></clipPath>
  <g clip-path="url(#${id})">
    <path d="M-20-20h260v210H-20z" fill="${main}"/>
    <path d="M-20 120c80 34 190 26 260-50v130H-20z" fill="${dark}"/>
    <path d="M30 18c40-20 110-20 150 12-44-14-104-14-150 6z" fill="${light}" opacity=".7"/>
  </g>
  <path d="M10 26C24-20 78-34 122-22c30 8 34 40 6 48-34 8-62 8-84 32-20 18-42-4-34-32z" fill="${main}" stroke="${dark}" stroke-width="6"/>
  <path d="M30 14c14-24 50-32 82-24" stroke="${light}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>
  ${mark}
</g>`;

const wave = [14, 30, 52, 24, 60, 38, 18]
  .map((h, i) => `<rect x="${62 + i * 18}" y="${96 - h / 2}" width="9" height="${h}" rx="4.5" fill="#fff"/>`).join('');
const check = '<path d="M84 94l26 26 50-52" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>';

export const ring = (title) => `
<svg viewBox="0 0 1200 460" role="img" aria-label="${title}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="hall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b0c10"/><stop offset="1" stop-color="#1b1e27"/></linearGradient>
    <linearGradient id="beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <path fill="url(#hall)" d="M0 0h1200v460H0z"/>
  <path d="M540 0h120l250 380H290z" fill="url(#beam)"/>
  <path d="M200 0h50l110 360H20zM950 0h50l180 360H840z" fill="url(#beam)" opacity=".6"/>
  ${Array.from({ length: 41 }, (_, i) => `<circle cx="${i * 30}" cy="${262 + (i * 37) % 17}" r="19" fill="#0e1015"/>`).join('')}
  <path d="M150 330h900l150 130H0z" fill="#d9dde5"/>
  <path d="M150 330h900l24 21H126z" fill="#aeb5c2"/>
  <path d="M330 460l110-109h320l110 109z" fill="#c5cbd6"/>
  <g fill="none" stroke-width="8">
    <path d="M150 190q450 26 900 0" stroke="#e8eaf0"/><path d="M150 236q450 26 900 0" stroke="#ff3355"/><path d="M150 282q450 26 900 0" stroke="#e8eaf0"/>
    <path d="M150 190L0 214M150 236L0 274M150 282L0 336M1050 190l150 24M1050 236l150 38M1050 282l150 54" stroke="#8b93a3"/>
  </g>
  <path d="M134 160h32v176h-32z" fill="#3d8bff"/><path d="M154 160h12v176h-12z" fill="#1f5bc4"/>
  <path d="M1034 160h32v176h-32z" fill="#ff3355"/><path d="M1054 160h12v176h-12z" fill="#b81535"/>
  <ellipse cx="440" cy="412" rx="190" ry="16" fill="#717a8a" opacity=".55"/><ellipse cx="760" cy="412" rx="190" ry="16" fill="#717a8a" opacity=".55"/>
  <g class="punch-l"><g transform="translate(332 146) rotate(-5) scale(1.12)">${glove('gl', '#3d8bff', '#1f5bc4', '#a9ccff', check)}</g></g>
  <g class="punch-r"><g transform="translate(868 146) rotate(5) scale(-1.12 1.12)">${glove('gr', '#ff3355', '#b81535', '#ffb0be', wave)}</g></g>
</svg>`;

export const logo = '<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path d="M2 10h10v12H2z" fill="#1f5bc4"/><path d="M11 7h8l-4 18h-4z" fill="#3d8bff"/><path d="M20 10h10v12H20z" fill="#b81535"/><path d="M21 7h0l-4 18h4z" fill="#ff3355"/></svg>';

export const face = (kind) => {
  const [skin, shade, hair, suit] = {
    cfo: ['#d9a07c', '#b97d5b', '#2b1a16', '#24324d'],
    lawyer: ['#e6bd9f', '#c89a7a', '#8c8f97', '#30333b'],
    theo: ['#9c6a4a', '#7e5238', '#17120f', '#3f6b5c'],
  }[kind];
  const long = kind === 'cfo';
  return `<svg viewBox="0 0 160 120" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <path d="M0 0h160v120H0z" fill="${long ? '#39465e' : kind === 'theo' ? '#4c4438' : '#41464f'}"/><path d="M108 0h52v120h-34z" fill="#fff" opacity=".07"/>
    ${long ? `<path d="M46 56c0-32 16-44 34-44s34 12 34 44v36H46z" fill="${hair}"/>` : ''}
    <path d="M26 120c2-26 22-34 54-34s52 8 54 34z" fill="${suit}"/><path d="M66 74h28v16l-14 14-14-14z" fill="${shade}"/><path d="M66 88l14 16 14-16 6 4-12 28H72L60 92z" fill="#eef0f4"/>
    <ellipse cx="80" cy="53" rx="23" ry="28" fill="${skin}"/><path d="M80 25c16 0 23 13 23 28s-9 28-23 28c10-12 12-40 0-56z" fill="${shade}" opacity=".45"/>
    <path d="M55 50c-1-22 10-32 26-32s26 10 24 31c-6-12-14-17-26-18-10 2-18 7-24 19z" fill="${hair}"/>
    <path d="M67 51h7M87 51h7" stroke="#1a1412" stroke-width="4" stroke-linecap="round"/><path d="M73 68q7 4 14 0" stroke="#7a3b30" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
};
