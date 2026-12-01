import { origin, project, spawn, tile, viewport, waypoints, type Point } from '../data/world';
import { setupAtmosphere, setupWorld } from './draw-world';

const directions: Record<string, Point> = {
  arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
  arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
  arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
  arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
};

const markers = waypoints.map(({ position }) => position);
const patrol = [
  project(5.7, 5.7), project(4.4, 5.8), project(4.25, 4.2),
  project(5.8, 3.8), project(7.15, 5.15), spawn,
];
const walkingSpeed = 108;
const patrolSpeed = 30;
const arrivalRadius = 11;

function image(url: string) {
  const sprite = new Image();
  sprite.src = url;
  return sprite.decode().then(() => sprite);
}

function keepOnIsland({ x, y }: Point) {
  const across = (x - origin.x) / tile.halfWidth;
  const depth = (y - origin.y) / tile.halfHeight;
  const limit = (coordinate: number) => Math.min(tile.count - 0.5, Math.max(0.5, coordinate));
  return project(limit((depth + across) / 2), limit((depth - across) / 2));
}

function arrowInput(pressed: Set<string>) {
  const movement = { x: 0, y: 0 };
  for (const key of pressed) {
    movement.x += directions[key].x;
    movement.y += directions[key].y;
  }
  return movement;
}

function portalAt(point: Point) {
  return markers.findIndex(({ x, y }) => Math.hypot(x - point.x, y - point.y) < arrivalRadius);
}

