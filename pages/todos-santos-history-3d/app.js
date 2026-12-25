import * as THREE from './vendor/three.module.min.js';
import { ERAS, PLANS, TELEPORT_SPOTS } from './data.js';

const wrap = document.getElementById('canvas-wrap');
const eraSlider = document.getElementById('era-slider');
const eraTicks = document.getElementById('era-ticks');
const btnPlay = document.getElementById('btn-play');
const btnDrop = document.getElementById('btn-drop');
const btnExitWalk = document.getElementById('btn-exit-walk');
const btnPlans = document.getElementById('btn-plans');
const btnClosePlans = document.getElementById('btn-close-plans');
const plansModal = document.getElementById('plans-modal');
const plansGrid = document.getElementById('plans-grid');
const storyCard = document.getElementById('story-card');
const walkHud = document.getElementById('walk-hud');
const mobileDpad = document.getElementById('mobile-dpad');

// --- Three.js Scene ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcde2eb);
scene.fog = new THREE.FogExp2(0xcde2eb, 0.0052);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.2, 360);
camera.position.set(-48, 38, 46);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0xf6fbff, 0xc29e74, 0.95));
const sun = new THREE.DirectionalLight(0xfff1d6, 1.45);
sun.position.set(45, 60, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -65;
sun.shadow.camera.right = 65;
sun.shadow.camera.top = 65;
sun.shadow.camera.bottom = -65;
scene.add(sun);

// --- Sculpted Baja California Sur Corridor Terrain ---
// X: West (Pacific Ocean < -16) to East (Sierra de la Laguna > +22)
// Z: North (Todos Santos ~ -28) -> El Pescadero (~ 0) -> Cerritos (~ +24)
function getTerrainHeight(x, z) {
  // Coastline curves gently with a rocky headland at Hacienda Cerritos (x ~ -16, z ~ +30)
  const coastX = -15 + Math.sin(z * 0.08) * 2.5 + (z > 24 ? -Math.exp(-Math.pow((z - 31) / 5, 2)) * 5 : 0);
  if (x < coastX) return -0.6;
  const inland = x - coastX;
  // Gentle coastal plain rising to Sierra de la Laguna mountains on the east
  let h = Math.min(2.2, inland * 0.075);
  if (inland > 26) {
    const m = inland - 26;
    h += Math.pow(m, 1.35) * 0.42 + Math.sin(z * 0.14 + m * 0.1) * 1.8;
  }
  // Hacienda Cerritos headland bluff
  const dHead = Math.hypot(x - (-17), z - 31);
  if (dHead < 7.5) h += (7.5 - dHead) * 0.45;
  return h;
}

const terrainGeo = new THREE.PlaneGeometry(110, 105, 88, 84);
terrainGeo.rotateX(-Math.PI / 2);
const posAttr = terrainGeo.attributes.position;
const colors = [];
const cSand = new THREE.Color(0xe5cfa8);
const cDesert = new THREE.Color(0xd5b485);
const cOasis = new THREE.Color(0x6e9e5b);
const cMtn = new THREE.Color(0x9c826b);
const cOceanBed = new THREE.Color(0x3a8ca8);

for (let i = 0; i < posAttr.count; i++) {
  const x = posAttr.getX(i);
  const z = posAttr.getZ(i);
  const h = getTerrainHeight(x, z);
  posAttr.setY(i, h);

  let col = cDesert.clone();
  if (h < -0.1) col.copy(cOceanBed);
  else if (h < 0.75) col.copy(cSand);
  else if (h > 6.5) col.copy(cMtn);

  // Green oasis valleys at Todos Santos (x~-5, z~-26) and El Pescadero (x~1, z~4)
  const dTodos = Math.hypot((x + 6) * 0.9, (z + 26) * 0.8);
  const dPesc = Math.hypot((x - 1) * 0.85, (z - 4) * 0.75);
  if (h > 0.2 && (dTodos < 8.5 || dPesc < 9.5)) {
    const blend = Math.max(0, 1 - Math.min(dTodos / 8.5, dPesc / 9.5));
    col.lerp(cOasis, blend * 0.78);
  }
  colors.push(col.r, col.g, col.b);
}
terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
terrainGeo.computeVertexNormals();
const terrain = new THREE.Mesh(
  terrainGeo,
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true })
);
terrain.receiveShadow = true;
scene.add(terrain);

