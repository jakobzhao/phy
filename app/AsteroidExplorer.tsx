"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    THREE: any;
  }
}

type OrbitalBody = {
  name: string;
  fullName: string;
  className: string;
  a: number;
  e: number;
  i: number;
  om: number;
  w: number;
  ma: number;
  period: number;
  diameter: number;
  color: number;
};

const EPOCH_JD = 2461200.5;
const EPOCH_DATE = new Date("2026-06-09T00:00:00Z");
const SCALE = 44;

const ASTEROIDS: OrbitalBody[] = [
  { name: "Ceres", fullName: "1 Ceres", className: "Main belt", a: 2.77, e: 0.0797, i: 10.6, om: 80.2, w: 73.3, ma: 274, period: 1680, diameter: 939.4, color: 0xf7b267 },
  { name: "Vesta", fullName: "4 Vesta", className: "Main belt", a: 2.36, e: 0.0902, i: 7.14, om: 104, w: 151, ma: 81.2, period: 1330, diameter: 522.77, color: 0xf6c177 },
  { name: "Psyche", fullName: "16 Psyche", className: "Main belt", a: 2.93, e: 0.135, i: 3.1, om: 150, w: 230, ma: 79.8, period: 1830, diameter: 222, color: 0xd69e75 },
  { name: "Eros", fullName: "433 Eros", className: "Amor", a: 1.46, e: 0.223, i: 10.8, om: 304, w: 179, ma: 62.5, period: 643, diameter: 16.84, color: 0xff8e72 },
  { name: "Itokawa", fullName: "25143 Itokawa", className: "Apollo", a: 1.32, e: 0.28, i: 1.62, om: 69.1, w: 163, ma: 171, period: 556, diameter: 0.33, color: 0xf7846c },
  { name: "Didymos", fullName: "65803 Didymos", className: "Apollo", a: 1.64, e: 0.383, i: 3.41, om: 73, w: 320, ma: 261, period: 769, diameter: 0.78, color: 0xff7a62 },
  { name: "Apophis", fullName: "99942 Apophis", className: "Aten", a: 0.922, e: 0.191, i: 3.34, om: 204, w: 127, ma: 175, period: 324, diameter: 0.34, color: 0xff695e },
  { name: "Bennu", fullName: "101955 Bennu", className: "Apollo", a: 1.13, e: 0.204, i: 6.03, om: 2.06, w: 66.2, ma: 102, period: 437, diameter: 0.484, color: 0xfa7567 },
  { name: "Ryugu", fullName: "162173 Ryugu", className: "Apollo", a: 1.19, e: 0.191, i: 5.87, om: 251, w: 212, ma: 62.3, period: 475, diameter: 0.896, color: 0xef7869 },
];

const PLANETS: OrbitalBody[] = [
  { name: "Mercury", fullName: "Mercury", className: "Planet", a: 0.387, e: 0.206, i: 7.0, om: 48.3, w: 29.1, ma: 174.8, period: 88, diameter: 4879, color: 0x9e9a93 },
  { name: "Venus", fullName: "Venus", className: "Planet", a: 0.723, e: 0.007, i: 3.39, om: 76.7, w: 54.9, ma: 50.4, period: 224.7, diameter: 12104, color: 0xd6aa69 },
  { name: "Earth", fullName: "Earth", className: "Planet", a: 1, e: 0.017, i: 0, om: 0, w: 102.9, ma: 357.5, period: 365.25, diameter: 12742, color: 0x5aa2e8 },
  { name: "Mars", fullName: "Mars", className: "Planet", a: 1.524, e: 0.093, i: 1.85, om: 49.6, w: 286.5, ma: 19.4, period: 687, diameter: 6779, color: 0xc75b3c },
  { name: "Jupiter", fullName: "Jupiter", className: "Planet", a: 5.203, e: 0.049, i: 1.3, om: 100.5, w: 273.9, ma: 20, period: 4332.6, diameter: 139820, color: 0xc8a47b },
];

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(script);
  });
}

function orbitalPosition(body: OrbitalBody, day: number) {
  const rad = Math.PI / 180;
  let mean = (body.ma * rad + (Math.PI * 2 * day) / body.period) % (Math.PI * 2);
  if (mean < 0) mean += Math.PI * 2;
  let eccentric = mean;
  for (let n = 0; n < 8; n += 1) {
    eccentric -=
      (eccentric - body.e * Math.sin(eccentric) - mean) /
      (1 - body.e * Math.cos(eccentric));
  }
  const xp = body.a * (Math.cos(eccentric) - body.e);
  const yp = body.a * Math.sqrt(1 - body.e * body.e) * Math.sin(eccentric);
  const O = body.om * rad;
  const w = body.w * rad;
  const inc = body.i * rad;
  const cw = Math.cos(w);
  const sw = Math.sin(w);
  const cO = Math.cos(O);
  const sO = Math.sin(O);
  const ci = Math.cos(inc);
  const si = Math.sin(inc);
  const x = (cO * cw - sO * sw * ci) * xp + (-cO * sw - sO * cw * ci) * yp;
  const y = (sO * cw + cO * sw * ci) * xp + (-sO * sw + cO * cw * ci) * yp;
  const z = sw * si * xp + cw * si * yp;
  return [x * SCALE, z * SCALE, y * SCALE];
}

