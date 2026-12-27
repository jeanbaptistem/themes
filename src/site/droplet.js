// The border between the two sides of a card is the edge of a body of water. The pointer holds the color it is on: pushed
// into the other side, that color swells and stretches, and past a limit it lets go and flows back.
const CELL = 12; // px between two samples of the shape
const PAD = 2; // samples outside the card, where every outline closes

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Joins two shapes given as signed distances, with a neck of water between them when they are closer than `reach`. */
function join(a, b, reach) {
  const near = Math.max(reach - Math.abs(a - b), 0) / reach;
  return Math.min(a, b) - (near * near * reach) / 4;
}

/** The outline of where `inside` is positive, as an SVG path. Marching squares, with the corners rounded. */
function outline(cols, rows, inside) {
  const values = new Float64Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    values[j * cols + i] = i && j && i < cols - 1 && j < rows - 1 ? inside(i, j) : -CELL;
  }
  const point = ([a, b]) => {
    const t = values[a] / (values[a] - values[b]);
    const at = (n) => [n % cols, Math.floor(n / cols)];
    return at(a).map((v, axis) => (v + (at(b)[axis] - v) * t - PAD) * CELL);
  };
  const next = new Map();
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const n = j * cols + i;
    const corners = [n, n + 1, n + cols + 1, n + cols];
    const crossed = corners.map((a, k) => [a, corners[(k + 1) % 4]]).filter(([a, b]) => values[a] > 0 !== values[b] > 0);
    // Clockwise, the outline goes from an edge that leaves the shape to the one that enters it again.
    crossed.forEach(([a, b], k) => { if (values[a] > 0) next.set(`${Math.min(a, b)} ${Math.max(a, b)}`, crossed[(k + 1) % crossed.length]); });
  }
  let path = "";
  while (next.size) {
    const points = [];
    for (let key = next.keys().next().value; next.has(key);) {
      const edge = next.get(key);
      next.delete(key);
      points.push(point(edge));
      key = `${Math.min(...edge)} ${Math.max(...edge)}`;
    }
    const middle = (k) => { const [a, b] = [points[k], points[(k + 1) % points.length]]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; };
    path += `M${middle(points.length - 1)}${points.map((p, k) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${middle(k)}`).join("")}Z`;
  }
  return `path(evenodd, "${path}")`;
}

for (const card of document.querySelectorAll(".card")) {
  const [dark, light] = card.querySelectorAll(".side");
  const links = card.querySelectorAll("a");
  const pointer = { x: 0, y: 0 };
  /** Which way the held color pushes: dark is on the left and pushes right (1), light pushes left (-1). 0 when nothing is held. */
  let way = 0;
  const drop = { x: 0, y: 0, vx: 0, vy: 0, r: 0 };
  /** The last drop that was let go, on its way back to its side. */
  let loose = { x: 0, y: 0, r: 0, way: 1 };
  let width, cols, rows, size, limit, rest, push, speed, running = 0;

  const rowOf = (y) => clamp(Math.round(y / CELL) + PAD, 0, rows - 1);
  const borderAt = (y) => rest[rowOf(y)] + push[rowOf(y)];

  function measure() {
    const height = card.clientHeight;
    width = card.clientWidth;
    cols = Math.ceil(width / CELL) + 2 * PAD + 1;
    rows = Math.ceil(height / CELL) + 2 * PAD + 1;
    size = clamp(width * 0.12, 44, 150);
    // How far from the middle the pointer can take its color: there the front of the drop is on the fifth of the six colors.
    limit = width * 0.41 - size;
    rest = Float64Array.from({ length: rows }, (_, j) => width * (0.5 + 0.04 * Math.sin((2 * Math.PI * (j - PAD) * CELL) / height + 0.5)));
    push = new Float64Array(rows);
    speed = new Float64Array(rows);
    draw();
  }

  function draw() {
    const shape = (i, j) => {
      const x = (i - PAD) * CELL, y = (j - PAD) * CELL;
      const add = (body, ball, side) => (ball.r < 1 ? body : side * join(side * body, Math.hypot(x - ball.x, y - ball.y) - ball.r, size * 1.6));
      return add(add(x - rest[j] - push[j], loose, loose.way), drop, way);
    };
    light.style.clipPath = outline(cols, rows, shape);
    // Goes 8px under the light side, to leave no seam. All the way, it would show through the round corners.
    dark.style.clipPath = outline(cols, rows, (i, j) => 8 - shape(i, j));
  }

  function move(dt) {
    if (way) {
      drop.vx += (260 * (pointer.x - drop.x) - 24 * drop.vx) * dt;
      drop.vy += (260 * (pointer.y - drop.y) - 24 * drop.vy) * dt;
      drop.x = clamp(drop.x + drop.vx * dt, width / 2 - (way < 0 ? limit : width), width / 2 + (way > 0 ? limit : width));
      drop.y += drop.vy * dt;
      drop.r += (size - drop.r) * (1 - Math.exp(-9 * dt));
    }
    loose.x += (borderAt(loose.y) - loose.way * loose.r - loose.x) * (1 - Math.exp(-11 * dt));
    loose.r *= Math.exp(-5 * dt);
    const pushed = way * clamp(way * (drop.x - rest[rowOf(drop.y)]), 0, limit) * 0.8;
    const pull = push.map((value, j) => (push[j - 1] ?? value) + (push[j + 1] ?? value) - 2 * value);
    for (let j = 0; j < rows; j++) {
      const away = ((j - PAD) * CELL - drop.y) / (size * 2.4);
      // The whole border follows the pointer more than half of the way, and the part near it goes all the way.
      speed[j] += (110 * (pushed * (0.55 + 0.45 * Math.exp(-away * away)) - push[j]) + 2200 * pull[j] - 6 * speed[j]) * dt;
      push[j] += speed[j] * dt;
    }
  }

  function frame(now) {
    // Short steps keep the water stable when the browser draws slowly.
    const steps = Math.ceil(clamp(now - running, 1, 50) / 8);
    for (let k = 0; k < steps; k++) move(clamp(now - running, 1, 50) / 1000 / steps);
    running = now;
    const calm = Math.hypot(drop.vx, drop.vy) < 2 && speed.every((v) => Math.abs(v) < 1.5) && loose.r < 1 && (!way || size - drop.r < 0.5);
    if (calm) {
      running = 0;
      if (!way) push.fill(0), speed.fill(0), loose.r = 0;
    } else requestAnimationFrame(frame);
    draw();
  }

  function hold(side, x = 0, y = 0) {
    if (way) loose = { x: drop.x, y: drop.y, r: drop.r, way };
    way = side;
    Object.assign(drop, { x, y, vx: 0, vy: 0, r: 0 });
    // The link of the held color covers the card, so a click opens what is under the pointer.
    links[0].classList.toggle("held", side === 1);
    links[1].classList.toggle("held", side === -1);
  }

  function touch(x, y) {
    if (!way) hold(x < borderAt(y) ? 1 : -1, x, y);
    else if (way * (x - width / 2) > limit) hold(-way, x, y);
    Object.assign(pointer, { x, y });
    start();
  }

  function start() {
    if (running) return;
    running = performance.now();
    requestAnimationFrame(frame);
  }
  function release() {
    if (!way) return;
    hold(0);
    start();
  }

  new ResizeObserver(measure).observe(card);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
  card.addEventListener("pointermove", ({ clientX, clientY }) => {
    const { left, top } = card.getBoundingClientRect();
    touch(clientX - left, clientY - top);
  });
  card.addEventListener("focusin", ({ target }) => {
    if (!target.matches(":focus-visible")) return;
    const side = target === links[0] ? 1 : -1;
    hold(side, width / 2, card.clientHeight / 2);
    Object.assign(pointer, { x: width / 2 + side * limit * 0.6, y: card.clientHeight / 2 });
    start();
  });
  for (const end of ["pointerleave", "pointercancel", "focusout"]) card.addEventListener(end, release);
  // Coming back with the back button restores the page as it was left.
  addEventListener("pageshow", release);
}