// Pacific Ocean + Animated Surf Waves at Playa Los Cerritos
const ocean = new THREE.Mesh(
  new THREE.PlaneGeometry(70, 120),
  new THREE.MeshStandardMaterial({ color: 0x1b7b9e, roughness: 0.28, metalness: 0.12, transparent: true, opacity: 0.9 })
);
ocean.rotation.x = -Math.PI / 2;
ocean.position.set(-46, 0.05, 0);
scene.add(ocean);

const surfWaves = [];
for (let i = 0; i < 4; i++) {
  const wave = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.1, 14),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })
  );
  wave.position.set(-19 - i * 2.2, 0.14, 22);
  wave.rotation.y = 0.22;
  scene.add(wave);
  surfWaves.push({ mesh: wave, phase: i * 1.5 });
}

// --- Helper builders for 3D landmarks & era layers ---
function placeOnGround(obj, x, z, yOffset = 0) {
  obj.position.set(x, getTerrainHeight(x, z) + yOffset, z);
  return obj;
}

function makeBuilding(w, h, d, color, roofColor = 0xb85836) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  b.position.y = h / 2;
  b.castShadow = true;
  b.receiveShadow = true;
  g.add(b);
  if (roofColor) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w + 0.15, 0.2, d + 0.15), new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.85 }));
    r.position.y = h + 0.1;
    g.add(r);
  }
  return g;
}

function makeLabelSprite(text, bg = '#241c15') {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 72;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(6, 6, 372, 60, 14);
  ctx.fill();
  ctx.fillStyle = '#fffaf2';
  ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 37);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sp.scale.set(9.5, 1.8, 1);
  return sp;
}

// Persistent region labels (hidden in ground walk mode for unobstructed views)
const aerialLabels = new THREE.Group();
aerialLabels.add(placeOnGround(makeLabelSprite('Todos Santos', '#9e4220'), -8, -28, 7.5));
aerialLabels.add(placeOnGround(makeLabelSprite('El Pescadero', '#387552'), 2, 4, 6.2));
aerialLabels.add(placeOnGround(makeLabelSprite('Playa Los Cerritos', '#146c94'), -15, 22, 6.2));
aerialLabels.add(placeOnGround(makeLabelSprite('Sierra de la Laguna', '#6b5a4b'), 28, -8, 18));
scene.add(aerialLabels);

// --- Era Groups (visibility toggled by active era / plan) ---
const layerMission = new THREE.Group();
const layerMills = new THREE.Group();
const layerSurfCamp = new THREE.Group();
const layerHwy2 = new THREE.Group();
const layerFarms = new THREE.Group();
const layerHacienda = new THREE.Group();
const layerHwy4AndBypass = new THREE.Group();
const layerGravelPlant = new THREE.Group();
const layerBoom2026 = new THREE.Group();

// 2050 Plan Groups
const layerPlanDesal = new THREE.Group();
const layerPlanConservation = new THREE.Group();
const layerPlanCorridor = new THREE.Group();

[
  layerMission, layerMills, layerSurfCamp, layerHwy2, layerFarms,
  layerHacienda, layerHwy4AndBypass, layerGravelPlant, layerBoom2026,
  layerPlanDesal, layerPlanConservation, layerPlanCorridor
].forEach((g) => scene.add(g));

