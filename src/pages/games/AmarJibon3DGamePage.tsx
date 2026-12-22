// "আমার জীবন থ্রিডি" — 3D walk/drive mode (12 Dec 2026, owner order:
// the GTA-style Amar Jibon from the Gemini code, adapted honestly —
// a small open neighbourhood, not a full GTA map).
//
// Walk or drive between home / work / study / health / market
// zones, act there (rest, work, study, care, food), refuel at the
// market, watch day turn to night. three.js is lazy-loaded with
// this route only. Progress saves to its OWN localStorage key
// (src/lib/amarJibon3d.ts) — the existing 2D Amar Jibon game and
// its saved progress are completely untouched.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  AMAR_3D_DEFAULT,
  AMAR_3D_ZONES,
  WORLD_HALF,
  advanceHours,
  applyZoneAction,
  loadAmar3d,
  refuel,
  saveAmar3d,
  zoneAt,
  type Amar3dState,
  type Amar3dZone,
} from '../../lib/amarJibon3d';
import GameFooter from './GameFooter';

/** Building footprints the player/car cannot pass through. */
const BUILDINGS: ReadonlyArray<{ x: number; z: number; w: number; d: number; h: number; color: number }> = [
  { x: -34, z: -40, w: 12, d: 9, h: 7, color: 0xf5e6c8 }, // home house
  { x: 34, z: -40, w: 14, d: 10, h: 12, color: 0xbcd6f5 }, // work office
  { x: -34, z: 40, w: 14, d: 10, h: 9, color: 0xe3c8f5 }, // study hall
  { x: 34, z: 40, w: 14, d: 10, h: 10, color: 0xf8d7d7 }, // health centre
  { x: -8, z: -50, w: 10, d: 8, h: 6, color: 0xffe0b2 }, // market stalls
  { x: 8, z: -50, w: 10, d: 8, h: 6, color: 0xffcc80 },
  { x: -14, z: 8, w: 9, d: 9, h: 14, color: 0xd7e8d0 },
  { x: 16, z: 12, w: 9, d: 9, h: 11, color: 0xf3e5c0 },
  { x: -16, z: -10, w: 8, d: 8, h: 8, color: 0xe8dcc8 },
  { x: 14, z: -14, w: 8, d: 8, h: 16, color: 0xcfe0f0 },
];

function collide(x: number, z: number, r: number): { x: number; z: number } {
  let px = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, x));
  let pz = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, z));
  for (const b of BUILDINGS) {
    const dx = px - b.x;
    const dz = pz - b.z;
    const ox = b.w / 2 + r - Math.abs(dx);
    const oz = b.d / 2 + r - Math.abs(dz);
    if (ox > 0 && oz > 0) {
      if (ox < oz) px = b.x + Math.sign(dx || 1) * (b.w / 2 + r);
      else pz = b.z + Math.sign(dz || 1) * (b.d / 2 + r);
    }
  }
  return { x: px, z: pz };
}