function formatDate(offset: number) {
  const date = new Date(EPOCH_DATE);
  date.setUTCDate(date.getUTCDate() + Math.round(offset));
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export default function AsteroidExplorer() {
  const canvasHost = useRef<HTMLDivElement>(null);
  const engine = useRef<any>(null);
  const [selected, setSelected] = useState(0);
  const [day, setDay] = useState(49);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(0.28);
  const [showPlanets, setShowPlanets] = useState(true);
  const [ready, setReady] = useState(false);
  const asteroid = ASTEROIDS[selected];

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    async function start() {
      await loadScript("https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js");
      await loadScript("https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js");
      if (disposed || !canvasHost.current) return;

      const THREE = window.THREE;
      const host = canvasHost.current;
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x060708, 0.0014);
      const camera = new THREE.PerspectiveCamera(46, host.clientWidth / host.clientHeight, 0.1, 1600);
      camera.position.set(92, 86, 150);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.outputEncoding = THREE.sRGBEncoding;
      host.appendChild(renderer.domElement);

      const controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 24;
      controls.maxDistance = 560;
      controls.target.set(0, 0, 0);

      scene.add(new THREE.AmbientLight(0x8290a5, 0.46));
      const sunlight = new THREE.PointLight(0xffd6a0, 2.2, 900);
      scene.add(sunlight);

      const starGeometry = new THREE.BufferGeometry();
      const starPositions = [];
      for (let n = 0; n < 1800; n += 1) {
        const radius = 320 + Math.random() * 500;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPositions.push(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        );
      }
      starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
      scene.add(
        new THREE.Points(
          starGeometry,
          new THREE.PointsMaterial({ color: 0xa6b1bd, size: 0.8, transparent: true, opacity: 0.5 }),
        ),
      );

      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 40, 40),
        new THREE.MeshBasicMaterial({ color: 0xffc46b }),
      );
      scene.add(sun);
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(6.4, 40, 40),
        new THREE.MeshBasicMaterial({ color: 0xff9d4b, transparent: true, opacity: 0.08 }),
      );
      scene.add(glow);

      const createOrbit = (body: OrbitalBody, color: number, opacity: number) => {
        const points = [];
        for (let n = 0; n <= 240; n += 1) {
          const p = orbitalPosition(body, (body.period * n) / 240);
          points.push(new THREE.Vector3(p[0], p[1], p[2]));
        }
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
        return new THREE.Line(geometry, material);
      };

      const planetGroup = new THREE.Group();
      const planetMeshes = PLANETS.map((planet) => {
        const orbit = createOrbit(planet, 0x8e969f, 0.16);
        planetGroup.add(orbit);
        const size = Math.max(0.8, Math.min(2.1, Math.log10(planet.diameter) - 2.5));
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(size, 20, 20),
          new THREE.MeshStandardMaterial({ color: planet.color, roughness: 0.76 }),
        );
        planetGroup.add(mesh);
        return mesh;
      });
      scene.add(planetGroup);

      const asteroidOrbit = createOrbit(ASTEROIDS[0], ASTEROIDS[0].color, 0.9);
      scene.add(asteroidOrbit);
      const asteroidMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.5, 1),
        new THREE.MeshStandardMaterial({ color: ASTEROIDS[0].color, roughness: 0.96, flatShading: true }),
      );
      scene.add(asteroidMesh);
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(2.5, 2.8, 48),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      );
      marker.rotation.x = Math.PI / 2;
      scene.add(marker);

      engine.current = {
        scene,
        camera,
        renderer,
        controls,
        asteroidMesh,
        asteroidOrbit,
        marker,
        planetMeshes,
        planetGroup,
        createOrbit,
      };

      const onResize = () => {
        if (!host.clientWidth || !host.clientHeight) return;
        camera.aspect = host.clientWidth / host.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(host.clientWidth, host.clientHeight);
      };
      window.addEventListener("resize", onResize);

      let frame = 0;
      const animate = () => {
        frame = requestAnimationFrame(animate);
        controls.update();
        asteroidMesh.rotation.x += 0.004;
        asteroidMesh.rotation.y += 0.007;
        marker.lookAt(camera.position);
        sun.rotation.y += 0.001;
        renderer.render(scene, camera);
      };
      animate();
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", onResize);
        controls.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    start().catch(() => setReady(false));
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (!ready || !engine.current) return;
    const e = engine.current;
    const body = ASTEROIDS[selected];
    e.scene.remove(e.asteroidOrbit);
    e.asteroidOrbit.geometry.dispose();
    e.asteroidOrbit.material.dispose();
    e.asteroidOrbit = e.createOrbit(body, body.color, 0.88);
    e.scene.add(e.asteroidOrbit);
    e.asteroidMesh.material.color.setHex(body.color);
  }, [selected, ready]);

  useEffect(() => {
    if (!ready || !engine.current) return;
    const e = engine.current;
    const p = orbitalPosition(ASTEROIDS[selected], day);
    e.asteroidMesh.position.set(...p);
    e.marker.position.set(...p);
    PLANETS.forEach((planet, index) => {
      const pp = orbitalPosition(planet, day);
      e.planetMeshes[index].position.set(...pp);
    });
  }, [day, selected, ready]);

  useEffect(() => {
    if (engine.current) engine.current.planetGroup.visible = showPlanets;
  }, [showPlanets]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let then = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(50, now - then);
      then = now;
      setDay((value) => {
        const next = value + delta * speed * 0.05;
        return next > 730 ? -365 : next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed]);

  return (
    <main className="app-shell">
      <div ref={canvasHost} className="space-canvas" aria-label="Interactive 3D solar system visualization" />
      <div className="vignette" />

      <header className="topbar">
        <a className="brand" href="#" aria-label="Orbit Atlas home">
          <span className="brand-mark"><i /></span>
          <span>ORBIT ATLAS</span>
          <small>JPL DATA STUDY</small>
        </a>
        <div className="reference">
          <span className="status-dot" />
          <span>REFERENCE FRAME</span>
          <strong>HELIOCENTRIC · ECLIPTIC J2000</strong>
        </div>
      </header>

      <aside className="catalog" aria-label="Asteroid catalog">
        <p className="eyebrow">SELECT OBJECT</p>
        <div className="asteroid-list">
          {ASTEROIDS.map((item, index) => (
            <button
              key={item.name}
              className={index === selected ? "asteroid-option active" : "asteroid-option"}
              onClick={() => setSelected(index)}
              aria-pressed={index === selected}
            >
              <span className="option-index">{String(index + 1).padStart(2, "0")}</span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.className}</small>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className="object-card" aria-live="polite">
        <div className="card-heading">
          <div>
            <p className="eyebrow">TRACKING</p>
            <h1>{asteroid.fullName}</h1>
          </div>
          <span className="object-class">{asteroid.className}</span>
        </div>
        <div className="metrics">
          <div><span>SEMIMAJOR AXIS</span><strong>{asteroid.a.toFixed(3)} <small>AU</small></strong></div>
          <div><span>ECCENTRICITY</span><strong>{asteroid.e.toFixed(3)}</strong></div>
          <div><span>INCLINATION</span><strong>{asteroid.i.toFixed(2)}<small>°</small></strong></div>
          <div><span>DIAMETER</span><strong>{asteroid.diameter < 1 ? asteroid.diameter.toFixed(3) : asteroid.diameter.toFixed(1)} <small>KM</small></strong></div>
        </div>
        <div className="method-note">
          <span>MODEL</span>
          <p>Two-body Kepler propagation from JPL SBDB osculating elements.</p>
        </div>
      </section>

      <div className="view-controls">
        <button
          className={showPlanets ? "view-button active" : "view-button"}
          onClick={() => setShowPlanets((value) => !value)}
          aria-pressed={showPlanets}
        >
          <span className="orbit-icon" /> Planet orbits
        </button>
        <button
          className="view-button"
          onClick={() => {
            if (!engine.current) return;
            engine.current.camera.position.set(0, 265, 0.1);
            engine.current.controls.target.set(0, 0, 0);
          }}
        >
          <span className="top-icon">⊙</span> Top view
        </button>
      </div>

      <footer className="timeline-panel">
        <button className="play-button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause animation" : "Play animation"}>
          {playing ? "Ⅱ" : "▶"}
        </button>
        <div className="date-block">
          <span>SIMULATION DATE · TDB APPROX.</span>
          <strong>{formatDate(day)}</strong>
        </div>
        <div className="slider-wrap">
          <span>{formatDate(-365)}</span>
          <input
            type="range"
            min="-365"
            max="730"
            value={day}
            onChange={(event) => setDay(Number(event.target.value))}
            aria-label="Simulation date"
          />
          <span>{formatDate(730)}</span>
        </div>
        <div className="speed-control">
          <span>SPEED</span>
          {[0.08, 0.28, 0.8].map((value, index) => (
            <button key={value} onClick={() => setSpeed(value)} className={speed === value ? "active" : ""}>
              {["1×", "4×", "12×"][index]}
            </button>
          ))}
        </div>
        <div className="epoch-note">
          <span>JPL EPOCH</span>
          <strong>JD {EPOCH_JD}</strong>
        </div>
      </footer>

      {!ready && (
        <div className="loading">
          <span className="loader-orbit"><i /></span>
          <p>CALCULATING ORBITS</p>
        </div>
      )}
    </main>
  );
}
