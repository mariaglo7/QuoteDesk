// Code written with help from Claude (Anthropic)
// Opening animation, one story: scattered notes land on the desk under the lamp, square up into a stack,
// and the top sheet becomes the QuoteDesk card, which then flies to the name in the app bar.
// Plays once per browser session and can be skipped; with reduced motion only the card fades in and out.
import { h } from './dom.js';
import { t } from '../i18n.js';

const SEEN_KEY = 'quotedesk.introSeen';
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_IN = 'cubic-bezier(0.55, 0, 0.75, 0.2)';

// PACE stretches the whole sequence evenly (1.4: about 5 seconds, chosen by Maria).
// Local design checks only: ?introSlow=4 plays it a further four times slower.
const PACE = 1.4;
const SLOW = PACE * Math.max(1, Number(new URLSearchParams(window.location.search).get('introSlow')) || 1);
const timing = (o) => ({ ...o, duration: o.duration * SLOW, delay: (o.delay ?? 0) * SLOW });
const later = (fn, ms) => setTimeout(fn, ms * SLOW);

export function shouldPlayIntro() {
  if (typeof Element === 'undefined' || !Element.prototype.animate) return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

function rememberSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Blocked storage only means the intro may play again.
  }
}

const DESK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" class="intro-desk" viewBox="0 0 640 380" aria-hidden="true">
  <defs>
    <linearGradient id="qdBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE9C2" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#FFE9C2" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="qdPool" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFE9C2" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#FFE9C2" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="qdTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9A785E"/>
      <stop offset="1" stop-color="#7F6049"/>
    </linearGradient>
  </defs>
  <ellipse cx="320" cy="372" rx="300" ry="10" fill="#000000" opacity="0.28"/>
  <rect x="84" y="340" width="14" height="36" rx="2" fill="#4E3A2D"/>
  <rect x="542" y="340" width="14" height="36" rx="2" fill="#4E3A2D"/>
  <path d="M118 252 L522 252 L604 330 L36 330 Z" fill="url(#qdTop)"/>
  <path d="M118 252 L522 252" stroke="#B89478" stroke-width="2" stroke-linecap="round"/>
  <path d="M36 330 L604 330 L604 346 Q604 350 600 350 L40 350 Q36 350 36 346 Z" fill="#634A38"/>
  <g transform="translate(-74 0)">
  <g class="intro-light">
    <path d="M246 214 L300 214 L392 300 L150 300 Z" fill="url(#qdBeam)"/>
    <ellipse cx="270" cy="290" rx="128" ry="34" fill="url(#qdPool)"/>
  </g>
  <path d="M142 254 L178 254 L172 245 L148 245 Z" fill="#2E2622"/>
  <path d="M160 245 L190 166" stroke="#2E2622" stroke-width="6" stroke-linecap="round"/>
  <path d="M190 166 L238 186" stroke="#2E2622" stroke-width="6" stroke-linecap="round"/>
  <path d="M226 178 L276 200 L250 226 Z" fill="#2E2622"/>
  <circle class="intro-bulb" cx="262" cy="214" r="5" fill="#FFE9C2" opacity="0"/>
  </g>
  <path d="M396 250 L526 250 L536 261 L386 261 Z" fill="#C6CAD1"/>
  <rect x="402" y="168" width="118" height="82" rx="6" fill="#D7DBE1"/>
  <rect x="410" y="176" width="102" height="66" rx="3" class="intro-screen"/>
  <rect x="420" y="188" width="44" height="5" rx="2" fill="#FFFFFF" opacity="0.75"/>
  <rect x="420" y="199" width="70" height="3" rx="1.5" fill="#FFFFFF" opacity="0.4"/>
  <rect x="420" y="207" width="62" height="3" rx="1.5" fill="#FFFFFF" opacity="0.4"/>
  <rect x="420" y="223" width="30" height="10" rx="3" fill="#FFFFFF" opacity="0.85"/>
  <rect x="546" y="222" width="26" height="30" rx="5" fill="#ECE8E3"/>
  <path d="M572 230 q12 4 0 14" stroke="#ECE8E3" stroke-width="4" fill="none"/>