// 1826: Mission church + adobe village + mule trail
{
  const church = makeBuilding(2.6, 3.2, 3.6, 0xf7efe1, 0xc85a32);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.0, 0.9), new THREE.MeshStandardMaterial({ color: 0xf7efe1 }));
  tower.position.set(0.8, 4.0, 1.1);
  church.add(tower);
  layerMission.add(placeOnGround(church, -8, -26));

  for (const [x, z] of [[-11, -24], [-5, -24], [-10, -29], [-6, -29], [1, 3], [3, 6]]) {
    layerMission.add(placeOnGround(makeBuilding(1.6, 1.1, 1.5, 0xead4b5, 0xb87a4b), x, z));
  }
  // Mule trail ribbon
  const trailPts = [];
  for (let z = -44; z <= 44; z += 4) {
    const x = 4 + Math.sin(z * 0.06) * 2;
    trailPts.push(new THREE.Vector3(x, getTerrainHeight(x, z) + 0.14, z));
  }
  const trail = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(trailPts),
    new THREE.LineBasicMaterial({ color: 0x8f6b43 })
  );
  layerMission.add(trail);
}

// 1860: Sugarcane mills (brick chimneys)
{
  const chimMat = new THREE.MeshStandardMaterial({ color: 0x9c4529, roughness: 0.9 });
  for (const [x, z] of [[-4, -27], [-11, -27], [-7, -22]]) {
    const mill = makeBuilding(2.4, 1.5, 2.0, 0xd9a87c, 0x8c3c22);
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 4.4, 8), chimMat);
    chim.position.set(0.9, 2.2, 0);
    chim.castShadow = true;
    mill.add(chim);
    layerMills.add(placeOnGround(mill, x, z));
  }
}

// 1950: First surf campers at Cerritos point
{
  const tentMat = new THREE.MeshStandardMaterial({ color: 0xe89c31, roughness: 0.8 });
  for (const [x, z] of [[-14, 21], [-13.5, 23], [-15, 24.5]]) {
    const tent = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.9, 4), tentMat);
    tent.position.y = 0.45;
    layerSurfCamp.add(placeOnGround(tent, x, z));
  }
}

// 1985: Paved 2-lane Highway 19 + El Pescadero export greenhouses & fields
{
  for (let z = -44; z <= 44; z += 3) {
    const x = 6.5 + Math.sin(z * 0.05) * 1.4;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 3.2), new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.9 }));
    layerHwy2.add(placeOnGround(seg, x, z, 0.06));
  }
  // Organic farm shadehouses in El Pescadero
  const ghMat = new THREE.MeshStandardMaterial({ color: 0xf4f8f5, roughness: 0.65, transparent: true, opacity: 0.9 });
  for (const [x, z] of [[-1, 1], [3, 2], [-2, 6], [2, 8], [-4, 4]]) {
    const gh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 3.8), ghMat);
    gh.position.y = 0.32;
    gh.castShadow = true;
    layerFarms.add(placeOnGround(gh, x, z));
  }
}

// 2006: Hacienda Cerritos + Cerritos Beach Club + Pueblo Mágico town growth
{
  const hacienda = makeBuilding(3.4, 2.6, 2.8, 0xd47a3b, 0x9e4220);
  layerHacienda.add(placeOnGround(hacienda, -16.5, 30.5));
  const club = makeBuilding(3.0, 1.5, 2.2, 0xf2dfc2, 0xc29b58);
  layerHacienda.add(placeOnGround(club, -13, 23.5));
  for (const [x, z] of [[-12, -26], [-4, -25], [-9, -31], [-7, -23]]) {
    layerHacienda.add(placeOnGround(makeBuilding(1.8, 1.6, 1.8, 0xf3d4b0, 0xc85a32), x, z));
  }
}

