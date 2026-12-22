// Eduvelto 3D Drive — city driving game (three.js, lazy-loaded
// with this route so the library never touches the entry bundle).
// Upgraded 12 Dec 2026 from the owner's CityDrivePassengers3D code
// (~/workspace/eduorbit/city-drive-owner-code-2026-12-12.jsx),
// adapted to TypeScript: sidewalks, parked cars, traffic, trees,
// and a waiting passenger to pick up and drop off for a fare.
// Steer with arrow keys / A,D or the big hold buttons; W/S or
// buttons for throttle/brake. Distance, best distance and fares
// are the player's own — no invented scores.
import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import GameFooter from './GameFooter';

const BEST_KEY = 'eduvelto-drive3d-best-m';

export default function Drive3DGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const [hud, setHud] = useState({ speed: 0, distance: 0, fare: 0, passenger: 'waiting' as 'waiting' | 'aboard' | 'dropped' });
  const [best, setBest] = useState<number>(() => {
    try { return Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
  });
  const [failed, setFailed] = useState(false);
  const [pressed, setPressed] = useState<ReadonlySet<string>>(new Set());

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
        scene.fog = new THREE.Fog(0x87ceeb, 60, 220);
        const camera = new THREE.PerspectiveCamera(65, 16 / 10, 0.1, 400);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        const resize = () => {
          const w = mount.clientWidth || 640;
          const h = Math.round(w * 0.625);
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.style.userSelect = 'none';
        (renderer.domElement.style as CSSStyleDeclaration & { webkitTouchCallout?: string }).webkitTouchCallout = 'none';
        renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
        mount.appendChild(renderer.domElement);
        window.addEventListener('resize', resize);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x3a6b35, 1.1));
        const sun = new THREE.DirectionalLight(0xffffff, 1.6);
        sun.position.set(20, 40, 10);
        scene.add(sun);

        // Ground + road (long planes; dashes/trees recycle past camera)
        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(400, 600),
          new THREE.MeshLambertMaterial({ color: 0x4caf50 }),
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.z = -200;
        scene.add(ground);
        const road = new THREE.Mesh(
          new THREE.PlaneGeometry(12, 600),
          new THREE.MeshLambertMaterial({ color: 0x333a42 }),
        );
        road.rotation.x = -Math.PI / 2;
        road.position.set(0, 0.02, -200);
        scene.add(road);

        // Sidewalks (owner city code) either side of the road
        const walkMat = new THREE.MeshLambertMaterial({ color: 0xb8b2a4 });
        for (const sx of [-8.2, 8.2]) {
          const walk = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 600), walkMat);
          walk.rotation.x = -Math.PI / 2;
          walk.position.set(sx, 0.04, -200);
          scene.add(walk);
        }
        const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const dashes: InstanceType<typeof THREE.Mesh>[] = [];
        for (let i = 0; i < 40; i++) {
          const d = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3), dashMat);
          d.rotation.x = -Math.PI / 2;
          d.position.set(0, 0.05, -i * 8);
          scene.add(d);
          dashes.push(d);
        }
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x7a4a21 });
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x1e7a34 });
        const trees: InstanceType<typeof THREE.Group>[] = [];
        for (let i = 0; i < 36; i++) {
          const g = new THREE.Group();
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2, 6), trunkMat);
          trunk.position.y = 1;
          const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.8, 4.5, 8), leafMat);
          leaves.position.y = 4.2;
          g.add(trunk, leaves);
          const side = i % 2 === 0 ? -1 : 1;
          g.position.set(side * (10 + (i % 5) * 3), 0, -i * 9);
          scene.add(g);
          trees.push(g);
        }
        // Traffic cones to dodge
        const coneMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
        const cones: InstanceType<typeof THREE.Mesh>[] = [];
        for (let i = 0; i < 10; i++) {
          const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 10), coneMat);
          c.position.set((Math.random() * 8 - 4), 0.6, -60 - i * 35);
          scene.add(c);
          cones.push(c);
        }

        // Parked cars along both curbs + moving traffic (owner code)
        const carColors = [0xef4444, 0x3b82f6, 0xa855f7, 0x10b981, 0xf59e0b, 0xe2e8f0];
        const makeCar = (color: number) => {
          const g = new THREE.Group();
          const b = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.6, 4), new THREE.MeshLambertMaterial({ color }));
          b.position.y = 0.55;
          const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.9), new THREE.MeshLambertMaterial({ color: 0x22303c }));
          cab.position.set(0, 1.1, -0.15);
          g.add(b, cab);
          return g;
        };
        const parked: InstanceType<typeof THREE.Group>[] = [];
        for (let i = 0; i < 14; i++) {
          const g = makeCar(carColors[i % carColors.length]);
          g.position.set(i % 2 === 0 ? -6.4 : 6.4, 0, -20 - i * 24);
          scene.add(g);
          parked.push(g);
        }
        const traffic: InstanceType<typeof THREE.Group>[] = [];
        for (let i = 0; i < 6; i++) {
          const g = makeCar(carColors[(i + 2) % carColors.length]);
          g.position.set([-3.2, 0, 3.2][i % 3], 0, -55 - i * 42);
          scene.add(g);
          traffic.push(g);
        }
        // Waiting passenger on the sidewalk + drop-off marker ring
        const passenger = new THREE.Group();
        const pLegs = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.38), new THREE.MeshLambertMaterial({ color: 0x263238 }));
        pLegs.position.y = 0.4;
        const pShirt = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.82, 0.44), new THREE.MeshLambertMaterial({ color: 0xc62828 }));
        pShirt.position.y = 1.2;
        const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), new THREE.MeshLambertMaterial({ color: 0xc98d5e }));
        pHead.position.y = 1.92;
        const pMarker = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 1.1, 4),
          new THREE.MeshBasicMaterial({ color: 0xd9a441 }),
        );
        pMarker.rotation.x = Math.PI;
        pMarker.position.y = 3.1;
        passenger.add(pLegs, pShirt, pHead, pMarker);
        passenger.position.set(5.7, 0, -85);
        scene.add(passenger);
        const dropRing = new THREE.Mesh(
          new THREE.RingGeometry(1.6, 2.3, 28),
          new THREE.MeshBasicMaterial({ color: 0x2e7d32, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
        );
        dropRing.rotation.x = -Math.PI / 2;
        dropRing.position.set(-5.2, 0.07, -160);
        dropRing.visible = false;
        scene.add(dropRing);

        // Player car (simple boxes)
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
        scene.add(car);

        let speed = 0; // m/s
        let distance = 0;
        let fare = 0;
        let passengerState: 'waiting' | 'aboard' | 'dropped' = 'waiting';
        let tripStart = 0;
        let droppedAt = 0;
        let last = performance.now();
        let hudAt = 0;
        const tick = (now: number) => {
          if (disposed) return;
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          const keys = keysRef.current;
          if (keys.has('up')) speed = Math.min(speed + 14 * dt, 42);
          else if (keys.has('down')) speed = Math.max(speed - 22 * dt, 0);
          else speed = Math.max(speed - 3.5 * dt, 0);
          const steer = (keys.has('left') ? -1 : 0) + (keys.has('right') ? 1 : 0);
          car.position.x = Math.max(-4.6, Math.min(4.6, car.position.x + steer * (4 + speed * 0.22) * dt));
          car.rotation.y = -steer * 0.18;
          for (const w of wheels) w.rotation.x += speed * dt * 2.2;
          distance += speed * dt;

          const move = speed * dt;
          for (const d of dashes) { d.position.z += move; if (d.position.z > 12) d.position.z -= 320; }
          for (const t of trees) { t.position.z += move; if (t.position.z > 16) t.position.z -= 324; }
          for (const c of cones) {
            c.position.z += move;
            if (c.position.z > 10) {
              c.position.z -= 350;
              c.position.x = Math.random() * 8 - 4;
            }
            if (Math.abs(c.position.z) < 2.2 && Math.abs(c.position.x - car.position.x) < 1.3 && speed > 2) {
              speed = Math.max(speed * 0.35, 0); // hit a cone: slow down
              c.position.z -= 60;
              c.position.x = Math.random() * 8 - 4;
            }
          }
          for (const g of parked) { g.position.z += move; if (g.position.z > 16) g.position.z -= 336; }
          for (const g of traffic) {
            g.position.z += Math.max(speed - 9, -2) * dt; // traffic drives slower, same direction
            if (g.position.z > 14) {
              g.position.z -= 300 + Math.random() * 60;
              g.position.x = [-3.2, 0, 3.2][Math.floor(Math.random() * 3)];
            }
            if (Math.abs(g.position.z) < 3.6 && Math.abs(g.position.x - car.position.x) < 1.8 && speed > 3) {
              speed = Math.max(speed * 0.3, 0); // bump: slow right down
              g.position.z -= 70;
            }
          }
          // Passenger pickup / drop-off for a fare
          pMarker.rotation.y += dt * 3;
          if (passengerState === 'waiting') {
            passenger.position.z += move;
            passenger.position.y = Math.abs(Math.sin(now / 240)) * 0.12; // waiting bounce
            if (Math.abs(passenger.position.z) < 4 && Math.abs(passenger.position.x - car.position.x) < 2.6) {
              passengerState = 'aboard';
              tripStart = distance;
              passenger.visible = false;
              dropRing.visible = true;
              dropRing.position.set(passenger.position.x > 0 ? -5.2 : 5.2, 0.07, -130 - Math.random() * 60);
            } else if (passenger.position.z > 14) {
              passenger.position.z = -120 - Math.random() * 60;
              passenger.position.x = Math.random() > 0.5 ? 5.7 : -5.7;
            }
          } else if (passengerState === 'aboard') {
            dropRing.position.z += move;
            dropRing.rotation.z += dt * 1.5;
            if (Math.abs(dropRing.position.z) < 5 && Math.abs(dropRing.position.x - car.position.x) < 3.2) {
              fare += 100 + Math.round(distance - tripStart);
              passengerState = 'dropped';
              droppedAt = now;
              dropRing.visible = false;
            } else if (dropRing.position.z > 16) {
              dropRing.position.z = -110; // missed it — marker comes round again
            }
          } else if (now - droppedAt > 2600) {
            passengerState = 'waiting';
            passenger.visible = true;
            passenger.position.set(Math.random() > 0.5 ? 5.7 : -5.7, 0, -110 - Math.random() * 50);
          }
          camera.position.set(car.position.x * 0.55, 5.2, 11.5);
          camera.lookAt(car.position.x * 0.8, 1, -18);
          renderer.render(scene, camera);
          if (now - hudAt > 200) {
            hudAt = now;
            setHud({ speed: Math.round(speed * 3.6), distance: Math.floor(distance), fare, passenger: passengerState });
            setBest((prev) => {
              const next = Math.max(prev, Math.floor(distance));
              if (next !== prev) {
                try { window.localStorage.setItem(BEST_KEY, String(next)); } catch { /* ignore */ }
              }
              return next;
            });
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', resize);
          renderer.dispose();
          mount.removeChild(renderer.domElement);
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => { disposed = true; cleanup(); };
  }, []);

  useEffect(() => {
    const map: Record<string, string> = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
    };
    const down = (e: KeyboardEvent) => { const k = map[e.key]; if (k) { keysRef.current.add(k); e.preventDefault(); } };
    const up = (e: KeyboardEvent) => { const k = map[e.key]; if (k) keysRef.current.delete(k); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  // Long-press must never open the browser context menu / text
  // selection while steering (owner video, 12 Dec 2026): capture
  // the pointer, preventDefault every pointer event + contextmenu,
  // and the button styles carry touch-action/user-select/callout
  // none. Pressed state is visual only.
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
  const num = (n: number) => (bn ? toBnDigits(n) : String(n));

  return (
    <PageShell titleBn="থ্রিডি ড্রাইভ" titleEn="3D Drive" wide maxWidth={860}>
      <Breadcrumb items={[
        { label: bn ? 'গেমস' : 'Games', to: '/games' },
        { label: bn ? 'থ্রিডি ড্রাইভ' : '3D Drive' },
      ]} />
      <h1>{bn ? 'থ্রিডি ড্রাইভ' : '3D Drive'}</h1>
      <style>{`.edu-game-btn{-webkit-touch-callout:none!important;-webkit-user-select:none!important;user-select:none!important;touch-action:none!important}`}</style>
      <p>
        {bn
          ? 'শহরের রাস্তায় গাড়ি চালান — ট্রাফিক আর কোন এড়িয়ে যান, ফুটপাথে অপেক্ষা করা যাত্রীকে তুলে সবুজ চিহ্নে নামিয়ে ভাড়া আয় করুন। কিবোর্ডে তীর চিহ্ন বা W A S D, মোবাইলে বড় বাটন চেপে ধরুন।'
          : 'Drive the city road — dodge traffic and cones, pick up the waiting passenger on the sidewalk and drop them at the green marker to earn a fare. Arrow keys or W A S D, or hold the big buttons on mobile.'}
      </p>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontWeight: 700, margin: '10px 0' }}>
        <span>{bn ? 'গতি' : 'Speed'}: {num(hud.speed)} {bn ? 'কিমি/ঘণ্টা' : 'km/h'}</span>
        <span>{bn ? 'দূরত্ব' : 'Distance'}: {num(hud.distance)} {bn ? 'মিটার' : 'm'}</span>
        <span>{bn ? 'আপনার সেরা' : 'Your best'}: {num(best)} {bn ? 'মিটার' : 'm'}</span>
        <span data-testid="drive-fare">{bn ? 'ভাড়া আয়' : 'Fares earned'}: ৳{num(hud.fare)}</span>
        <span data-testid="drive-passenger">
          {hud.passenger === 'waiting'
            ? bn ? '🧍 যাত্রী অপেক্ষা করছে — পাশে গিয়ে তুলুন' : '🧍 Passenger waiting — pull up beside them'
            : hud.passenger === 'aboard'
              ? bn ? '🚕 যাত্রী উঠেছে — সবুজ চিহ্নে নামান' : '🚕 Passenger aboard — drop at the green marker'
              : bn ? '✅ যাত্রী নামানো হয়েছে!' : '✅ Passenger dropped off!'}
        </span>
      </div>
      {failed ? (
        <p role="alert">
          {bn
            ? 'এই ডিভাইসে থ্রিডি গেমটি চালু করা যায়নি। অন্য গেমগুলো খেলতে গেমস পেজে যান।'
            : 'The 3D game could not start on this device. Please try the other games.'}
        </p>
      ) : (
        <div
          ref={mountRef}
          onContextMenu={(e) => e.preventDefault()}
          style={{ width: '100%', borderRadius: 14, overflow: 'hidden', background: '#87ceeb', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, gap: 12 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" {...hold('left')} aria-label={bn ? 'বামে' : 'Left'} style={padBtn('left')}>◀</button>
          <button type="button" {...hold('right')} aria-label={bn ? 'ডানে' : 'Right'} style={padBtn('right')}>▶</button>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" {...hold('down')} aria-label={bn ? 'ব্রেক' : 'Brake'} style={padBtn('down')}>▼</button>
          <button type="button" {...hold('up')} aria-label={bn ? 'গতি বাড়ান' : 'Accelerate'} style={padBtn('up', true)}>▲</button>
        </div>
      </div>
      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={bn
          ? `Eduvelto থ্রিডি ড্রাইভে আমি ${toBnDigits(best)} মিটার গেছি! তুমি কতদূর যেতে পারবে?`
          : `I drove ${best} m in Eduvelto 3D Drive! How far can you go?`}
        shareTitle={bn ? 'থ্রিডি ড্রাইভ' : '3D Drive'}
        shareDisabled={best <= 0}
        nextGamePath="/games/wordle"
        nextGameName={bn ? 'ওয়ার্ডল' : 'Wordle'}
        gameRef={mountRef}
      />
      <GameGuide slug="drive-3d" />
    </PageShell>
  );
}

const btnStyle: React.CSSProperties = {
  width: 78, height: 70, fontSize: 27, borderRadius: 18,
  border: '2px solid #0a3d2c',
  background: 'linear-gradient(160deg, #fffdf6, #f0e7d3)',
  color: '#0a3d2c', fontWeight: 800,
  boxShadow: '0 4px 12px rgba(10,61,44,.28), inset 0 1px 0 rgba(255,255,255,.8)',
  transition: 'transform .08s ease, filter .08s ease, box-shadow .08s ease',
  touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none', cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
};