export async function mountPortfolioMap(map: HTMLElement) {
  const hero = map.closest<HTMLElement>('.hero');
  const toggle = hero?.querySelector<HTMLButtonElement>('[data-map-navigation]');
  const canvas = map.querySelector('canvas');
  const labels = Array.from(map.querySelectorAll<HTMLAnchorElement>('[data-waypoint]'));
  const context = canvas?.getContext('2d');
  if (!hero || !toggle || !canvas || !context) return;

  const sprites = await Promise.all([
    image('/sprites/scout-idle.png'), image('/sprites/scout-walk.png'), image('/sprites/waypoints.png'),
  ]).catch(() => undefined);
  if (!sprites) return;

  const paintWorld = setupWorld(context, { idle: sprites[0], walk: sprites[1], markers: sprites[2] });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pressed = new Set<string>();
  const scout = { ...spawn, facing: 0 };
  let offset = { x: 0, y: 0 };
  let paintSky: ReturnType<typeof setupAtmosphere>;
  let destination: { point: Point; portal: number } | undefined;
  let paused = false;
  let inView = false;
  let leaving = false;
  let frame = 0;
  let lastUpdate = 0;
  let sceneTime = 0;
  let roamIndex = 0;
  let roamAfter = performance.now() + 350;

  function draw(moving = false) {
    const time = motion.matches ? 0 : sceneTime;
    paintSky(context!, time);
    paintWorld(offset, scout, moving, time, destination?.portal ?? -1);
  }

  function fitScene() {
    const { width, height } = map.getBoundingClientRect();
    if (!width || !height) return;
    const narrow = width <= 820;
    const scale = narrow
      ? Math.min(width / 362, 1.75)
      : Math.min(width / 425, height / 281, 3.15);

    canvas!.width = Math.max(1, Math.round(width / scale));
    canvas!.height = Math.max(1, Math.round(height / scale));
    const sideOfIsland = tile.count * tile.halfWidth + 6;
    const center = narrow ? canvas!.width / 2 : Math.min(canvas!.width * 0.65, canvas!.width - sideOfIsland);
    offset = {
      x: Math.round(center - viewport.width / 2),
      y: Math.round(canvas!.height - viewport.height - (narrow ? 39 : 30) / scale),
    };
    labels.forEach((label, index) => {
      const point = markers[index];
      label.style.left = ((offset.x + point.x) / canvas!.width * 100) + '%';
      label.style.top = ((offset.y + point.y - 30) / canvas!.height * 100) + '%';
    });
    paintSky = setupAtmosphere(canvas!.width, canvas!.height);
    draw();
  }

  function queueFrame() {
    if (inView && !paused && !leaving && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  function stopFrame() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastUpdate = 0;
  }

  function indicatePortal(index: number) {
    labels.forEach((label, labelIndex) => label.toggleAttribute('data-selected', labelIndex === index));
  }

  function syncNavigation() {
    const interactive = inView && !paused && !leaving;
    const isPlaying = interactive && !motion.matches;
    document.documentElement.toggleAttribute('data-hero-playing', isPlaying);
    map.toggleAttribute('data-inactive', !interactive);
    canvas!.tabIndex = interactive ? 0 : -1;
    toggle!.hidden = motion.matches;
    toggle!.textContent = paused ? 'Resume map' : 'Show navigation';
    toggle!.setAttribute('aria-expanded', String(!isPlaying));
  }

  function openPortal(index: number) {
    const id = waypoints[index].id;
    const section = document.getElementById(id);
    if (!section) return;
    leaving = true;
    pressed.clear();
    destination = undefined;
    indicatePortal(-1);
    stopFrame();
    syncNavigation();
    draw();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: 'instant' });
  }

  function moveScout(vector: Point, distance: number, step: number) {
    scout.facing = Math.abs(vector.x) > Math.abs(vector.y)
      ? (vector.x < 0 ? 1 : 2)
      : (vector.y < 0 ? 3 : 0);
    Object.assign(scout, keepOnIsland({
      x: scout.x + vector.x / distance * step,
      y: scout.y + vector.y / distance * step,
    }));
  }

  function tick(now: number) {
    frame = 0;
    // The pixel-art animation does not need to redraw at the display refresh rate.
    if (lastUpdate && now - lastUpdate < 30) {
      queueFrame();
      return;
    }

    const elapsed = lastUpdate ? Math.min(now - lastUpdate, 60) : 32;
    lastUpdate = now;
    sceneTime += elapsed;

    const playerSteering = pressed.size > 0;
    const roaming = !destination && !playerSteering && !motion.matches && now >= roamAfter;
    const point = destination?.point ?? (roaming ? patrol[roamIndex] : undefined);
    const vector = point ? { x: point.x - scout.x, y: point.y - scout.y } : arrowInput(pressed);
    const distance = Math.hypot(vector.x, vector.y);
    const step = elapsed / 1000 * (roaming ? patrolSpeed : walkingSpeed);
    if (distance > 0) moveScout(vector, distance, point ? Math.min(distance, step) : step);

    if (destination && distance <= step) {
      const portal = destination.portal;
      destination = undefined;
      if (portal !== -1) {
        openPortal(portal);
        return;
      }
    } else if (playerSteering && distance > 0) {
      const portal = portalAt(scout);
      if (portal !== -1) {
        openPortal(portal);
        return;
      }
    } else if (roaming && distance <= step) {
      roamIndex = (roamIndex + 1) % patrol.length;
      roamAfter = now + 600;
    }

    draw(distance > 0);
    if (!motion.matches || destination || playerSteering) queueFrame();
    else lastUpdate = 0;
  }

  function travel(point: Point, portal: number) {
    if (paused || leaving) return;
    pressed.clear();
    roamAfter = performance.now() + 2400;
    if (motion.matches) {
      Object.assign(scout, point);
      if (portal !== -1) openPortal(portal);
      else draw();
      return;
    }

    destination = { point, portal };
    indicatePortal(portal);
    queueFrame();
  }

  for (const [index, label] of labels.entries()) {
    label.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || leaving) return;
      event.preventDefault();
      travel(markers[index], index);
    });
  }

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: (event.clientX - rect.left) / rect.width * canvas.width - offset.x,
      y: (event.clientY - rect.top) / rect.height * canvas.height - offset.y,
    };
    const stand = keepOnIsland(point);
    if (Math.hypot(point.x - stand.x, point.y - stand.y) > 12) return;
    const portal = portalAt(stand);
    travel(portal === -1 ? stand : markers[portal], portal);
  });

  canvas.addEventListener('keydown', (event) => {
    if (paused || leaving || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (!Object.hasOwn(directions, key)) return;
    event.preventDefault();
    destination = undefined;
    indicatePortal(-1);
    roamAfter = performance.now() + 2400;
    if (!event.repeat && !pressed.size) {
      moveScout(directions[key], 1, 2);
      const portal = portalAt(scout);
      if (portal !== -1) {
        openPortal(portal);
        return;
      }
      draw(true);
    }
    pressed.add(key);
    queueFrame();
  });

  canvas.addEventListener('keyup', (event) => {
    pressed.delete(event.key.toLowerCase());
    roamAfter = performance.now() + 2400;
  });
  canvas.addEventListener('blur', () => pressed.clear());
  window.addEventListener('blur', () => pressed.clear());

  toggle.addEventListener('click', () => {
    paused = !paused;
    pressed.clear();
    destination = undefined;
    indicatePortal(-1);
    stopFrame();
    syncNavigation();
    if (paused) document.querySelector<HTMLElement>('#site-navigation a')?.focus({ preventScroll: true });
    draw();
    queueFrame();
  });

  motion.addEventListener('change', () => {
    if (motion.matches) {
      paused = false;
      const pending = destination;
      destination = undefined;
      indicatePortal(-1);
      if (pending) {
        Object.assign(scout, pending.point);
        if (pending.portal !== -1) {
          openPortal(pending.portal);
          return;
        }
      }
      stopFrame();
    }
    syncNavigation();
    draw();
    queueFrame();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFrame();
    else queueFrame();
  });

  function assessView() {
    const rect = hero!.getBoundingClientRect();
    const visibleHeight = Math.min(window.innerHeight, rect.bottom) - Math.max(0, rect.top);
    const visible = visibleHeight >= Math.min(window.innerHeight, rect.height) * 0.42;
    if (visible === inView) return;
    inView = visible;
    if (!inView) {
      pressed.clear();
      destination = undefined;
      indicatePortal(-1);
      stopFrame();
      if (leaving) {
        leaving = false;
        Object.assign(scout, spawn);
        roamAfter = performance.now() + 350;
      }
    }
    syncNavigation();
    queueFrame();
  }

  hero.setAttribute('data-world-ready', '');
  map.dataset.playable = 'true';
  fitScene();
  syncNavigation();
  assessView();
  window.addEventListener('scroll', assessView, { passive: true });
  window.addEventListener('popstate', () => {
    if (!paused && (!location.hash || location.hash === '#top')) {
      canvas.focus({ preventScroll: true });
    }
  });
  const resize = () => {
    fitScene();
    assessView();
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(map);
  else window.addEventListener('resize', resize);
}
