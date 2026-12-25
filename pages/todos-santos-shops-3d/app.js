import * as THREE from './vendor/three.module.min.js';
import { SHOPS, CALC_ITEMS } from './data.js';

const wrap = document.getElementById('canvas-wrap');
const loaderOverlay = document.getElementById('loader-overlay');
const loaderStatus = document.getElementById('loader-status');
const loaderBarFill = document.getElementById('loader-bar-fill');
const btnSkipLoader = document.getElementById('btn-skip-loader');
const btnWalkMode = document.getElementById('btn-walk-mode');
const btnExitWalk = document.getElementById('btn-exit-walk');
const btnReplayDrop = document.getElementById('btn-replay-drop');
const btnCalc = document.getElementById('btn-calc');
const walkBanner = document.getElementById('walk-banner');
const mobileDpad = document.getElementById('mobile-dpad');
const shopDrawer = document.getElementById('shop-drawer');
const btnCloseDrawer = document.getElementById('btn-close-drawer');
const shopStrip = document.getElementById('shop-strip');
const calcModal = document.getElementById('calc-modal');
const btnCloseCalc = document.getElementById('btn-close-calc');
const calcItemSel = document.getElementById('calc-item');
const calcQuoteInput = document.getElementById('calc-quote');
const calcCurrencySel = document.getElementById('calc-currency');
const calcResult = document.getElementById('calc-result');

// --- Scene setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xebd8be);
scene.fog = new THREE.FogExp2(0xebd8be, 0.0085);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.2, 320);
camera.position.set(0, 26, 52);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);

// --- Warm Baja sunlit lighting ---
const hemi = new THREE.HemisphereLight(0xfff5e0, 0xb89470, 0.95);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff0d4, 1.45);
sun.position.set(28, 46, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 5;
sun.shadow.camera.far = 140;
sun.shadow.camera.left = -50;
sun.shadow.camera.right = 50;
sun.shadow.camera.top = 55;
sun.shadow.camera.bottom = -55;
sun.shadow.bias = -0.0005;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0x88c0d0, 0.35);
fillLight.position.set(-25, 18, -20);
scene.add(fillLight);

// --- Ground, Calle Centenario cobblestone road, sidewalks & desert hills ---
const groundGeo = new THREE.PlaneGeometry(260, 260);
const groundMat = new THREE.MeshStandardMaterial({ color: 0xdec7a4, roughness: 0.95 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Cobblestone street
const roadGeo = new THREE.PlaneGeometry(11.5, 92);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x8f8275, roughness: 0.92 });
const road = new THREE.Mesh(roadGeo, roadMat);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.03, 0);
road.receiveShadow = true;
scene.add(road);

// Sidewalks
const swMat = new THREE.MeshStandardMaterial({ color: 0xd4be9c, roughness: 0.9 });
for (const sx of [-7.3, 7.3]) {
  const sw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 90), swMat);
  sw.position.set(sx, 0.11, 0);
  sw.receiveShadow = true;
  scene.add(sw);
}

// Distant Sierra de la Laguna silhouettes
const hillMat = new THREE.MeshStandardMaterial({ color: 0xc9a986, roughness: 0.96, flatShading: true });
const hillConfigs = [
  [-55, -75, 44, 24], [10, -85, 58, 32], [62, -72, 46, 26],
  [-72, -10, 38, 16], [76, 8, 42, 18]
];
for (const [hx, hz, r, h] of hillConfigs) {
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), hillMat);
  cone.position.set(hx, h / 2 - 1, hz);
  scene.add(cone);
}

// Palm trees & potted cacti along Calle Centenario
function createPalm(x, z, scale = 1) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8c6848, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 5.2 * scale, 7), trunkMat);
  trunk.position.y = 2.6 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4b7d48, roughness: 0.8 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45 * scale, 2.5 * scale, 5), leafMat);
    frond.position.set(Math.cos(a) * 0.9 * scale, 5.1 * scale, Math.sin(a) * 0.9 * scale);
    frond.rotation.z = -Math.PI * 0.38;
    frond.rotation.y = -a;
    frond.castShadow = true;
    g.add(frond);
  }
  g.position.set(x, 0, z);
  return g;
}