// 2014: 4-Lane Highway 19 + Todos Santos Bypass + GRAVEL & CONCRETE PLANT
{
  // Widened 4-lane highway
  for (let z = -44; z <= 44; z += 3) {
    const x = 6.5 + Math.sin(z * 0.05) * 1.4;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 3.2), new THREE.MeshStandardMaterial({ color: 0x33363a, roughness: 0.88 }));
    layerHwy4AndBypass.add(placeOnGround(seg, x, z, 0.07));
  }
  // Todos Santos Bypass looping east of downtown (smooth continuous ribbon)
  const bypassPts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const z = -38 + t * 24;
    const x = 7.2 + Math.sin(t * Math.PI) * 6.2;
    bypassPts.push(new THREE.Vector3(x, getTerrainHeight(x, z) + 0.22, z));
  }
  const bypassRoad = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bypassPts), 40, 0.55, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.9 })
  );
  bypassRoad.scale.y = 0.22;
  layerHwy4AndBypass.add(bypassRoad);

  // GRAVEL CRUSHING & CONCRETE BATCHING PLANT (Arroyo Grande / Hwy 19)
  const gx = 10.5, gz = -6.5;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.18, 7.2), new THREE.MeshStandardMaterial({ color: 0xa69c8e, roughness: 0.95 }));
  layerGravelPlant.add(placeOnGround(pad, gx, gz, 0.09));

  // Two tall cement silos
  const siloMat = new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: 0.25, roughness: 0.55 });
  for (const dx of [-1.8, -0.4]) {
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 4.4, 12), siloMat);
    silo.position.y = 2.2;
    silo.castShadow = true;
    layerGravelPlant.add(placeOnGround(silo, gx + dx, gz - 1.2));
  }
  // Crusher hopper & inclined conveyor belt
  const hopper = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.8), new THREE.MeshStandardMaterial({ color: 0xd48b28, roughness: 0.6 }));
  hopper.position.y = 0.9;
  hopper.castShadow = true;
  layerGravelPlant.add(placeOnGround(hopper, gx + 1.6, gz - 0.8));

  const belt = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 0.55), new THREE.MeshStandardMaterial({ color: 0x3a3a3a }));
  belt.rotation.z = 0.42;
  layerGravelPlant.add(placeOnGround(belt, gx + 0.1, gz + 0.2, 1.7));

  // Crushed gravel & sand stockpiles (cones)
  const pileMat = new THREE.MeshStandardMaterial({ color: 0x8f887d, roughness: 0.98, flatShading: true });
  for (const [dx, dz, r, h] of [[2.2, 1.8, 1.6, 1.5], [0.0, 2.2, 1.4, 1.2], [-2.2, 1.9, 1.3, 1.1]]) {
    const pile = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pileMat);
    pile.position.y = h / 2;
    pile.castShadow = true;
    layerGravelPlant.add(placeOnGround(pile, gx + dx, gz + dz));
  }
  layerGravelPlant.add(placeOnGround(makeLabelSprite('Gravel & Concrete Plant', '#7a5216'), gx, gz, 6.8));
}

// 2026: Condo/Villa Boom + Kimpton Mas Olas + Pipa Water Trucks
const pipaTrucks = [];
{
  // Kimpton Mas Olas (94-room resort north of Cerritos)
  for (const [x, z] of [[-12.5, 7], [-11, 9], [-13, 10.5]]) {
    layerBoom2026.add(placeOnGround(makeBuilding(2.4, 1.8, 2.0, 0xf7efe4, 0xd4a373), x, z));
  }
  // El Gavilán & Cerritos villas/condos
  for (const [x, z] of [
    [-9, 15], [-7, 17], [-11, 18], [-8, 20], [-10, 22],
    [-6, 23], [-9, 25], [-11, 26], [-7, 27], [-12, 20]
  ]) {
    layerBoom2026.add(placeOnGround(makeBuilding(1.7, 1.7, 1.6, 0xfaf5ed, 0xc97b53), x, z));
  }
  // Animated pipa water trucks running Hwy 19 -> Cerritos
  for (let i = 0; i < 3; i++) {
    const truck = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.7), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    cab.position.set(0, 0.4, 0.55);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.3, 10), new THREE.MeshStandardMaterial({ color: 0x2b8cbe }));
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, 0.5, -0.35);
    truck.add(cab, tank);
    layerBoom2026.add(truck);
    pipaTrucks.push({ mesh: truck, t: i / 3 });
  }
}

