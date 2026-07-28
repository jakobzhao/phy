const EPOCH_DATE = new Date("2026-06-09T00:00:00Z");
const SCALE = 44;

const asteroids = [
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

const planets = [
  { name: "Mercury", a: 0.387, e: 0.206, i: 7, om: 48.3, w: 29.1, ma: 174.8, period: 88, diameter: 4879, color: 0x9e9a93 },
  { name: "Venus", a: 0.723, e: 0.007, i: 3.39, om: 76.7, w: 54.9, ma: 50.4, period: 224.7, diameter: 12104, color: 0xd6aa69 },
  { name: "Earth", a: 1, e: 0.017, i: 0, om: 0, w: 102.9, ma: 357.5, period: 365.25, diameter: 12742, color: 0x5aa2e8 },
  { name: "Mars", a: 1.524, e: 0.093, i: 1.85, om: 49.6, w: 286.5, ma: 19.4, period: 687, diameter: 6779, color: 0xc75b3c },
  { name: "Jupiter", a: 5.203, e: 0.049, i: 1.3, om: 100.5, w: 273.9, ma: 20, period: 4332.6, diameter: 139820, color: 0xc8a47b },
];

let selected = 0;
let day = 49;
let playing = true;
let speed = 0.28;

function orbitalPosition(body, elapsedDays) {
  const rad = Math.PI / 180;
  let mean = (body.ma * rad + (Math.PI * 2 * elapsedDays) / body.period) % (Math.PI * 2);
  if (mean < 0) mean += Math.PI * 2;
  let eccentric = mean;
  for (let n = 0; n < 8; n += 1) {
    eccentric -= (eccentric - body.e * Math.sin(eccentric) - mean) / (1 - body.e * Math.cos(eccentric));
  }
  const xp = body.a * (Math.cos(eccentric) - body.e);
  const yp = body.a * Math.sqrt(1 - body.e * body.e) * Math.sin(eccentric);
  const O = body.om * rad;
  const w = body.w * rad;
  const inc = body.i * rad;
  const x = (Math.cos(O) * Math.cos(w) - Math.sin(O) * Math.sin(w) * Math.cos(inc)) * xp
    + (-Math.cos(O) * Math.sin(w) - Math.sin(O) * Math.cos(w) * Math.cos(inc)) * yp;
  const y = (Math.sin(O) * Math.cos(w) + Math.cos(O) * Math.sin(w) * Math.cos(inc)) * xp
    + (-Math.sin(O) * Math.sin(w) + Math.cos(O) * Math.cos(w) * Math.cos(inc)) * yp;
  const z = Math.sin(w) * Math.sin(inc) * xp + Math.cos(w) * Math.sin(inc) * yp;
  return [x * SCALE, z * SCALE, y * SCALE];
}

function formatDate(offset) {
  const date = new Date(EPOCH_DATE);
  date.setUTCDate(date.getUTCDate() + Math.round(offset));
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

function createOrbit(body, color, opacity) {
  const points = [];
  for (let n = 0; n <= 240; n += 1) {
    const p = orbitalPosition(body, (body.period * n) / 240);
    points.push(new THREE.Vector3(p[0], p[1], p[2]));
  }
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
}

function setMetrics() {
  const body = asteroids[selected];
  document.querySelector("#object-name").textContent = body.fullName;
  document.querySelector("#object-class").textContent = body.className;
  document.querySelector("#metric-a").innerHTML = `${body.a.toFixed(3)} <small>AU</small>`;
  document.querySelector("#metric-e").textContent = body.e.toFixed(3);
  document.querySelector("#metric-i").innerHTML = `${body.i.toFixed(2)}<small>°</small>`;
  document.querySelector("#metric-d").innerHTML = `${body.diameter < 1 ? body.diameter.toFixed(3) : body.diameter.toFixed(1)} <small>KM</small>`;
}

function buildCatalog(selectBody) {
  const list = document.querySelector("#asteroid-list");
  asteroids.forEach((body, index) => {
    const button = document.createElement("button");
    button.className = `asteroid-option${index === selected ? " active" : ""}`;
    button.type = "button";
    button.innerHTML = `<span class="option-index">${String(index + 1).padStart(2, "0")}</span><span><strong>${body.name}</strong><small>${body.className}</small></span>`;
    button.addEventListener("click", () => {
      selected = index;
      document.querySelectorAll(".asteroid-option").forEach((item, itemIndex) => {
        item.classList.toggle("active", itemIndex === index);
      });
      setMetrics();
      selectBody(body);
    });
    list.appendChild(button);
  });
}

function start() {
  const host = document.querySelector("#space-canvas");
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

  scene.add(new THREE.AmbientLight(0x8290a5, 0.46));
  scene.add(new THREE.PointLight(0xffd6a0, 2.2, 900));

  const stars = [];
  for (let n = 0; n < 1800; n += 1) {
    const radius = 320 + Math.random() * 500;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    stars.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta),
    );
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(stars, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: 0xa6b1bd, size: 0.8, transparent: true, opacity: 0.5,
  })));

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

  const planetGroup = new THREE.Group();
  const planetMeshes = planets.map((planet) => {
    planetGroup.add(createOrbit(planet, 0x8e969f, 0.16));
    const size = Math.max(0.8, Math.min(2.1, Math.log10(planet.diameter) - 2.5));
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(size, 20, 20),
      new THREE.MeshStandardMaterial({ color: planet.color, roughness: 0.76 }),
    );
    planetGroup.add(mesh);
    return mesh;
  });
  scene.add(planetGroup);

  let asteroidOrbit = createOrbit(asteroids[selected], asteroids[selected].color, 0.9);
  scene.add(asteroidOrbit);
  const asteroidMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.5, 1),
    new THREE.MeshStandardMaterial({ color: asteroids[selected].color, roughness: 0.96, flatShading: true }),
  );
  scene.add(asteroidMesh);
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 2.8, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  );
  scene.add(marker);

  const selectBody = (body) => {
    scene.remove(asteroidOrbit);
    asteroidOrbit.geometry.dispose();
    asteroidOrbit.material.dispose();
    asteroidOrbit = createOrbit(body, body.color, 0.9);
    scene.add(asteroidOrbit);
    asteroidMesh.material.color.setHex(body.color);
  };

  buildCatalog(selectBody);
  setMetrics();

  document.querySelector("#planet-toggle").addEventListener("click", (event) => {
    planetGroup.visible = !planetGroup.visible;
    event.currentTarget.classList.toggle("active", planetGroup.visible);
  });
  document.querySelector("#top-view").addEventListener("click", () => {
    camera.position.set(0, 265, 0.1);
    controls.target.set(0, 0, 0);
  });
  document.querySelector("#play").addEventListener("click", (event) => {
    playing = !playing;
    event.currentTarget.textContent = playing ? "Ⅱ" : "▶";
    event.currentTarget.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
  });
  document.querySelector("#timeline").addEventListener("input", (event) => {
    day = Number(event.target.value);
  });
  document.querySelectorAll("[data-speed]").forEach((button) => {
    button.addEventListener("click", () => {
      speed = Number(button.dataset.speed);
      document.querySelectorAll("[data-speed]").forEach((item) => item.classList.toggle("active", item === button));
    });
  });

  window.addEventListener("resize", () => {
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight);
  });

  let then = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const delta = Math.min(50, now - then);
    then = now;
    if (playing) {
      day += delta * speed * 0.05;
      if (day > 730) day = -365;
      document.querySelector("#timeline").value = day;
    }
    const bodyPosition = orbitalPosition(asteroids[selected], day);
    asteroidMesh.position.set(...bodyPosition);
    marker.position.set(...bodyPosition);
    planets.forEach((planet, index) => planetMeshes[index].position.set(...orbitalPosition(planet, day)));
    document.querySelector("#date-label").textContent = formatDate(day);
    asteroidMesh.rotation.x += 0.004;
    asteroidMesh.rotation.y += 0.007;
    marker.lookAt(camera.position);
    sun.rotation.y += 0.001;
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
  document.querySelector("#loading").remove();
}

if (window.THREE) {
  start();
} else {
  document.querySelector("#loading p").textContent = "THREE.JS COULD NOT LOAD";
}