for (const [px, pz, sc] of [[-6.5, -36, 1.05], [6.5, -33, 0.95], [-6.5, -6, 0.9], [6.5, 11, 1.0], [-6.5, 21, 0.95], [6.5, 31, 1.05]]) {
  scene.add(createPalm(px, pz, sc));
}

// Festive overhead papel picado / string banner lines
const flagColors = [0xd95333, 0x1b6b7a, 0xe2a43b, 0x3f7d58, 0xc9426b];
for (const bz of [-22, -4, 12, 26]) {
  const linePts = [new THREE.Vector3(-8.5, 6.2, bz), new THREE.Vector3(0, 5.4, bz), new THREE.Vector3(8.5, 6.2, bz)];
  const curve = new THREE.QuadraticBezierCurve3(...linePts);
  const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(16));
  scene.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x5c4a3a })));
  for (let i = 1; i <= 9; i++) {
    const t = i / 10;
    const p = curve.getPoint(t);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.72),
      new THREE.MeshStandardMaterial({ color: flagColors[i % flagColors.length], side: THREE.DoubleSide, roughness: 0.7 })
    );
    flag.position.set(p.x, p.y - 0.36, p.z);
    scene.add(flag);
  }
}

// --- Create 9 3D Shop Buildings with real photo storefront textures ---
const texLoader = new THREE.TextureLoader();
const shopMeshes = [];
const shopRecords = [];
const dustRings = [];