// --- 2050 PLAN 1: Solar Desalination & Managed Growth ---
{
  // Coastal RO Desalination Plant north of Cerritos
  const dx = -14.5, dz = 13.5;
  const mainHall = makeBuilding(4.2, 2.2, 3.0, 0xe8f3f8, 0x146c94);
  layerPlanDesal.add(placeOnGround(mainHall, dx, dz));
  // Reverse osmosis pressure vessels & storage tanks
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x288bb8, roughness: 0.4, metalness: 0.2 });
  for (const tz of [-1.8, 0, 1.8]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.8, 14), tankMat);
    tank.position.y = 0.9;
    tank.castShadow = true;
    layerPlanDesal.add(placeOnGround(tank, dx + 3.2, dz + tz));
  }
  // Solar microgrid array powering the desal plant
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x1e3c6b, metalness: 0.4, roughness: 0.3 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.9), panelMat);
      p.rotation.x = 0.28;
      layerPlanDesal.add(placeOnGround(p, dx + 6.0 + col * 1.6, dz - 2 + row * 1.4, 0.6));
    }
  }
  // Municipal water pipeline running south to Cerritos & north to Pescadero
  const pipePts = [];
  for (let z = -10; z <= 27; z += 3) {
    const x = -11 + Math.sin(z * 0.08) * 1.5;
    pipePts.push(new THREE.Vector3(x, getTerrainHeight(x, z) + 0.35, z));
  }
  const pipe = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pipePts), 36, 0.18, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x1995c7 })
  );
  layerPlanDesal.add(pipe);
  // Clustered 2–3 story managed village nodes
  for (const [x, z] of [[-6, 14], [-4, 16], [-5, 19], [-4, 22]]) {
    layerPlanDesal.add(placeOnGround(makeBuilding(2.2, 2.7, 2.2, 0xf7efe4, 0x387552), x, z));
  }
  layerPlanDesal.add(placeOnGround(makeLabelSprite('Solar Desalination Plant', '#146c94'), dx, dz, 5.8));
}

// --- 2050 PLAN 2: Watershed Conservation & Eco-Village ---
{
  // Protected coastal dune greenbelt markers & restored vegetation
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x387552, roughness: 0.85, flatShading: true });
  for (let i = 0; i < 28; i++) {
    const z = -22 + i * 1.9;
    const x = -12.5 + Math.sin(i * 1.7) * 2.2;
    if (getTerrainHeight(x, z) > 0.2) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), treeMat);
      layerPlanConservation.add(placeOnGround(bush, x, z, 0.6));
    }
  }
  // Expanded El Pescadero organic agricultural preserve
  const ecoMat = new THREE.MeshStandardMaterial({ color: 0x569e5d, roughness: 0.85 });
  for (const [x, z] of [[0, -4], [4, -2], [-2, 11], [3, 12]]) {
    const plot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 3.6), ecoMat);
    layerPlanConservation.add(placeOnGround(plot, x, z, 0.18));
  }
  layerPlanConservation.add(placeOnGround(makeLabelSprite('Protected Dune & Aquifer Reserve', '#387552'), -10, 14, 6.2));
}

// --- 2050 PLAN 3: Cabo-Style Resort Corridor ---
{
  // High-rise 5–6 story resort & condo towers along Cerritos / El Gavilán
  const towerPositions = [
    [-11, 14, 6.2], [-9, 17, 7.0], [-12, 20, 6.5], [-8, 22, 5.8],
    [-11, 25, 7.4], [-13, 27, 6.0], [-6, 19, 5.4], [-6, 25, 5.6]
  ];
  for (const [x, z, h] of towerPositions) {
    layerPlanCorridor.add(placeOnGround(makeBuilding(2.6, h, 2.4, 0xf2ece4, 0xc85a32), x, z));
  }
  // Commercial surf marina pier jutting into Cerritos bay
  const pier = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 1.8), new THREE.MeshStandardMaterial({ color: 0x8c7b6b }));
  pier.position.set(-19, 0.45, 25);
  layerPlanCorridor.add(pier);
  layerPlanCorridor.add(placeOnGround(makeLabelSprite('High-Density Resort Corridor', '#9e4220'), -10, 20, 10.2));
}

