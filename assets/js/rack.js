/* Rack de servidores 3D: cada servidor é um projeto.
   Passe o mouse para puxar o servidor, clique para abrir os detalhes,
   arraste para girar o rack. */
import * as THREE from 'three';

const STATUS_COLOR = { live: 0x4EE39B, wip: 0xF0B860, private: 0x9AA6BA };

function frontTexture(p, i, total){
  const W = 1024, H = 128;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#141b29'); bg.addColorStop(1, '#0a0e17');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
  // orelhas do rack com parafusos
  g.fillStyle = '#0c1019'; g.fillRect(0, 0, 44, H); g.fillRect(W - 44, 0, 44, H);
  g.fillStyle = 'rgba(255,255,255,0.22)';
  [[22, 26], [22, H - 26], [W - 22, 26], [W - 22, H - 26]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); });
  // índice da unidade
  g.fillStyle = 'rgba(154,166,186,0.9)';
  g.font = '500 22px "IBM Plex Mono", monospace';
  g.fillText('U' + String(i + 1).padStart(2, '0'), 66, 54);
  g.fillStyle = 'rgba(124,136,156,0.7)';
  g.font = '400 17px "IBM Plex Mono", monospace';
  g.fillText('/' + String(total).padStart(2, '0'), 66, 82);
  // divisória
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(132, 22, 2, H - 44);
  // título e subtítulo
  g.fillStyle = '#EDF1F7';
  g.font = '600 44px "Space Grotesk", sans-serif';
  g.fillText(p.title, 158, 62);
  g.fillStyle = 'rgba(113,217,245,0.85)';
  g.font = '400 20px "IBM Plex Mono", monospace';
  g.fillText(p.subtitle, 160, 96);
  // grade de ventilação
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for(let x = 700; x < 880; x += 14){ for(let y = 28; y < H - 28; y += 14){ g.fillRect(x, y, 8, 8); } }
  // etiqueta de status
  g.font = '500 16px "IBM Plex Mono", monospace';
  g.fillStyle = 'rgba(154,166,186,0.8)';
  g.fillText(p.statusLabel.toUpperCase(), 700, H - 10 > 120 ? 118 : 116);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function mountRack(view, projects){
  const canvas = view.querySelector('canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try{
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  }catch(e){
    view.classList.add('no-webgl');
    return null;
  }
  try{ await Promise.all([document.fonts.load('600 44px "Space Grotesk"'), document.fonts.load('400 20px "IBM Plex Mono"')]); }catch(e){}

  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x06080d, 14, 26);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  const rig = new THREE.Group();
  scene.add(rig);

  /* ---- luzes ---- */
  scene.add(new THREE.AmbientLight(0x8aa0c8, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.PointLight(0x71D9F5, 30, 14, 2);
  rim.position.set(0, 1, -3.2); scene.add(rim);
  const fill = new THREE.PointLight(0x4C8DFF, 18, 14, 2);
  fill.position.set(-5, -1, 4); scene.add(fill);

  /* ---- estrutura ---- */
  const N = projects.length;
  const UH = 0.44, GAP = 0.08, UW = 3.3, UD = 2.0;
  const H = N * (UH + GAP) - GAP;
  const metal = new THREE.MeshStandardMaterial({ color: 0x141a26, metalness: 0.75, roughness: 0.38 });
  const postGeo = new THREE.BoxGeometry(0.16, H + 0.7, 0.16);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const m = new THREE.Mesh(postGeo, metal);
    m.position.set(sx * (UW / 2 + 0.14), 0, sz * (UD / 2 + 0.05));
    rig.add(m);
  });
  const plateGeo = new THREE.BoxGeometry(UW + 0.6, 0.1, UD + 0.4);
  [-1, 1].forEach(s => { const m = new THREE.Mesh(plateGeo, metal); m.position.y = s * (H / 2 + 0.35); rig.add(m); });
  // trilhos laterais com furos (pontinhos)
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x2a3346 });
  const holeGeo = new THREE.BoxGeometry(0.03, 0.03, 0.01);
  for(let k = 0; k < N * 3; k++){
    const y = -H / 2 + 0.08 + k * (H / (N * 3));
    [-1, 1].forEach(sx => { const h = new THREE.Mesh(holeGeo, holeMat); h.position.set(sx * (UW / 2 + 0.14), y, UD / 2 + 0.14); rig.add(h); });
  }

  /* ---- cabos de fibra atrás do rack ---- */
  const cableMats = [0x4C8DFF, 0x71D9F5, 0xF0B860].map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.55, roughness: 0.5 }));
  for(let k = 0; k < 7; k++){
    const y0 = H / 2 - 0.2 - k * (H / 7);
    const x0 = -1.2 + (k % 4) * 0.8;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, y0, -UD / 2 - 0.05),
      new THREE.Vector3(x0 + 0.2, y0 - 0.4, -UD / 2 - 0.6),
      new THREE.Vector3(x0 * 1.4, -H / 2 - 0.2, -UD / 2 - 0.9),
      new THREE.Vector3(x0 * 2.2, -H / 2 - 0.55, -UD / 2 - 2.4)
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 6, false), cableMats[k % 3]);
    rig.add(tube);
  }

  /* ---- chão ---- */
  const grid = new THREE.GridHelper(30, 60, 0x4C8DFF, 0x1a2233);
  grid.position.y = -H / 2 - 0.42;
  grid.material.transparent = true; grid.material.opacity = 0.28;
  scene.add(grid);
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
  const gg = glowC.getContext('2d'); const rg = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(113,217,245,0.55)'); rg.addColorStop(1, 'rgba(113,217,245,0)');
  gg.fillStyle = rg; gg.fillRect(0, 0, 128, 128);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = grid.position.y + 0.01;
  scene.add(glow);

  /* ---- servidores ---- */
  const units = [];
  const hitboxes = [];
  const unitGeo = new THREE.BoxGeometry(UW, UH, UD);
  const ledGeo = new THREE.SphereGeometry(0.032, 12, 12);
  const edgeGeo = new THREE.EdgesGeometry(unitGeo);
  projects.forEach((p, i) => {
    const g = new THREE.Group();
    g.position.y = H / 2 - UH / 2 - i * (UH + GAP);
    const tex = frontTexture(p, i, N);
    const front = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.32, metalness: 0.3, roughness: 0.5 });
    const body = new THREE.Mesh(unitGeo, [metal, metal, metal, metal, front, metal]);
    body.userData.index = i;
    g.add(body);
    hitboxes.push(body);
    const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0x71D9F5, transparent: true, opacity: 0 }));
    g.add(edges);
    const leds = [];
    const colors = [STATUS_COLOR[p.status], 0x71D9F5, 0x4C8DFF];
    colors.forEach((c, k) => {
      const led = new THREE.Mesh(ledGeo, new THREE.MeshBasicMaterial({ color: c }));
      led.position.set(UW / 2 - 0.42 - k * 0.13, 0.08, UD / 2 + 0.012);
      g.add(led);
      leds.push({ mesh: led, base: new THREE.Color(c), phase: Math.random() * 10, rate: k === 0 ? (p.status === 'wip' ? 3 : 0.6) : 6 + Math.random() * 8 });
    });
    rig.add(g);
    units.push({ g, front, edges, leds, z: 0, glow: 0.32 });
  });

  /* ---- estado e interação ---- */
  let hovered = -1;
  let selected = typeof window.__projIndex === 'number' ? window.__projIndex : 0;
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2(-9, -9);
  const BASE_YAW = -0.55;
  let yaw = BASE_YAW, yawTarget = BASE_YAW, pitch = 0.08, pitchTarget = 0.08;
  let drag = null;

  function setPtr(e){
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  function pick(){
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(hitboxes, false)[0];
    return hit ? hit.object.userData.index : -1;
  }
  canvas.addEventListener('pointermove', e => {
    setPtr(e);
    if(drag){
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      yawTarget = drag.yaw + dx * 0.006;
      pitchTarget = Math.max(-0.25, Math.min(0.45, drag.pitch + dy * 0.003));
      return;
    }
    if(e.pointerType === 'mouse'){
      const r = canvas.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      yawTarget = BASE_YAW + nx * 0.35;
    }
    hovered = pick();
    canvas.classList.toggle('pointing', hovered > -1);
  });
  canvas.addEventListener('pointerleave', () => { hovered = -1; canvas.classList.remove('pointing'); });
  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, yaw: yawTarget, pitch: pitchTarget, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', e => {
    const wasDrag = drag && drag.moved;
    drag = null;
    if(wasDrag) return;
    setPtr(e);
    const i = pick();
    if(i > -1) document.dispatchEvent(new CustomEvent('rack:pick', { detail: { index: i } }));
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  document.addEventListener('project:selected', e => { selected = e.detail.index; });

  /* ---- tamanho ---- */
  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = w < 520 ? 12.5 : 10.4;
    camera.position.set(0, 0.6, dist);
    camera.lookAt(0, -0.1, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* ---- loop ---- */
  let visible = true, running = false, last = performance.now();
  function start(){ if(running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if(visible) start(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if(!document.hidden && visible) start(); });

  function frame(now){
    if(!visible || document.hidden){ running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = reduce ? 1 : 1 - Math.pow(0.0015, dt);

    yaw += (yawTarget - yaw) * k;
    pitch += (pitchTarget - pitch) * k;
    rig.rotation.y = yaw;
    rig.rotation.x = pitch;
    if(!reduce) rig.position.y = Math.sin(now * 0.0008) * 0.05;

    units.forEach((u, i) => {
      const tz = i === selected ? 0.95 : (i === hovered ? 0.4 : 0);
      u.z += (tz - u.z) * k;
      u.g.position.z = u.z;
      const tg = i === selected ? 0.75 : (i === hovered ? 0.55 : 0.3);
      u.glow += (tg - u.glow) * k;
      u.front.emissiveIntensity = u.glow;
      const eo = i === selected ? 0.9 : (i === hovered ? 0.35 : 0);
      u.edges.material.opacity += (eo - u.edges.material.opacity) * k;
      u.leds.forEach(l => {
        const on = reduce ? 1 : (Math.sin(now * 0.001 * l.rate + l.phase) > -0.3 ? 1 : 0.25);
        l.mesh.material.color.copy(l.base).multiplyScalar(i === selected ? on * 1.4 : on);
      });
    });
    rim.intensity = 26 + Math.sin(now * 0.002) * 6;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  start();
  return { renderer };
}