function makeSignTexture(num, title, tier) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  const bg = tier === 'local' ? '#2e6b48' : tier === 'mid' ? '#b87a1d' : '#b54926';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = 'rgba(255,250,242,0.7)';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#fffaf2';
  ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${num} ${title.slice(0, 22)}`, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildShopGroup(shop) {
  const g = new THREE.Group();
  const { w, h, d, wall, trim, roof, awning, twoStory, palapa } = shop.style;
  const facingDir = shop.pos.side === 'left' ? 1 : -1;

  // Main adobe structure
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(d, h, w),
    new THREE.MeshStandardMaterial({ color: wall, roughness: 0.88 })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.shopId = shop.id;
  g.add(body);
  shopMeshes.push(body);

  // Roof / parapet or palapa thatch
  if (palapa) {
    const thatch = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.3, 4),
      new THREE.MeshStandardMaterial({ color: roof, roughness: 0.95, flatShading: true })
    );
    thatch.rotation.y = Math.PI / 4;
    thatch.position.y = h + 1.1;
    thatch.castShadow = true;
    g.add(thatch);
  } else {
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(d + 0.3, 0.55, w + 0.3),
      new THREE.MeshStandardMaterial({ color: roof, roughness: 0.85 })
    );
    parapet.position.y = h + 0.25;
    parapet.castShadow = true;
    g.add(parapet);
  }

  // Second story setback accent
  if (twoStory) {
    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(d * 0.72, 1.6, w * 0.78),
      new THREE.MeshStandardMaterial({ color: 0xfbf2e3, roughness: 0.85 })
    );
    upper.position.set(-facingDir * 0.4, h + 1.0, 0);
    upper.castShadow = true;
    g.add(upper);
  }

  // Awning facing Calle Centenario
  const awn = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.22, w * 0.86),
    new THREE.MeshStandardMaterial({ color: awning, roughness: 0.78 })
  );
  awn.position.set(facingDir * (d / 2 + 0.75), 3.15, 0);
  awn.rotation.z = -facingDir * 0.24;
  awn.castShadow = true;
  g.add(awn);

  // Storefront real photo display window (facing street)
  const photoTex = texLoader.load(shop.photo);
  photoTex.colorSpace = THREE.SRGBColorSpace;
  const displayPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.74, 2.3),
    new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.55 })
  );
  displayPlane.position.set(facingDir * (d / 2 + 0.04), 1.6, 0);
  displayPlane.rotation.y = facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  displayPlane.userData.shopId = shop.id;
  g.add(displayPlane);
  shopMeshes.push(displayPlane);

  // Storefront sign board above awning
  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.78, 0.92),
    new THREE.MeshBasicMaterial({ map: makeSignTexture(shop.id, shop.shortName.replace(/^\d+\.\s*/, ''), shop.tier) })
  );
  signPlane.position.set(facingDir * (d / 2 + 0.06), Math.min(h - 0.65, 3.95), 0);
  signPlane.rotation.y = facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  signPlane.userData.shopId = shop.id;
  g.add(signPlane);
  shopMeshes.push(signPlane);

  // Trim baseboard
  const baseTrim = new THREE.Mesh(
    new THREE.BoxGeometry(d + 0.14, 0.45, w + 0.14),
    new THREE.MeshStandardMaterial({ color: trim, roughness: 0.9 })
  );
  baseTrim.position.y = 0.225;
  g.add(baseTrim);

  // Highlight ring on ground
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(Math.max(w, d) * 0.52, Math.max(w, d) * 0.62, 32),
    new THREE.MeshBasicMaterial({ color: 0xc85a32, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);

  g.position.set(shop.pos.x, 0, shop.pos.z);
  scene.add(g);

  return { shop, group: g, ring, y: 0, vy: 0, landed: false, startDelay: 0, squash: 0 };
}

SHOPS.forEach((shop) => {
  shopRecords.push(buildShopGroup(shop));
});

function spawnDust(x, z) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.2, 2.2, 24),
    new THREE.MeshBasicMaterial({ color: 0xd9b382, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.08, z);
  scene.add(ring);
  dustRings.push({ mesh: ring, age: 0 });
}

// --- 3D Drop-In Loading Animation ---
let dropActive = false;
let dropElapsed = 0;

function startDropAnimation() {
  dropActive = true;
  dropElapsed = 0;
  loaderOverlay.classList.remove('done');
  loaderBarFill.style.width = '4%';
  loaderStatus.textContent = 'Dropping 9 Todos Santos shops onto Calle Centenario...';

  shopRecords.forEach((rec, i) => {
    rec.y = 38 + i * 4.5;
    rec.vy = 0;
    rec.landed = false;
    rec.squash = 0;
    rec.startDelay = i * 0.22;
    rec.group.position.y = rec.y;
    rec.group.scale.set(1, 1, 1);
  });

  // Reset camera for dramatic drop-in angle
  walkMode = false;
  updateWalkUI();
  orbitTarget.set(0, 2.2, 0);
  orbitAngle = 0.35;
  orbitPitch = 0.44;
  orbitRadius = 56;
}

function finishDropImmediately() {
  dropActive = false;
  shopRecords.forEach((rec) => {
    rec.y = 0;
    rec.vy = 0;
    rec.landed = true;
    rec.group.position.y = 0;
    rec.group.scale.set(1, 1, 1);
  });
  loaderBarFill.style.width = '100%';
  loaderOverlay.classList.add('done');
}

btnSkipLoader.addEventListener('click', finishDropImmediately);
btnReplayDrop.addEventListener('click', () => {
  closeDrawer();
  startDropAnimation();
});

// --- Camera Orbit & Street Walk Modes ---
let walkMode = false;
let orbitTarget = new THREE.Vector3(0, 2.2, 0);
let desiredTarget = new THREE.Vector3(0, 2.2, 0);
let orbitAngle = 0.32;
let orbitPitch = 0.42;
let orbitRadius = 52;
let desiredRadius = 52;
let desiredAngle = 0.32;
let desiredPitch = 0.42;
let autoFocus = false;

// Walk mode state
const playerPos = new THREE.Vector3(0, 2.1, 36);
let playerYaw = Math.PI; // looking down -Z (north along Calle Centenario)
let playerPitch = -0.04;
const keys = { up: false, down: false, left: false, right: false };

function updateWalkUI() {
  walkBanner.classList.toggle('hidden', !walkMode);
  mobileDpad.classList.toggle('hidden', !walkMode);
  btnWalkMode.textContent = walkMode ? 'Back to aerial view' : 'Drop into street';
}

function toggleWalkMode(forceState) {
  walkMode = typeof forceState === 'boolean' ? forceState : !walkMode;
  autoFocus = false;
  if (walkMode) {
    finishDropImmediately();
    playerPos.set(0, 2.1, 34);
    playerYaw = 0; // face -Z
    playerPitch = -0.02;
  } else {
    desiredTarget.set(0, 2.2, 0);
    desiredRadius = 52;
    desiredPitch = 0.42;
  }
  updateWalkUI();
}

btnWalkMode.addEventListener('click', () => toggleWalkMode());
btnExitWalk.addEventListener('click', () => toggleWalkMode(false));

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'Escape') {
    if (!calcModal.classList.contains('hidden')) calcModal.classList.add('hidden');
    else if (walkMode) toggleWalkMode(false);
    else closeDrawer();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

// Mobile D-pad touch controls
mobileDpad.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.dir;
  const setDir = (v) => (e) => { e.preventDefault(); keys[dir] = v; };
  btn.addEventListener('pointerdown', setDir(true));
  btn.addEventListener('pointerup', setDir(false));
  btn.addEventListener('pointerleave', setDir(false));
  btn.addEventListener('pointercancel', setDir(false));
});

// Pointer drag (orbit / look) + click raycasting
let dragging = false;
let pointerDownPos = { x: 0, y: 0 };
let lastPointer = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

renderer.domElement.addEventListener('pointerdown', (e) => {
  dragging = true;
  autoFocus = false;
  pointerDownPos = { x: e.clientX, y: e.clientY };
  lastPointer = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastPointer.x;
  const dy = e.clientY - lastPointer.y;
  lastPointer = { x: e.clientX, y: e.clientY };
  if (walkMode) {
    playerYaw -= dx * 0.0045;
    playerPitch = Math.max(-0.55, Math.min(0.55, playerPitch - dy * 0.0035));
  } else {
    orbitAngle -= dx * 0.006;
    orbitPitch = Math.max(0.14, Math.min(1.22, orbitPitch + dy * 0.005));
    desiredAngle = orbitAngle;
    desiredPitch = orbitPitch;
  }
});

window.addEventListener('pointerup', (e) => {
  if (!dragging) return;
  dragging = false;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist < 6) {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(shopMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.shopId) {
      selectShop(hits[0].object.userData.shopId);
    }
  }
});

renderer.domElement.addEventListener('wheel', (e) => {
  if (walkMode) return;
  autoFocus = false;
  orbitRadius = Math.max(16, Math.min(85, orbitRadius + e.deltaY * 0.04));
  desiredRadius = orbitRadius;
}, { passive: true });

// --- Shop Drawer & Bottom Strip ---
let activeShopId = null;

function buildShopStrip() {
  shopStrip.innerHTML = '';
  SHOPS.forEach((shop) => {
    const btn = document.createElement('button');
    btn.className = 'shop-chip';
    btn.type = 'button';
    btn.dataset.id = shop.id;
    const dotClass = shop.tier === 'local' ? 'dot-local' : shop.tier === 'mid' ? 'dot-mid' : 'dot-high';
    btn.innerHTML = `<span class="dot ${dotClass}"></span>${shop.shortName}`;
    btn.addEventListener('click', () => selectShop(shop.id));
    shopStrip.appendChild(btn);
  });
}

function selectShop(id) {
  const rec = shopRecords.find((r) => r.shop.id === id);
  if (!rec) return;
  activeShopId = id;
  const { shop } = rec;

  shopRecords.forEach((r) => {
    r.ring.material.opacity = r.shop.id === id ? 0.85 : 0;
  });
  shopStrip.querySelectorAll('.shop-chip').forEach((c) => {
    c.classList.toggle('active', Number(c.dataset.id) === id);
  });

  // Focus camera on storefront
  if (!walkMode) {
    desiredTarget.set(shop.pos.x * 0.55, 2.4, shop.pos.z);
    desiredRadius = 21;
    desiredAngle = shop.pos.side === 'left' ? 0.72 : -0.72;
    desiredPitch = 0.28;
    autoFocus = true;
  }

  // Populate drawer
  const badge = document.getElementById('drawer-badge');
  badge.textContent = `Shop ${shop.id} · ${shop.tierLabel}`;
  badge.className = `badge ${shop.tier}`;
  document.getElementById('drawer-title').textContent = shop.name;
  document.getElementById('drawer-meta').textContent = `${shop.gps} · Clips: ${shop.clips}`;
  document.getElementById('drawer-photo').src = shop.photo;
  document.getElementById('drawer-source-pill').textContent = `Source: ${shop.originSummary}`;
  document.getElementById('drawer-summary').textContent = shop.summary;
  document.getElementById('drawer-tip').textContent = shop.tip;

  const list = document.getElementById('drawer-items');
  list.innerHTML = shop.items.map((it) => `
    <div class="item-card">
      <div class="item-top">
        <span class="item-name">${it.name}</span>
        <span class="item-markup">${it.markup}</span>
      </div>
      <div class="item-source">Origin: ${it.source}</div>
      <div class="price-grid">
        <div class="price-cell"><span>Source cost</span><strong>${it.realUsd}</strong></div>
        <div class="price-cell"><span>Tourist quote</span><strong>${it.touristUsd}</strong></div>
        <div class="price-cell fair"><span>Fair to pay</span><strong>${it.fairUsd}</strong></div>
      </div>
    </div>
  `).join('');

  shopDrawer.classList.remove('hidden');
}

function closeDrawer() {
  shopDrawer.classList.add('hidden');
  activeShopId = null;
  shopRecords.forEach((r) => (r.ring.material.opacity = 0));
  shopStrip.querySelectorAll('.shop-chip').forEach((c) => c.classList.remove('active'));
}

btnCloseDrawer.addEventListener('click', closeDrawer);

// --- Fair-Price Calculator ---
function initCalculator() {
  calcItemSel.innerHTML = CALC_ITEMS.map((it) => `<option value="${it.id}">${it.label}</option>`).join('');
  calcQuoteInput.value = '1600';
  updateCalculator();
}

function updateCalculator() {
  const item = CALC_ITEMS.find((x) => x.id === calcItemSel.value) || CALC_ITEMS[0];
  const raw = parseFloat(calcQuoteInput.value);
  const curr = calcCurrencySel.value;
  const usd = Number.isFinite(raw) && raw > 0 ? (curr === 'MXN' ? raw / 20 : raw) : null;
  const costMid = (item.costUsd[0] + item.costUsd[1]) / 2;

  let verdictHtml = '';
  if (usd !== null) {
    const mult = (usd / costMid).toFixed(1);
    if (usd <= item.fairUsd[1]) {
      verdictHtml = `<span class="verdict verdict-good">Fair price (${mult}× source cost)</span><br>This is within a reasonable Todos Santos price range.`;
    } else if (usd <= item.touristUsd[1]) {
      verdictHtml = `<span class="verdict verdict-mid">Typical tourist markup (${mult}× source cost)</span><br>Try countering politely around <strong>$${item.fairUsd[0]}–$${item.fairUsd[1]} USD</strong> (${Math.round(item.fairUsd[0] * 20)}–${Math.round(item.fairUsd[1] * 20)} MXN) in cash.`;
    } else {
      verdictHtml = `<span class="verdict verdict-steep">Steep tourist quote (${mult}× source cost)</span><br>Well above normal Baja retail. Counter near <strong>$${item.fairUsd[0]}–$${item.fairUsd[1]} USD</strong> or check another shop down Calle Centenario.`;
    }
  } else {
    verdictHtml = `Enter a quoted price above to check the markup.`;
  }

  calcResult.innerHTML = `
    <div>${verdictHtml}</div>
    <hr style="border:none;border-top:1px solid rgba(36,28,21,0.1);margin:10px 0;">
    <div><strong>Typical origin:</strong> ${item.source}</div>
    <div><strong>Estimated source cost:</strong> $${item.costUsd[0]}–$${item.costUsd[1]} USD (${Math.round(item.costUsd[0] * 20)}–${Math.round(item.costUsd[1] * 20)} MXN)</div>
    <div><strong>Fair Todos Santos target:</strong> $${item.fairUsd[0]}–$${item.fairUsd[1]} USD (${Math.round(item.fairUsd[0] * 20)}–${Math.round(item.fairUsd[1] * 20)} MXN)</div>
    <div><strong>Common tourist quote:</strong> $${item.touristUsd[0]}–$${item.touristUsd[1]} USD</div>
  `;
}

btnCalc.addEventListener('click', () => {
  calcModal.classList.remove('hidden');
  updateCalculator();
});
btnCloseCalc.addEventListener('click', () => calcModal.classList.add('hidden'));
calcModal.addEventListener('click', (e) => { if (e.target === calcModal) calcModal.classList.add('hidden'); });
calcItemSel.addEventListener('change', updateCalculator);
calcQuoteInput.addEventListener('input', updateCalculator);
calcCurrencySel.addEventListener('change', updateCalculator);

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // 1. Drop-in loading physics
  if (dropActive) {
    dropElapsed += dt;
    let landedCount = 0;
    shopRecords.forEach((rec) => {
      if (rec.landed) {
        landedCount++;
        if (rec.squash > 0) {
          rec.squash = Math.max(0, rec.squash - dt * 3.8);
          const s = Math.sin(rec.squash * Math.PI) * 0.14;
          rec.group.scale.set(1 + s, 1 - s, 1 + s);
        } else {
          rec.group.scale.set(1, 1, 1);
        }
        return;
      }
      if (dropElapsed < rec.startDelay) return;
      rec.vy -= 58 * dt;
      rec.y += rec.vy * dt;
      if (rec.y <= 0) {
        rec.y = 0;
        if (Math.abs(rec.vy) > 6.5) {
          rec.vy = -rec.vy * 0.28;
          rec.squash = 1.0;
          spawnDust(rec.shop.pos.x, rec.shop.pos.z);
        } else {
          rec.vy = 0;
          rec.landed = true;
          rec.squash = 0.6;
        }
      }
      rec.group.position.y = rec.y;
    });

    const pct = Math.min(100, Math.round((landedCount / shopRecords.length) * 100));
    loaderBarFill.style.width = `${Math.max(8, pct)}%`;
    if (landedCount < shopRecords.length) {
      loaderStatus.textContent = `Landing shop ${Math.min(landedCount + 1, shopRecords.length)} of ${shopRecords.length}: ${SHOPS[Math.min(landedCount, SHOPS.length - 1)].shortName}`;
    } else {
      loaderStatus.textContent = 'Calle Centenario ready!';
      if (dropElapsed > SHOPS.length * 0.22 + 1.55) {
        dropActive = false;
        loaderOverlay.classList.add('done');
      }
    }
    orbitAngle += dt * 0.16;
    desiredAngle = orbitAngle;
  }

  // 2. Dust ring expansion
  for (let i = dustRings.length - 1; i >= 0; i--) {
    const d = dustRings[i];
    d.age += dt;
    const s = 1 + d.age * 3.6;
    d.mesh.scale.set(s, s, 1);
    d.mesh.material.opacity = Math.max(0, 0.72 - d.age * 1.1);
    if (d.age > 0.7) {
      scene.remove(d.mesh);
      dustRings.splice(i, 1);
    }
  }

  // 3. Camera update
  if (walkMode) {
    const moveSpeed = 12 * dt;
    const turnSpeed = 1.8 * dt;
    if (keys.left) playerYaw += turnSpeed;
    if (keys.right) playerYaw -= turnSpeed;
    const forward = new THREE.Vector3(-Math.sin(playerYaw), 0, -Math.cos(playerYaw));
    if (keys.up) playerPos.addScaledVector(forward, moveSpeed);
    if (keys.down) playerPos.addScaledVector(forward, -moveSpeed);
    playerPos.x = Math.max(-5.8, Math.min(5.8, playerPos.x));
    playerPos.z = Math.max(-36, Math.min(38, playerPos.z));

    camera.position.copy(playerPos);
    const lookAtPt = new THREE.Vector3(
      playerPos.x - Math.sin(playerYaw) * Math.cos(playerPitch),
      playerPos.y + Math.sin(playerPitch),
      playerPos.z - Math.cos(playerYaw) * Math.cos(playerPitch)
    );
    camera.lookAt(lookAtPt);
  } else {
    if (autoFocus) {
      orbitTarget.lerp(desiredTarget, 0.08);
      orbitRadius += (desiredRadius - orbitRadius) * 0.08;
      orbitAngle += (desiredAngle - orbitAngle) * 0.08;
      orbitPitch += (desiredPitch - orbitPitch) * 0.08;
    }
    const cx = orbitTarget.x + Math.sin(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
    const cy = orbitTarget.y + Math.sin(orbitPitch) * orbitRadius;
    const cz = orbitTarget.z + Math.cos(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
    camera.position.set(cx, Math.max(2.5, cy), cz);
    camera.lookAt(orbitTarget);
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

buildShopStrip();
initCalculator();
startDropAnimation();
animate();