// --- State & Layer Switching ---
let currentEraIdx = 0;
let activePlanId = null;
let playing = false;
let playTimer = 0;

function applyWorldState() {
  const e = currentEraIdx;
  const isFuture = activePlanId !== null;

  layerMission.visible = true;
  layerMills.visible = e >= 1 && e <= 2; // sugar mills active 1860–1950
  layerSurfCamp.visible = e >= 2 && e <= 4;
  layerHwy2.visible = e >= 3 && e < 5;
  layerFarms.visible = e >= 3;
  layerHacienda.visible = e >= 4;
  layerHwy4AndBypass.visible = e >= 5 || isFuture;
  // Gravel plant arrives ~2014; relocated in Conservation plan!
  layerGravelPlant.visible = (e >= 5 || isFuture) && activePlanId !== 'conservation';
  layerBoom2026.visible = e >= 6 || isFuture;
  // Pipa trucks retired under Solar Desalination!
  pipaTrucks.forEach((p) => { p.mesh.visible = (e >= 6 || isFuture) && activePlanId !== 'desal'; });

  layerPlanDesal.visible = activePlanId === 'desal';
  layerPlanConservation.visible = activePlanId === 'conservation';
  layerPlanCorridor.visible = activePlanId === 'corridor';

  // Update Story Card
  const yearEl = document.getElementById('era-year');
  const tagEl = document.getElementById('era-tag');
  const titleEl = document.getElementById('era-title');
  const descEl = document.getElementById('era-desc');
  const statsEl = document.getElementById('era-stats');

  if (isFuture) {
    const plan = PLANS.find((p) => p.id === activePlanId);
    yearEl.textContent = '2050';
    yearEl.classList.add('future');
    tagEl.textContent = plan.badge;
    titleEl.textContent = plan.title;
    descEl.textContent = plan.summary;
    statsEl.innerHTML = plan.stats.map(([k, v]) => `<div class="stat-box"><span>${k}</span><strong>${v}</strong></div>`).join('');
  } else {
    const era = ERAS[e];
    yearEl.textContent = era.year;
    yearEl.classList.remove('future');
    tagEl.textContent = `Era ${e + 1} of ${ERAS.length}`;
    titleEl.textContent = era.title;
    descEl.textContent = era.desc;
    statsEl.innerHTML = era.stats.map(([k, v]) => `<div class="stat-box"><span>${k}</span><strong>${v}</strong></div>`).join('');
  }

  eraSlider.value = String(currentEraIdx);
  eraTicks.querySelectorAll('.era-tick').forEach((el, idx) => {
    el.classList.toggle('active', !isFuture && idx === currentEraIdx);
  });
}

// Build timeline ticks & 2050 Plan cards
eraTicks.innerHTML = ERAS.map((era, i) => `<span class="era-tick" data-idx="${i}">${era.short}</span>`).join('');
eraTicks.querySelectorAll('.era-tick').forEach((el) => {
  el.addEventListener('click', () => {
    playing = false;
    btnPlay.textContent = 'Play history';
    activePlanId = null;
    currentEraIdx = Number(el.dataset.idx);
    applyWorldState();
  });
});

eraSlider.addEventListener('input', () => {
  playing = false;
  btnPlay.textContent = 'Play history';
  activePlanId = null;
  currentEraIdx = Number(eraSlider.value);
  applyWorldState();
});

btnPlay.addEventListener('click', () => {
  if (playing) {
    playing = false;
    btnPlay.textContent = 'Play history';
    return;
  }
  activePlanId = null;
  if (currentEraIdx >= ERAS.length - 1) currentEraIdx = 0;
  playing = true;
  playTimer = 0;
  btnPlay.textContent = 'Pause';
  applyWorldState();
});

