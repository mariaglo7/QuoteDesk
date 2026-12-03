// Code written with help from Claude (Anthropic)
// Opening animation: papers fly onto a desk, gather into a stack and become the QuoteDesk card.
// Plays once per browser session, can be skipped, and never plays when the system asks for reduced motion.
import { h } from './dom.js';
import { t } from '../i18n.js';

const SEEN_KEY = 'quotedesk.introSeen';

export function shouldPlayIntro() {
  if (typeof Element === 'undefined' || !Element.prototype.animate) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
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
    <radialGradient id="lampGlow" cx="0.5" cy="0" r="0.9">
      <stop offset="0" stop-color="#FFE7B8" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#FFE7B8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <path d="M120 250 L520 250 L600 330 L40 330 Z" fill="#8A6A52"/>
  <path d="M40 330 L600 330 L600 346 L40 346 Z" fill="#6C513E"/>
  <rect x="80" y="346" width="16" height="34" fill="#5A4333"/>
  <rect x="544" y="346" width="16" height="34" fill="#5A4333"/>
  <ellipse cx="190" cy="260" rx="150" ry="60" fill="url(#lampGlow)"/>
  <path d="M150 252 L182 252 L176 244 L156 244 Z" fill="#3A302B"/>
  <path d="M166 244 L196 168" stroke="#3A302B" stroke-width="6" stroke-linecap="round"/>
  <path d="M196 168 L240 186" stroke="#3A302B" stroke-width="6" stroke-linecap="round"/>
  <path d="M228 176 L270 196 L246 222 Z" fill="#3A302B"/>
  <path d="M398 248 L522 248 L530 258 L390 258 Z" fill="#C9CDD3"/>
  <rect x="404" y="170" width="112" height="78" rx="6" fill="#DADDE2"/>
  <rect x="412" y="178" width="96" height="62" rx="3" class="intro-screen"/>
  <rect x="540" y="222" width="26" height="30" rx="5" fill="#E8E4DF"/>
  <path d="M566 230 q12 4 0 14" stroke="#E8E4DF" stroke-width="4" fill="none"/>
</svg>`;

// Where each paper starts (off the desk) and its rotation in the stack.
const PAPERS = [
  { from: [-520, -260, -40], to: -4 }, { from: [520, -300, 35], to: 3 },
  { from: [-560, 120, 25], to: -2 }, { from: [560, 160, -30], to: 5 },
  { from: [-200, -420, 60], to: 1 }, { from: [260, -440, -55], to: -3 },
  { from: [-420, 380, -20], to: 2 }, { from: [420, 400, 15], to: 0 },
];

/** Vertical offset of the desk top from the screen centre, so the papers land on it. */
function deskY() {
  const width = Math.min(640, window.innerWidth * 0.92);
  const height = width * (380 / 640);
  return height * 0.56 - height * (1 - 250 / 380);
}

export function playIntro() {
  rememberSeen();
  return new Promise((resolve) => {
    const papers = PAPERS.map(() => h('div', { class: 'intro-paper' }));
    const word = h('div', { class: 'intro-word' },
      ...'QuoteDesk'.split('').map((ch, i) => h('span', { class: i >= 5 ? 'accent' : '' }, ch)),
      h('span', { class: 'intro-dot' }));
    const card = h('div', { class: 'intro-card' }, word);
    const skip = h('button', { class: 'intro-skip' }, t('Pomiń'));
    const svg = new DOMParser().parseFromString(DESK_SVG, 'image/svg+xml').documentElement;
    const scene = h('div', { class: 'intro-scene' }, document.importNode(svg, true));
    const overlay = h('div', { class: 'intro', role: 'presentation' }, scene, ...papers, card, skip);
    document.body.append(overlay);

    const timers = [];
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      // A timer, not the animation's end: animations stall in background tabs, the overlay must still go.
      setTimeout(() => { overlay.remove(); resolve(); }, 400);
    };
    overlay.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });

    const ease = 'cubic-bezier(.2,.75,.25,1)';
    const sceneAt = 'translate(-50%, -56%)';
    scene.animate([{ opacity: 0, transform: `${sceneAt} translateY(24px)` }, { opacity: 1, transform: sceneAt }], { duration: 500, easing: ease, fill: 'both' });

    papers.forEach((paper, i) => {
      const { from, to } = PAPERS[i];
      const stacked = `translate(-50%, -50%) translate(-10px, ${deskY() - 70 - i * 2}px) rotate(${to}deg)`;
      paper.animate([
        { transform: `translate(-50%, -50%) translate(${from[0]}px, ${from[1]}px) rotate(${from[2]}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { transform: stacked, opacity: 1 },
      ], { duration: 760, delay: 250 + i * 90, easing: ease, fill: 'both' });
      paper.animate([{ transform: stacked, opacity: 1 }, { transform: `${stacked} translateY(-30px) scale(0.6)`, opacity: 0 }],
        { duration: 420, delay: 1700 + i * 20, easing: 'ease-in', fill: 'forwards' });
    });

    timers.push(setTimeout(() => {
      scene.animate([{ opacity: 1, transform: sceneAt }, { opacity: 0, transform: `${sceneAt} scale(0.96)` }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
      card.animate([
        { transform: 'translate(-50%, -50%) translateY(40px) scale(0.35) rotate(-4deg)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
      ], { duration: 600, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'forwards' });
      [...word.children].forEach((letter, i) => letter.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 300, delay: 260 + i * 40, easing: ease, fill: 'both' },
      ));
    }, 1750));
    timers.push(setTimeout(finish, 3500));
  });
}
