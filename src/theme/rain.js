/**
 * Arabic-letter rain for the blueprint hero.
 *
 * Letters fall like raindrops: different sizes, speeds and depths, each one
 * restarting at a new column and a new letter when it lands, so the pattern
 * never visibly repeats. Under prefers-reduced-motion the letters stay where
 * they are, scattered and still.
 *
 * Styling lives in blueprint.css; only per-drop numbers are set here, through
 * CSS custom properties (CSSOM writes are allowed by the extension CSP).
 */

const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const pick = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];
const between = (a, b) => a + Math.random() * (b - a);

function dress(drop, firstRun) {
  // Depth drives everything: near drops are bigger, brighter and faster.
  const depth = Math.random();
  drop.textContent = pick();
  drop.style.setProperty('--x', `${between(1, 99).toFixed(2)}%`);
  drop.style.setProperty('--y', `${between(4, 92).toFixed(2)}%`);   // resting place (reduced motion)
  drop.style.setProperty('--size', `${(14 + depth * 26).toFixed(1)}px`);
  drop.style.setProperty('--alpha', (0.14 + depth * 0.32).toFixed(2));
  drop.style.setProperty('--dur', `${(11 - depth * 6 + between(-1, 1)).toFixed(2)}s`);
  drop.style.setProperty('--blur', depth < 0.25 ? '1px' : '0px');
  // On the first run, start drops part-way through their fall so the hero is
  // already full of rain instead of filling up from the top.
  drop.style.setProperty('--delay', firstRun ? `-${between(0, 10).toFixed(2)}s` : '0s');
}

export function mountRain(hero, count = 46) {
  if (!hero) return;
  const sky = document.createElement('div');
  sky.className = 'rain';
  sky.setAttribute('aria-hidden', 'true');

  for (let i = 0; i < count; i++) {
    const drop = document.createElement('span');
    drop.className = 'drop';
    dress(drop, true);
    // Each landing re-rolls the drop. Restart the animation by toggling the
    // class so the new duration and column take effect.
    drop.addEventListener('animationiteration', () => {
      dress(drop, false);
      drop.classList.remove('drop');
      void drop.offsetWidth;
      drop.classList.add('drop');
    });
    sky.append(drop);
  }
  hero.prepend(sky);
}