function renderPlanCards() {
  plansGrid.innerHTML = PLANS.map((p) => `
    <div class="plan-card ${activePlanId === p.id ? 'active' : ''}">
      <span class="plan-badge" style="background:${p.badgeColor}">${p.badge}</span>
      <h3>${p.title}</h3>
      <p>${p.summary}</p>
      <ul class="plan-bullets">${p.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
      <div class="plan-actions">
        <button class="btn btn-primary" data-pick="${p.id}" type="button">View in 3D</button>
        <button class="btn btn-accent" data-walk="${p.id}" type="button">Drop in &amp; walk</button>
      </div>
    </div>
  `).join('');

  plansGrid.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlanId = btn.dataset.pick;
      currentEraIdx = ERAS.length - 1;
      plansModal.classList.add('hidden');
      applyWorldState();
      renderPlanCards();
    });
  });
  plansGrid.querySelectorAll('[data-walk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlanId = btn.dataset.walk;
      currentEraIdx = ERAS.length - 1;
      plansModal.classList.add('hidden');
      applyWorldState();
      renderPlanCards();
      enterWalkMode(activePlanId === 'desal' ? 'desal' : 'cerritos');
    });
  });
}

btnPlans.addEventListener('click', () => {
  playing = false;
  btnPlay.textContent = 'Play history';
  renderPlanCards();
  plansModal.classList.remove('hidden');
});
btnClosePlans.addEventListener('click', () => plansModal.classList.add('hidden'));
plansModal.addEventListener('click', (e) => { if (e.target === plansModal) plansModal.classList.add('hidden'); });

// --- Camera: Aerial Orbit + Drop Into World (Arrow Keys / WASD / Mobile D-Pad) ---
let walkMode = false;
let orbitTarget = new THREE.Vector3(-4, 1.5, 2);
let orbitAngle = -0.78;
let orbitPitch = 0.54;
let orbitRadius = 64;

const playerPos = new THREE.Vector3(-12, 2.0, 22);
let playerYaw = 0.9;
let playerPitch = -0.05;
const keys = { up: false, down: false, left: false, right: false, shift: false };

function enterWalkMode(spotKey = 'cerritos') {
  playing = false;
  btnPlay.textContent = 'Play history';
  walkMode = true;
  const sp = TELEPORT_SPOTS[spotKey] || TELEPORT_SPOTS.cerritos;
  playerPos.set(sp.x, getTerrainHeight(sp.x, sp.z) + 1.9, sp.z);
  playerYaw = sp.yaw;
  playerPitch = -0.04;
  updateWalkUI();
}

function exitWalkMode() {
  walkMode = false;
  updateWalkUI();
}

function updateWalkUI() {
  aerialLabels.visible = !walkMode;
  walkHud.classList.toggle('hidden', !walkMode);
  mobileDpad.classList.toggle('hidden', !walkMode);
  storyCard.classList.toggle('walk-hidden', walkMode);
  btnDrop.textContent = walkMode ? 'Back to aerial' : 'Drop into world';
}

btnDrop.addEventListener('click', () => (walkMode ? exitWalkMode() : enterWalkMode('cerritos')));
btnExitWalk.addEventListener('click', exitWalkMode);

walkHud.querySelectorAll('.tp-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const sp = TELEPORT_SPOTS[btn.dataset.spot];
    if (!sp) return;
    playerPos.set(sp.x, getTerrainHeight(sp.x, sp.z) + 1.9, sp.z);
    playerYaw = sp.yaw;
  });
});

// Keyboard & Mobile D-pad
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'Shift') keys.shift = true;
  if (e.key === ' ' && plansModal.classList.contains('hidden')) {
    e.preventDefault();
    if (walkMode) exitWalkMode();
    else enterWalkMode('cerritos');
  }
  if (e.key === 'Escape') {
    if (!plansModal.classList.contains('hidden')) plansModal.classList.add('hidden');
    else if (walkMode) exitWalkMode();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'Shift') keys.shift = false;
});

