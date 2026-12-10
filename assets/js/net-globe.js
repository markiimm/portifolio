/* Globo de rede em 3D: nós conectados, pacotes viajando em arcos.
   Reage ao mouse (inclina), ao scroll (afasta) e ao clique (broadcast). */
import * as THREE from 'three';

const CYAN = new THREE.Color('#71D9F5');
const BLUE = new THREE.Color('#4C8DFF');
const AMBER = new THREE.Color('#F0B860');
const WHITE = new THREE.Color('#EDF1F7');

function dotTexture(){
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  grd.addColorStop(0.6, 'rgba(255,255,255,0.15)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function mountGlobe(canvas, opts = {}){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 760;
  const o = Object.assign({
    nodes: small ? 130 : 240,
    radius: 2.2,
    offsetX: small ? 0 : 1.45,   // globo à direita do texto no desktop
    offsetY: small ? 0.9 : 0,
    packets: small ? 10 : 22,
    scrollFade: true,
    interactive: true
  }, opts);

  let renderer;
  try{
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  }catch(e){
    canvas.insertAdjacentHTML('afterend', '<div class="webgl-fallback"></div>');
    canvas.remove();
    return null;
  }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  const root = new THREE.Group();     // posição/escala (scroll)
  const tilt = new THREE.Group();     // inclinação (mouse)
  const globe = new THREE.Group();    // rotação contínua
  root.add(tilt); tilt.add(globe); scene.add(root);
  root.position.set(o.offsetX, o.offsetY, 0);
  tilt.rotation.x = 0.35;

  const tex = dotTexture();
  const R = o.radius;

  /* ---- nós (esfera de Fibonacci com leve ruído) ---- */
  const N = o.nodes;
  const nodes = [];
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for(let i = 0; i < N; i++){
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r)
      .add(new THREE.Vector3((Math.random() - .5) * .08, (Math.random() - .5) * .08, (Math.random() - .5) * .08))
      .normalize().multiplyScalar(R);
    nodes.push(v);
    pos.set([v.x, v.y, v.z], i * 3);
    const c = Math.random() < 0.08 ? AMBER : (Math.random() < 0.5 ? CYAN : BLUE.clone().lerp(WHITE, 0.25));
    col.set([c.r, c.g, c.b], i * 3);
  }
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  nodeGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const nodeMat = new THREE.PointsMaterial({ size: 0.14, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const points = new THREE.Points(nodeGeo, nodeMat);
  globe.add(points);

  /* ---- ligações entre vizinhos próximos ---- */
  const edges = [];
  const seen = new Set();
  for(let i = 0; i < N; i++){
    const d = nodes.map((v, j) => [j, v.distanceToSquared(nodes[i])]).filter(x => x[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, 3);
    d.forEach(([j]) => {
      const k = i < j ? i + '-' + j : j + '-' + i;
      if(!seen.has(k)){ seen.add(k); edges.push([i, j]); }
    });
  }
  const ePos = new Float32Array(edges.length * 6);
  const eCol = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], k) => {
    ePos.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], k * 6);
    const c = BLUE.clone().lerp(CYAN, Math.random());
    eCol.set([c.r, c.g, c.b, c.r, c.g, c.b], k * 6);
  });
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  edgeGeo.setAttribute('color', new THREE.BufferAttribute(eCol, 3));
  const edgeMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
  globe.add(new THREE.LineSegments(edgeGeo, edgeMat));

  /* ---- casca e núcleo ---- */
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(R * 0.985, 3),
    new THREE.MeshBasicMaterial({ color: 0x4C8DFF, wireframe: true, transparent: true, opacity: 0.035, depthWrite: false })
  );
  globe.add(shell);
  const occluder = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.96, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x06080d, transparent: true, opacity: 0.55 })
  );
  globe.add(occluder);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x4C8DFF, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.setScalar(R * 3.6);
  tilt.add(halo);

  /* ---- anel orbital ---- */
  const ringGeo = new THREE.RingGeometry(R * 1.32, R * 1.325, 128);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x71D9F5, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = Math.PI / 2.3;
  tilt.add(ring);
  const sat = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xF0B860, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sat.scale.setScalar(0.22);
  tilt.add(sat);

  /* ---- poeira de fundo ---- */
  const SD = small ? 200 : 500;
  const sPos = new Float32Array(SD * 3);
  for(let i = 0; i < SD; i++){
    const v = new THREE.Vector3().randomDirection().multiplyScalar(6 + Math.random() * 14);
    sPos.set([v.x, v.y, v.z - 4], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.04, map: tex, color: 0x9AA6BA, transparent: true, opacity: 0.5, depthWrite: false }));
  scene.add(stars);

  /* ---- pacotes: arcos com "cometa" que corre de um nó a outro ---- */
  const SEG = 48;
  const packets = [];
  const flashes = [];
  function makePacket(){
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEG * 3), 3));
    const m = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(g, m);
    line.frustumCulled = false;
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    head.scale.setScalar(0.16);
    globe.add(line); globe.add(head);
    return { line, head, active: false, t: 0, speed: 0.5, to: 0, from: 0 };
  }
  for(let i = 0; i < o.packets + 30; i++) packets.push(makePacket());
  packets.forEach(p => { p.line.visible = false; p.head.visible = false; });

  function launch(from, to, color, speed){
    const p = packets.find(x => !x.active);
    if(!p) return;
    const a = nodes[from], b = nodes[to];
    const arr = p.line.geometry.attributes.position.array;
    const lift = 0.06 + a.distanceTo(b) * 0.075;
    const an = a.clone().normalize(), bn = b.clone().normalize();
    const q = new THREE.Vector3();
    for(let s = 0; s < SEG; s++){
      const t = s / (SEG - 1);
      q.copy(an).lerp(bn, t).normalize().multiplyScalar(R * (1 + lift * Math.sin(Math.PI * t)));
      arr[s * 3] = q.x; arr[s * 3 + 1] = q.y; arr[s * 3 + 2] = q.z;
    }
    p.line.geometry.attributes.position.needsUpdate = true;
    p.line.material.color.copy(color || (Math.random() < 0.2 ? AMBER : CYAN));
    p.head.material.color.copy(p.line.material.color).lerp(WHITE, 0.5);
    p.from = from; p.to = to; p.t = 0; p.speed = speed || (0.35 + Math.random() * 0.35);
    p.active = true; p.line.visible = true; p.head.visible = true;
  }
  function randomPair(){
    const a = Math.floor(Math.random() * N);
    let b = Math.floor(Math.random() * N);
    if(a === b) b = (b + 7) % N;
    return [a, b];
  }
  function flash(at, color){
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.copy(nodes[at]);
    globe.add(s);
    flashes.push({ s, t: 0 });
  }

  /* ---- interação ---- */
  const mouse = { x: 0, y: 0 };
  const target = { rx: 0.35, ry: 0 };
  let scrollP = 0;
  let spin = 0;
  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 0.18;

  function onMove(e){
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    target.ry = mouse.x * 0.45;
    target.rx = 0.35 - mouse.y * 0.25;
  }
  function onClick(e){
    const r = canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(v, camera);
    const hit = raycaster.intersectObject(points)[0];
    let src = hit ? hit.index : -1;
    if(src < 0){
      // clicou fora de um nó: usa o nó mais próximo da câmera
      const tmp = new THREE.Vector3(); let best = 1e9;
      nodes.forEach((n, i) => { tmp.copy(n); globe.localToWorld(tmp); const d = tmp.distanceTo(camera.position); if(d < best){ best = d; src = i; } });
    }
    flash(src, WHITE);
    for(let k = 0; k < 14; k++){
      const to = Math.floor(Math.random() * N);
      if(to !== src) setTimeout(() => launch(src, to, k % 4 === 0 ? AMBER : CYAN, 0.6 + Math.random() * 0.4), k * 40);
    }
    document.dispatchEvent(new CustomEvent('net:broadcast'));
  }
  if(o.interactive){
    window.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('click', onClick);
    canvas.style.cursor = 'crosshair';
  }
  function onScroll(){
    const r = canvas.getBoundingClientRect();
    scrollP = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
  }
  if(o.scrollFade) window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('net:connected', () => {
    for(let k = 0; k < 24; k++){ const [a, b] = randomPair(); setTimeout(() => launch(a, b, k % 3 ? CYAN : AMBER, 0.8), k * 50); }
  });

  /* ---- tamanho ---- */
  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* ---- loop (pausa fora da tela / aba oculta) ---- */
  let visible = true, running = false, last = performance.now(), spawnAcc = 0;
  function start(){
    if(running || reduce) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if(visible) start(); }).observe(canvas);

  function frame(now){
    if(!visible || document.hidden){ running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if(!reduce){
      spin += dt * 0.07;
      globe.rotation.y = spin;
      tilt.rotation.x += (target.rx - tilt.rotation.x) * 0.04;
      tilt.rotation.y += (target.ry - tilt.rotation.y) * 0.04;
      stars.rotation.y = spin * 0.2;
      const a = now * 0.0004;
      sat.position.set(Math.cos(a) * R * 1.32, 0, Math.sin(a) * R * 1.32).applyAxisAngle(new THREE.Vector3(1, 0, 0), ring.rotation.x - Math.PI / 2);

      // scroll: o globo sobe e se afasta
      root.position.y = o.offsetY + scrollP * 1.6;
      root.position.z = -scrollP * 2.5;

      // novos pacotes
      spawnAcc += dt;
      const active = packets.filter(p => p.active).length;
      if(spawnAcc > 0.22 && active < o.packets){ spawnAcc = 0; const [a2, b2] = randomPair(); launch(a2, b2); }

      packets.forEach(p => {
        if(!p.active) return;
        p.t += dt * p.speed;
        const head = Math.min(SEG - 1, Math.floor(p.t * SEG));
        const tail = Math.max(0, head - 14);
        p.line.geometry.setDrawRange(tail, Math.max(2, head - tail + 1));
        const arr = p.line.geometry.attributes.position.array;
        p.head.position.set(arr[head * 3], arr[head * 3 + 1], arr[head * 3 + 2]);
        if(p.t >= 1){
          // cauda some depois da chegada
          p.line.material.opacity = Math.max(0, 0.95 - (p.t - 1) * 5);
          p.head.visible = false;
          if(!p.arrived){ p.arrived = true; flash(p.to, p.line.material.color); document.dispatchEvent(new CustomEvent('net:packet', { detail: { ms: (8 + Math.random() * 9).toFixed(1) } })); }
          if(p.t > 1.2){ p.active = false; p.arrived = false; p.line.visible = false; p.line.material.opacity = 0.95; }
        }
      });
      for(let i = flashes.length - 1; i >= 0; i--){
        const f = flashes[i];
        f.t += dt * 2.2;
        f.s.scale.setScalar(0.1 + f.t * 0.6);
        f.s.material.opacity = Math.max(0, 1 - f.t);
        if(f.t >= 1){ globe.remove(f.s); f.s.material.dispose(); flashes.splice(i, 1); }
      }
    }
    renderer.render(scene, camera);
    if(!reduce) requestAnimationFrame(frame);
  }
  if(reduce){
    // sem animação: alguns arcos estáticos para não ficar vazio
    for(let k = 0; k < 8; k++){ const [a, b] = randomPair(); launch(a, b); const p = packets[k]; p.line.geometry.setDrawRange(0, SEG); p.head.visible = false; }
    renderer.render(scene, camera);
    addEventListener('resize', () => renderer.render(scene, camera));
  } else {
    start();
  }
  document.addEventListener('visibilitychange', () => { if(!document.hidden && visible) start(); });

  return { launch, renderer };
}
