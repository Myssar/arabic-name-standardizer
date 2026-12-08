/**
 * UniPanel blueprint drawings: fills in the generated geometry (gear teeth,
 * orbit ellipses) and moves the planets. Everything is slow and everything
 * stops under prefers-reduced-motion. No mouse-follow, no parallax.
 *
 * Markup contract:
 *   <path data-gear="cx cy r teeth depth">
 *   <path data-orbit-path="id cx cy rx ry">
 *   <circle data-orbit="id" data-dur="14" data-at=".55">
 */

export const gearPath = (cx, cy, r, teeth, depth) => {
  const pts = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = (i % 4 < 2) ? r : r - depth;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
};

export const orbit = (cx, cy, rx, ry) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

const nums = (s) => s.trim().split(/\s+/).map(Number);

export function mountBlueprint(hero) {
  if (!hero) return;

  for (const node of hero.querySelectorAll('[data-gear]')) {
    node.setAttribute('d', gearPath(...nums(node.dataset.gear)));
  }
  for (const node of hero.querySelectorAll('[data-orbit-path]')) {
    const [id, ...geo] = node.dataset.orbitPath.trim().split(/\s+/);
    node.dataset.path = id;
    node.setAttribute('d', orbit(...geo.map(Number)));
  }

  const planets = [...hero.querySelectorAll('[data-orbit]')].map((p) => {
    const path = hero.querySelector(`[data-path="${p.dataset.orbit}"]`);
    return path && {
      p, path, len: path.getTotalLength(),
      dur: Number(p.dataset.dur) * 1000, at: Number(p.dataset.at) || 0,
    };
  }).filter(Boolean);

  const place = (now) => {
    for (const { p, path, len, dur, at } of planets) {
      const pt = path.getPointAtLength((((now / dur) + at) % 1) * len);
      p.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
    }
  };
  place(0);

  if (!planets.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tick = (now) => {
    if (!hero.isConnected) return;
    if (!document.hidden) place(now);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