mobileDpad.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.dir;
  const set = (v) => (e) => { e.preventDefault(); keys[dir] = v; };
  btn.addEventListener('pointerdown', set(true));
  btn.addEventListener('pointerup', set(false));
  btn.addEventListener('pointerleave', set(false));
  btn.addEventListener('pointercancel', set(false));
});

let dragging = false;
let lastPt = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => {
  dragging = true;
  lastPt = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastPt.x;
  const dy = e.clientY - lastPt.y;
  lastPt = { x: e.clientX, y: e.clientY };
  if (walkMode) {
    playerYaw -= dx * 0.0045;
    playerPitch = Math.max(-0.55, Math.min(0.55, playerPitch - dy * 0.0035));
  } else {
    orbitAngle -= dx * 0.0055;
    orbitPitch = Math.max(0.18, Math.min(1.28, orbitPitch + dy * 0.0045));
  }
});
window.addEventListener('pointerup', () => { dragging = false; });
renderer.domElement.addEventListener('wheel', (e) => {
  if (walkMode) return;
  orbitRadius = Math.max(22, Math.min(105, orbitRadius + e.deltaY * 0.05));
}, { passive: true });

// --- Main Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Timeline auto-play -> opens 3 Development Plans chooser at the end!
  if (playing) {
    playTimer += dt;
    if (playTimer >= 3.2) {
      playTimer = 0;
      if (currentEraIdx < ERAS.length - 1) {
        currentEraIdx++;
        applyWorldState();
      } else {
        playing = false;
        btnPlay.textContent = 'Replay history';
        renderPlanCards();
        plansModal.classList.remove('hidden');
      }
    }
  }

  // Gentle surf waves at Playa Los Cerritos
  surfWaves.forEach((w) => {
    const cycle = (elapsed * 0.45 + w.phase) % 1;
    w.mesh.position.x = -24 + cycle * 8.5;
    w.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.65;
  });

  // Animated pipa water trucks along Hwy 19
  pipaTrucks.forEach((p) => {
    if (!p.mesh.visible) return;
    p.t = (p.t + dt * 0.065) % 1;
    const z = -26 + p.t * 52;
    const x = 6.5 + Math.sin(z * 0.05) * 1.4;
    p.mesh.position.set(x, getTerrainHeight(x, z) + 0.14, z);
  });

  // Camera positioning
  if (walkMode) {
    const speed = (keys.shift ? 20 : 11) * dt;
    const turn = 1.8 * dt;
    if (keys.left) playerYaw += turn;
    if (keys.right) playerYaw -= turn;
    const fwd = new THREE.Vector3(-Math.sin(playerYaw), 0, -Math.cos(playerYaw));
    if (keys.up) playerPos.addScaledVector(fwd, speed);
    if (keys.down) playerPos.addScaledVector(fwd, -speed);
    playerPos.x = Math.max(-24, Math.min(30, playerPos.x));
    playerPos.z = Math.max(-38, Math.min(38, playerPos.z));
    const groundY = Math.max(0.2, getTerrainHeight(playerPos.x, playerPos.z));
    playerPos.y = groundY + 1.9;

    camera.position.copy(playerPos);
    camera.lookAt(
      playerPos.x - Math.sin(playerYaw) * Math.cos(playerPitch),
      playerPos.y + Math.sin(playerPitch),
      playerPos.z - Math.cos(playerYaw) * Math.cos(playerPitch)
    );
  } else {
    if (playing) orbitAngle += dt * 0.07;
    const cx = orbitTarget.x + Math.sin(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
    const cy = orbitTarget.y + Math.sin(orbitPitch) * orbitRadius;
    const cz = orbitTarget.z + Math.cos(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
    camera.position.set(cx, Math.max(4, cy), cz);
    camera.lookAt(orbitTarget);
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

applyWorldState();
renderPlanCards();
animate();