export default function AmarJibon3DGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<Amar3dState>(loadAmar3d());
  const [hud, setHud] = useState<Amar3dState>(stateRef.current);
  const [zone, setZone] = useState<Amar3dZone | null>(null);
  const [nearCar, setNearCar] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [pressed, setPressed] = useState<ReadonlySet<string>>(new Set());

  const num = useCallback((n: number) => (bn ? toBnDigits(Math.round(n)) : String(Math.round(n))), [bn]);
  const clock = (hour: number) => {
    const h = Math.floor(hour);
    const m = Math.floor((hour - h) * 60);
    const mm = String(m).padStart(2, '0');
    return bn ? `${toBnDigits(h)}:${mm.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])}` : `${h}:${mm}`;
  };

  const doAction = useCallback(() => {
    const s = stateRef.current;
    if (s.inCar) return;
    const z = zoneAt(s.px, s.pz);
    if (!z) return;
    const res = applyZoneAction(s, z.id);
    stateRef.current = res.state;
    setHud(res.state);
    setMessage(bn ? res.messageBn : res.messageEn);
    saveAmar3d(res.state);
  }, [bn]);

  const doRefuel = useCallback(() => {
    const s = stateRef.current;
    const z = zoneAt(s.inCar ? s.carX : s.px, s.inCar ? s.carZ : s.pz);
    if (z?.id !== 'market') return;
    const res = refuel(s);
    stateRef.current = res.state;
    setHud(res.state);
    setMessage(bn ? res.messageBn : res.messageEn);
    saveAmar3d(res.state);
  }, [bn]);

  const toggleCar = useCallback(() => {
    const s = stateRef.current;
    if (s.inCar) {
      // Step out beside the car.
      const out = collide(s.carX + Math.cos(s.carHeading) * 2.4, s.carZ - Math.sin(s.carHeading) * 2.4, 0.7);
      stateRef.current = { ...s, inCar: false, px: out.x, pz: out.z, heading: s.carHeading };
      setMessage(bn ? 'গাড়ি থেকে নামলেন।' : 'You got out of the car.');
    } else if (Math.hypot(s.px - s.carX, s.pz - s.carZ) < 4.5) {
      stateRef.current = { ...s, inCar: true };
      setMessage(
        s.fuel <= 0
          ? bn ? 'জ্বালানি শেষ — বাজার থেকে ভরুন।' : 'Out of fuel — refuel at the market.'
          : bn ? 'গাড়িতে উঠলেন — চালান!' : 'In the car — drive!',
      );
    }
    setHud(stateRef.current);
    saveAmar3d(stateRef.current);
  }, [bn]);

  const reset = useCallback(() => {
    const ok = window.confirm(
      bn ? 'থ্রিডি জীবন নতুন করে শুরু করবেন? (আগের আমার জীবন গেমের অগ্রগতি থাকবে।)'
        : 'Start the 3D life over? (Your 2D My Life progress stays.)',
    );
    if (!ok) return;
    stateRef.current = { ...AMAR_3D_DEFAULT };
    setHud(stateRef.current);
    setMessage(bn ? 'নতুন জীবন শুরু হলো।' : 'A new life begins.');
    saveAmar3d(stateRef.current);
  }, [bn]);

  // Keyboard: WASD/arrows move, E = zone action, F = enter/exit car.
  useEffect(() => {
    const map: Record<string, string> = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
    };
    const down = (e: KeyboardEvent) => {
      const k = map[e.key];
      if (k) { keysRef.current.add(k); e.preventDefault(); }
      if (e.key === 'e' || e.key === 'E') doAction();
      if (e.key === 'f' || e.key === 'F') toggleCar();
    };
    const up = (e: KeyboardEvent) => { const k = map[e.key]; if (k) keysRef.current.delete(k); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [doAction, toggleCar]);

  useEffect(() => {
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import('three');
        const mount = mountRef.current;
        if (!mount || disposed) return;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87ceeb);
        scene.fog = new THREE.Fog(0x87ceeb, 70, 190);
        const camera = new THREE.PerspectiveCamera(62, 16 / 10, 0.1, 400);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        const resize = () => {
          const w = mount.clientWidth || 640;
          const h = Math.round(w * 0.66);
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        renderer.domElement.setAttribute('data-testid', 'aj3d-canvas');
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.style.userSelect = 'none';
        (renderer.domElement.style as CSSStyleDeclaration & { webkitTouchCallout?: string }).webkitTouchCallout = 'none';
        renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
        mount.appendChild(renderer.domElement);
        window.addEventListener('resize', resize);

        const hemi = new THREE.HemisphereLight(0xffffff, 0x3a6b35, 1.1);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xffffff, 1.6);
        scene.add(sun);
        const moon = new THREE.DirectionalLight(0x9db8ff, 0);
        moon.position.set(-30, 50, -20);
        scene.add(moon);

        // Ground, cross roads, zone discs
        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(WORLD_HALF * 2 + 30, WORLD_HALF * 2 + 30),
          new THREE.MeshLambertMaterial({ color: 0x58a65c }),
        );
        ground.rotation.x = -Math.PI / 2;
        scene.add(ground);
        const roadMat = new THREE.MeshLambertMaterial({ color: 0x333a42 });
        for (const rot of [0, Math.PI / 2]) {
          const road = new THREE.Mesh(new THREE.PlaneGeometry(10, WORLD_HALF * 2), roadMat);
          road.rotation.x = -Math.PI / 2;
          road.rotation.z = rot;
          road.position.y = 0.02;
          scene.add(road);
        }
        const labelSprite = (text: string, color: string) => {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 80;
          const ctx = c.getContext('2d')!;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(8, 12, 240, 56, 16);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 34px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, 128, 42);
          const tex = new THREE.CanvasTexture(c);
          const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
          spr.scale.set(11, 3.4, 1);
          return spr;
        };
        for (const z of AMAR_3D_ZONES) {
          const disc = new THREE.Mesh(
            new THREE.CircleGeometry(z.radius, 36),
            new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.28 }),
          );
          disc.rotation.x = -Math.PI / 2;
          disc.position.set(z.x, 0.04, z.z);
          scene.add(disc);
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(z.radius - 0.5, z.radius, 36),
            new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(z.x, 0.05, z.z);
          scene.add(ring);
          const label = labelSprite(bn ? z.nameBn : z.nameEn, `#${z.color.toString(16).padStart(6, '0')}`);
          label.position.set(z.x, 13, z.z);
          scene.add(label);
        }
        // Buildings + roofs
        for (const b of BUILDINGS) {
          const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(b.w, b.h, b.d),
            new THREE.MeshLambertMaterial({ color: b.color }),
          );
          mesh.position.set(b.x, b.h / 2, b.z);
          scene.add(mesh);
          const roof = new THREE.Mesh(
            new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.72, 2.6, 4),
            new THREE.MeshLambertMaterial({ color: 0x0a3d2c }),
          );
          roof.rotation.y = Math.PI / 4;
          roof.position.set(b.x, b.h + 1.3, b.z);
          scene.add(roof);
        }
        // Trees + lamps (lamps glow at night)
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x7a4a21 });
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x1e7a34 });
        const lampMat = new THREE.MeshBasicMaterial({ color: 0x777777 });
        const lampPositions: Array<[number, number]> = [];
        for (let i = 0; i < 42; i++) {
          const x = ((i * 37) % 110) - 55;
          const z = ((i * 53) % 110) - 55;
          if (Math.abs(x) < 8 || Math.abs(z) < 8) continue;
          if (BUILDINGS.some((b) => Math.abs(x - b.x) < b.w / 2 + 3 && Math.abs(z - b.z) < b.d / 2 + 3)) continue;
          const g = new THREE.Group();
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2, 6), trunkMat);
          trunk.position.y = 1;
          const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.6, 8), leafMat);
          leaves.position.y = 4.3;
          g.add(trunk, leaves);
          g.position.set(x, 0, z);
          scene.add(g);
        }
        for (const [x, z] of [[-7, -24], [7, -24], [-7, 24], [7, 24], [-24, -7], [24, -7], [-24, 7], [24, 7], [-7, 0], [7, 0]] as const) {
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.12, 5, 6),
            new THREE.MeshLambertMaterial({ color: 0x444444 }),
          );
          pole.position.set(x, 2.5, z);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), lampMat);
          bulb.position.set(x, 5.2, z);
          scene.add(pole, bulb);
          lampPositions.push([x, z]);
        }

        // Player (simple person: legs, shirt, head)
        const player = new THREE.Group();
        const legs = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.85, 0.4),
          new THREE.MeshLambertMaterial({ color: 0x263238 }),
        );
        legs.position.y = 0.43;
        const shirt = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.85, 0.46),
          new THREE.MeshLambertMaterial({ color: 0x0a3d2c }),
        );
        shirt.position.y = 1.28;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 14, 14),
          new THREE.MeshLambertMaterial({ color: 0xc98d5e }),
        );
        head.position.y = 2.02;
        player.add(legs, shirt, head);
        scene.add(player);

        // Car (same simple style as 3D Drive) + headlight
        const car = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2, 0.6, 4.2),
          new THREE.MeshLambertMaterial({ color: 0x0a3d2c }),
        );
        body.position.y = 0.55;
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 0.6, 2),
          new THREE.MeshLambertMaterial({ color: 0xd9a441 }),
        );
        cabin.position.set(0, 1.1, -0.2);
        car.add(body, cabin);
        const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 14);
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
        const wheels: InstanceType<typeof THREE.Mesh>[] = [];
        for (const [x, z] of [[-1, 1.35], [1, 1.35], [-1, -1.35], [1, -1.35]] as const) {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(x, 0.42, z);
          car.add(w);
          wheels.push(w);
        }
        const headlight = new THREE.SpotLight(0xffe9a8, 0, 42, 0.5, 0.5);
        headlight.position.set(0, 1, -2);
        car.add(headlight);
        headlight.target.position.set(0, 0, -18);
        car.add(headlight.target);
        scene.add(car);

        const daySky = new THREE.Color(0x87ceeb);
        const duskSky = new THREE.Color(0xf2a65a);
        const nightSky = new THREE.Color(0x0d1b33);
        const sky = new THREE.Color();

        let speed = 0;
        let last = performance.now();
        let hudAt = 0;
        let saveAt = 0;
        const drawMinimap = (s: Amar3dState) => {
          const cvs = minimapRef.current;
          if (!cvs) return;
          const ctx = cvs.getContext('2d');
          if (!ctx) return;
          const S = cvs.width;
          const scale = S / (WORLD_HALF * 2 + 8);
          const mx = (x: number) => (x + WORLD_HALF + 4) * scale;
          const mz = (z: number) => (z + WORLD_HALF + 4) * scale;
          ctx.fillStyle = '#dff0d8';
          ctx.fillRect(0, 0, S, S);
          ctx.fillStyle = '#9aa5ad';
          ctx.fillRect(mx(-5), 0, 10 * scale, S);
          ctx.fillRect(0, mz(-5), S, 10 * scale);
          for (const z of AMAR_3D_ZONES) {
            ctx.fillStyle = `#${z.color.toString(16).padStart(6, '0')}`;
            ctx.beginPath();
            ctx.arc(mx(z.x), mz(z.z), Math.max(5, z.radius * scale), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#d9a441';
          ctx.fillRect(mx(s.carX) - 3, mz(s.carZ) - 3, 6, 6);
          const px = s.inCar ? s.carX : s.px;
          const pz = s.inCar ? s.carZ : s.pz;
          const hd = s.inCar ? s.carHeading : s.heading;
          ctx.save();
          ctx.translate(mx(px), mz(pz));
          ctx.rotate(Math.atan2(Math.cos(hd), -Math.sin(hd)) + Math.PI);
          ctx.fillStyle = '#0a3d2c';
          ctx.beginPath();
          ctx.moveTo(0, -7);
          ctx.lineTo(5, 5);
          ctx.lineTo(-5, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        const tick = (now: number) => {
          if (disposed) return;
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          const keys = keysRef.current;
          let s = stateRef.current;
          // Clock: one game hour per 20 real seconds.
          s = advanceHours(s, dt / 20);
          const steer = (keys.has('left') ? 1 : 0) - (keys.has('right') ? 1 : 0);
          if (s.inCar) {
            if (keys.has('up') && s.fuel > 0) speed = Math.min(speed + 16 * dt, 24);
            else if (keys.has('down')) speed = Math.max(speed - 24 * dt, -8);
            else speed *= Math.max(0, 1 - 1.6 * dt);
            if (Math.abs(speed) < 0.05 && !keys.has('up') && !keys.has('down')) speed = 0;
            const carHeading = s.carHeading + steer * dt * (0.9 + Math.min(Math.abs(speed), 20) * 0.045) * Math.sign(speed || 1);
            const nx = s.carX - Math.sin(carHeading) * speed * dt;
            const nz = s.carZ - Math.cos(carHeading) * speed * dt;
            const hit = collide(nx, nz, 1.7);
            if (Math.abs(hit.x - nx) > 0.01 || Math.abs(hit.z - nz) > 0.01) speed *= 0.4;
            const fuel = Math.max(0, s.fuel - Math.abs(speed) * dt * 0.055);
            s = { ...s, carX: hit.x, carZ: hit.z, carHeading, px: hit.x, pz: hit.z, heading: carHeading, fuel };
            for (const w of wheels) w.rotation.x += speed * dt * 2.2;
          } else {
            speed = 0;
            const heading = s.heading + steer * dt * 2.4;
            const move = (keys.has('up') ? 6.5 : 0) - (keys.has('down') ? 4 : 0);
            const nx = s.px - Math.sin(heading) * move * dt;
            const nz = s.pz - Math.cos(heading) * move * dt;
            const hit = collide(nx, nz, 0.7);
            s = { ...s, px: hit.x, pz: hit.z, heading };
            player.position.y = move !== 0 ? Math.abs(Math.sin(now / 130)) * 0.14 : 0;
          }
          stateRef.current = s;

          player.position.set(s.px, player.position.y, s.pz);
          player.rotation.y = s.heading;
          player.visible = !s.inCar;
          car.position.set(s.carX, 0, s.carZ);
          car.rotation.y = s.carHeading;

          // Day/night from the game clock.
          const sunAngle = ((s.hour - 6) / 12) * Math.PI; // 6h sunrise, 18h sunset
          const daylight = Math.max(0, Math.sin(sunAngle));
          sun.position.set(Math.cos(sunAngle) * 80, Math.max(6, Math.sin(sunAngle) * 80), 30);
          sun.intensity = daylight * 1.7;
          moon.intensity = daylight < 0.08 ? 0.55 : 0;
          hemi.intensity = 0.28 + daylight * 0.85;
          if (daylight > 0.35) sky.copy(daySky);
          else if (daylight > 0.05) sky.copy(duskSky).lerp(daySky, (daylight - 0.05) / 0.3);
          else sky.copy(nightSky).lerp(duskSky, daylight / 0.05);
          scene.background = sky;
          (scene.fog as InstanceType<typeof THREE.Fog>).color.copy(sky);
          lampMat.color.setHex(daylight < 0.25 ? 0xffd76a : 0x777777);
          headlight.intensity = s.inCar && daylight < 0.3 ? 260 : 0;

          // Follow camera behind the player/car.
          const fx = s.inCar ? s.carX : s.px;
          const fz = s.inCar ? s.carZ : s.pz;
          const fh = s.inCar ? s.carHeading : s.heading;
          const dist = s.inCar ? 13 : 10.5;
          const camX = fx + Math.sin(fh) * dist;
          const camZ = fz + Math.cos(fh) * dist;
          camera.position.lerp(new THREE.Vector3(camX, s.inCar ? 6.5 : 5.6, camZ), 0.08);
          camera.lookAt(fx - Math.sin(fh) * 6, 1.4, fz - Math.cos(fh) * 6);

          renderer.render(scene, camera);
          if (now - hudAt > 220) {
            hudAt = now;
            setHud(s);
            setZone(zoneAt(s.inCar ? s.carX : s.px, s.inCar ? s.carZ : s.pz));
            setNearCar(!s.inCar && Math.hypot(s.px - s.carX, s.pz - s.carZ) < 4.5);
            drawMinimap(s);
          }
          if (now - saveAt > 2500) {
            saveAt = now;
            saveAmar3d(s);
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', resize);
          saveAmar3d(stateRef.current);
          renderer.dispose();
          if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => { disposed = true; cleanup(); };
    // bn only affects zone label sprites; scene rebuilds on language switch.
  }, [bn]);

  // Long-press must never open the browser context menu / text
  // selection while moving (owner video, 12 Dec 2026): capture the
  // pointer, preventDefault every pointer event + contextmenu, and
  // the button styles carry touch-action/user-select/callout none.
  const hold = (key: string) => {
    const release = (e: React.PointerEvent) => {
      e.preventDefault();
      keysRef.current.delete(key);
      setPressed((prev) => { const next = new Set(prev); next.delete(key); return next; });
    };
    return {
      className: 'edu-game-btn',
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        keysRef.current.add(key);
        setPressed((prev) => new Set(prev).add(key));
      },
      onPointerUp: release,
      onPointerCancel: release,
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
  };
  const padBtn = (key: string, primary = false): React.CSSProperties => ({
    ...btnStyle,
    ...(primary ? { background: 'linear-gradient(160deg, #0e5a40, #0a3d2c)', color: '#fff', borderColor: '#d9a441' } : {}),
    ...(pressed.has(key)
      ? { transform: 'scale(0.94)', filter: 'brightness(1.18)', boxShadow: 'inset 0 3px 10px rgba(0,0,0,.35), 0 1px 3px rgba(10,61,44,.35)' }
      : {}),
  });

  const bar = (label: string, value: number, color: string, testid: string) => (
    <div style={{ minWidth: 118, flex: '1 1 118px' }}>
      <div style={{ fontSize: 13, fontWeight: 700 }}>{label}: {num(value)}%</div>
      <div style={{ height: 9, borderRadius: 99, background: '#e3ddd0', overflow: 'hidden' }}>
        <div data-testid={testid} style={{ width: `${Math.round(value)}%`, height: '100%', background: color, transition: 'width .3s' }} />
      </div>
    </div>
  );

  return (
    <PageShell titleBn="আমার জীবন থ্রিডি" titleEn="My Life 3D" wide maxWidth={900}>
      <Breadcrumb items={[
        { label: bn ? 'গেমস' : 'Games', to: '/games' },
        { label: bn ? 'আমার জীবন' : 'My Life', to: '/games/amar-jibon' },
        { label: bn ? 'থ্রিডি' : '3D' },
      ]} />
      <h1>{bn ? 'আমার জীবন থ্রিডি' : 'My Life 3D'}</h1>
      <style>{`.edu-game-btn{-webkit-touch-callout:none!important;-webkit-user-select:none!important;user-select:none!important;touch-action:none!important}`}</style>
      <p>
        {bn
          ? 'ছোট্ট একটা পাড়ায় হাঁটুন বা গাড়ি চালান — বাড়িতে বিশ্রাম, কাজে আয়, পড়াশোনায় দক্ষতা, স্বাস্থ্যকেন্দ্রে চিকিৎসা, বাজারে খাবার আর জ্বালানি। কিবোর্ডে W A S D / তীর চিহ্ন, E চাপলে কাজ, F চাপলে গাড়িতে ওঠা-নামা। মোবাইলে নিচের বাটন ব্যবহার করুন। অগ্রগতি এই ডিভাইসেই সেভ থাকে।'
          : 'Walk or drive around a small neighbourhood — rest at home, earn at work, build skill by studying, get care, and buy food and fuel at the market. W A S D / arrows to move, E to act, F to enter or exit the car. On mobile use the buttons below. Progress saves on this device.'}
      </p>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', margin: '12px 0' }}>
        <div style={{ fontWeight: 800, fontSize: 18 }} data-testid="aj3d-money">
          {bn ? 'টাকা' : 'Money'}: ৳{num(hud.money)}
        </div>
        <div style={{ fontWeight: 700 }} data-testid="aj3d-clock">
          {bn ? `দিন ${num(hud.day)} · ${clock(hud.hour)}` : `Day ${hud.day} · ${clock(hud.hour)}`}
          {' · '}{hud.inCar ? (bn ? 'গাড়িতে' : 'Driving') : (bn ? 'হাঁটছেন' : 'Walking')}
        </div>
        {bar(bn ? 'শক্তি' : 'Energy', hud.energy, '#2e7d32', 'aj3d-energy')}
        {bar(bn ? 'দক্ষতা' : 'Skill', hud.skill, '#6a1b9a', 'aj3d-skill')}
        {bar(bn ? 'চাপ' : 'Stress', hud.stress, '#c62828', 'aj3d-stress')}
        {bar(bn ? 'জ্বালানি' : 'Fuel', hud.fuel, '#ef6c00', 'aj3d-fuel')}
      </div>

      {failed ? (
        <p role="alert">
          {bn
            ? 'এই ডিভাইসে থ্রিডি গেমটি চালু করা যায়নি। আগের আমার জীবন গেমটি খেলতে পারেন।'
            : 'The 3D game could not start on this device. You can play the original My Life game.'}
        </p>
      ) : (
        <div style={{ position: 'relative' }}>
          <div
            ref={mountRef}
            data-testid="aj3d-mount"
            onContextMenu={(e) => e.preventDefault()}
            style={{ width: '100%', borderRadius: 14, overflow: 'hidden', background: '#87ceeb', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
          />
          <canvas
            ref={minimapRef}
            width={128}
            height={128}
            data-testid="aj3d-minimap"
            aria-label={bn ? 'ছোট মানচিত্র' : 'Minimap'}
            style={{
              position: 'absolute', top: 10, right: 10, width: 104, height: 104,
              borderRadius: 12, border: '2px solid rgba(10,61,44,.55)', background: '#dff0d8', touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none', pointerEvents: 'none',
            }}
          />
          {zone && (
            <div
              data-testid="aj3d-zone"
              style={{
                position: 'absolute', left: 10, top: 10, background: 'rgba(10,61,44,.88)', color: '#fff',
                padding: '7px 12px', borderRadius: 99, fontWeight: 700, fontSize: 14,
              }}
            >
              {bn ? zone.nameBn : zone.nameEn}
            </div>
          )}
        </div>
      )}

      <div aria-live="polite" style={{ minHeight: 26, margin: '10px 0 2px', fontWeight: 600 }}>
        {message}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <button type="button" {...hold('left')} aria-label={bn ? 'বামে ঘুরুন' : 'Turn left'} style={padBtn('left')}>◀</button>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" {...hold('up')} aria-label={bn ? 'সামনে' : 'Forward'} style={padBtn('up', true)}>▲</button>
            <button type="button" {...hold('down')} aria-label={bn ? 'পেছনে / ব্রেক' : 'Back / brake'} style={padBtn('down')}>▼</button>
          </div>
          <button type="button" {...hold('right')} aria-label={bn ? 'ডানে ঘুরুন' : 'Turn right'} style={padBtn('right')}>▶</button>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          {zone?.id === 'market' && (
            <button type="button" onClick={doRefuel} onContextMenu={(e) => e.preventDefault()} className="edu-game-btn" data-testid="aj3d-refuel" style={{ ...actionStyle, background: 'linear-gradient(160deg, #f57c00, #e65100)' }}>
              {bn ? 'জ্বালানি ভরুন ৳৩০০' : 'Refuel ৳300'}
            </button>
          )}
          <button
            type="button"
            onClick={doAction}
            onContextMenu={(e) => e.preventDefault()}
            disabled={!zone || hud.inCar}
            className="edu-game-btn" data-testid="aj3d-action"
            style={{ ...actionStyle, opacity: !zone || hud.inCar ? 0.45 : 1 }}
          >
            {zone ? (bn ? zone.actionBn : zone.actionEn) : (bn ? 'জায়গায় যান' : 'Go to a place')}
          </button>
          <button
            type="button"
            onClick={toggleCar}
            onContextMenu={(e) => e.preventDefault()}
            disabled={!hud.inCar && !nearCar}
            className="edu-game-btn" data-testid="aj3d-car"
            style={{ ...actionStyle, background: 'linear-gradient(160deg, #e8bc5a, #d9a441)', color: '#0a3d2c', borderColor: '#0a3d2c', opacity: !hud.inCar && !nearCar ? 0.45 : 1 }}
          >
            {hud.inCar ? (bn ? 'গাড়ি থেকে নামুন' : 'Exit car') : (bn ? 'গাড়িতে উঠুন' : 'Enter car')}
          </button>
        </div>
      </div>

      <p style={{ marginTop: 18, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
        <Link to="/games/amar-jibon" style={{ color: 'var(--amber, #d9a441)', fontWeight: 700 }}>
          ← {bn ? 'আগের আমার জীবন গেম' : 'Original My Life game'}
        </Link>
        <button
          type="button"
          onClick={reset}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', textDecoration: 'underline', font: 'inherit' }}
        >
          {bn ? 'থ্রিডি জীবন নতুন করে শুরু' : 'Restart 3D life'}
        </button>
      </p>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={bn
          ? `আমার জীবন থ্রিডিতে আমি দিন ${toBnDigits(hud.day)}-এ আছি, টাকা ৳${toBnDigits(hud.money)}! তুমি কেমন জীবন গড়বে?`
          : `In My Life 3D I am on day ${hud.day} with ৳${hud.money}! What life will you build?`}
        shareTitle={bn ? 'আমার জীবন থ্রিডি' : 'My Life 3D'}
        shareDisabled={false}
        nextGamePath="/games/drive-3d"
        nextGameName={bn ? 'থ্রিডি ড্রাইভ' : '3D Drive'}
        gameRef={mountRef}
      />
      <GameGuide slug="amar-jibon-3d" />
    </PageShell>
  );
}

const btnStyle: React.CSSProperties = {
  width: 74, height: 68, fontSize: 26, borderRadius: 18,
  border: '2px solid #0a3d2c',
  background: 'linear-gradient(160deg, #fffdf6, #f0e7d3)',
  color: '#0a3d2c', fontWeight: 800,
  boxShadow: '0 4px 12px rgba(10,61,44,.28), inset 0 1px 0 rgba(255,255,255,.8)',
  transition: 'transform .08s ease, filter .08s ease, box-shadow .08s ease',
  touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none', cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
};

const actionStyle: React.CSSProperties = {
  minHeight: 64, padding: '14px 24px', fontSize: 17, fontWeight: 800, borderRadius: 18,
  border: '2px solid #d9a441',
  background: 'linear-gradient(160deg, #0e5a40, #0a3d2c)', color: '#fff', cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(10,61,44,.30), inset 0 1px 0 rgba(255,255,255,.25)',
  touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none', WebkitTapHighlightColor: 'transparent',
};