</svg>`;

// Each sheet: start offset and rotation off the desk, arc lift, size and rotation in the messy pile.
const SHEETS = [
  { from: [-560, -300, -48], lift: -90, size: 1, rest: -6 },
  { from: [560, -320, 40], lift: -110, size: 0.94, rest: 5 },
  { from: [-600, 140, 30], lift: -70, size: 0.97, rest: -3 },
  { from: [600, 180, -36], lift: -80, size: 1, rest: 7 },
  { from: [-220, -460, 70], lift: -60, size: 0.92, rest: 2 },
  { from: [280, -480, -64], lift: -60, size: 0.98, rest: -4 },
  { from: [-460, 420, -24], lift: -120, size: 0.95, rest: 3 },
  { from: [460, 440, 18], lift: -120, size: 1, rest: 0 },
];

/** Vertical offset of the desk top from the screen centre, so the sheets land on it. */
function deskOffset() {
  const width = Math.min(640, window.innerWidth * 0.92);
  const height = width * (380 / 640);
  return height * 0.56 - height * (1 - 262 / 380);
}

function centreOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
}

function buildCard() {
  const word = h('div', { class: 'intro-word' }, 'Quote', h('span', { class: 'accent' }, 'Desk'), h('span', { class: 'intro-dot' }));
  const line = h('p', { class: 'intro-line' }, t('Wyceny i oferty dla freelancerów'));
  return { card: h('div', { class: 'intro-card' }, word, line), word, line };
}

function playReduced(overlay, card, line, finish) {
  overlay.classList.add('reduced');
  card.animate([{ opacity: 0 }, { opacity: 1 }], timing({ duration: 500, easing: 'ease-out', fill: 'both' }));
  line.style.opacity = '1';
  return [later(finish, 1500)];
}

export function playIntro() {
  rememberSeen();
  return new Promise((resolve) => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const sheets = SHEETS.map(() => h('div', { class: 'intro-sheet' }));
    const { card, word, line } = buildCard();
    const skip = h('button', { class: 'intro-skip', type: 'button' }, t('Pomiń'));
    const svg = new DOMParser().parseFromString(DESK_SVG, 'image/svg+xml').documentElement;
    const scene = h('div', { class: 'intro-scene' }, document.importNode(svg, true));
    const overlay = h('div', { class: 'intro', role: 'presentation' }, ...(reduced ? [] : [scene, ...sheets]), card, skip);
    document.body.append(overlay);

    let timers = [];
    let done = false;
    const onKey = (e) => { if (['Escape', 'Enter', ' '].includes(e.key)) finish(); };
    const end = () => {
      overlay.remove();
      window.removeEventListener('keydown', onKey);
      resolve();
    };
    // Exit: the card travels to the name in the app bar, so the app seems to grow out of it.
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      const brand = document.querySelector('.bar .brand');
      if (brand && !reduced) {
        const from = centreOf(card);
        const to = centreOf(brand);
        const scale = Math.max(0.12, to.w / word.getBoundingClientRect().width);
        card.animate([
          { transform: 'translate(-50%, -50%)', opacity: 1 },
          { transform: `translate(-50%, -50%) translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${scale})`, opacity: 0 },
        ], timing({ duration: 520, easing: EASE_IN, fill: 'forwards' }));
      } else {
        card.animate([{ opacity: 1 }, { opacity: 0 }], timing({ duration: 300, fill: 'forwards' }));
      }
      overlay.animate([{ backgroundColor: getComputedStyle(overlay).backgroundColor }, { backgroundColor: 'rgba(0, 0, 0, 0)' }],
        timing({ duration: 480, delay: 60, easing: 'ease-in', fill: 'forwards' }));
      [scene, ...sheets].forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], timing({ duration: 260, fill: 'forwards' })));
      skip.animate([{ opacity: 1 }, { opacity: 0 }], timing({ duration: 200, fill: 'forwards' }));
      // A timer, not the animation's end: animations stall in background tabs, the overlay must still go.
      later(end, 560);
    }
    overlay.addEventListener('click', finish);
    window.addEventListener('keydown', onKey);
    skip.focus({ preventScroll: true });

    if (reduced) {
      timers = playReduced(overlay, card, line, finish);
      return;
    }

    const sceneAt = 'translate(-50%, -56%)';
    scene.animate([{ opacity: 0, transform: `${sceneAt} translateY(18px)` }, { opacity: 1, transform: sceneAt }],
      timing({ duration: 600, easing: EASE_OUT, fill: 'both' }));
    scene.querySelector('.intro-light').animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.25 }, { opacity: 0.15, offset: 0.4 }, { opacity: 1 }],
      timing({ duration: 520, delay: 280, easing: 'linear', fill: 'both' }));
    scene.querySelector('.intro-bulb').animate([{ opacity: 0 }, { opacity: 1 }], timing({ duration: 200, delay: 420, fill: 'both' }));

    const y = deskOffset() - 74;
    sheets.forEach((sheet, i) => {
      const { from, lift, size, rest } = SHEETS[i];
      const at = (dx, dy, rot, s = size) => `translate(-50%, -50%) translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${s})`;
      const landX = (i % 2 ? 1 : -1) * (6 + i * 2);
      const landed = at(landX, y - i * 2.5, rest);
      sheet.animate([
        { transform: at(from[0], from[1], from[2], size * 1.15), opacity: 0, boxShadow: '0 40px 50px rgba(0,0,0,0.35)' },
        { opacity: 1, offset: 0.2 },
        { transform: at(landX * 0.4 + from[0] * 0.25, y + lift, rest * 2.4, size * 1.05), offset: 0.62, boxShadow: '0 30px 40px rgba(0,0,0,0.3)' },
        { transform: landed, opacity: 1, boxShadow: '0 3px 6px rgba(0,0,0,0.25)' },
      ], timing({ duration: 820, delay: 420 + i * 85, easing: EASE_OUT, fill: 'both' }));
      // Square up, like tapping a pile of paper on the desk.
      sheet.animate([{ transform: landed }, { transform: at(0, y - i * 1.6, 0, 1) }],
        timing({ duration: 300, delay: 1720 + i * 18, easing: EASE_OUT, fill: 'forwards' }));
    });

    timers.push(later(() => {
      const top = sheets.at(-1);
      const topBox = centreOf(top);
      const cardBox = centreOf(card);
      const start = topBox.w / card.getBoundingClientRect().width;
      top.animate([{ opacity: 1 }, { opacity: 0 }], timing({ duration: 140, fill: 'forwards' }));
      sheets.slice(0, -1).forEach((sheet) => sheet.animate([{ opacity: 1 }, { opacity: 0, filter: 'blur(4px)' }],
        timing({ duration: 420, easing: 'ease-in', fill: 'forwards' })));
      scene.animate([
        { filter: 'blur(0px) brightness(1)', opacity: 1, transform: sceneAt },
        { filter: 'blur(6px) brightness(0.55)', opacity: 0.55, transform: `${sceneAt} scale(0.97)` },
      ], timing({ duration: 600, easing: EASE_OUT, fill: 'forwards' }));
      card.animate([
        { transform: `translate(-50%, -50%) translate(${topBox.x - cardBox.x}px, ${topBox.y - cardBox.y}px) scale(${start})`, opacity: 1, borderRadius: '30px' },
        { transform: 'translate(-50%, -50%)', opacity: 1, borderRadius: '14px' },
      ], timing({ duration: 640, easing: EASE_OUT, fill: 'forwards' }));
      word.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], timing({ duration: 520, delay: 160, easing: EASE_OUT, fill: 'both' }));
      word.querySelector('.intro-dot').animate([{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
        timing({ duration: 260, delay: 620, easing: EASE_OUT, fill: 'both' }));
      line.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], timing({ duration: 360, delay: 700, easing: EASE_OUT, fill: 'both' }));
    }, 2080));
    timers.push(later(finish, 3700));
  });
}
