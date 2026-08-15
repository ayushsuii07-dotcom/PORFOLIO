/* ===================================================
   HERO PARTICLE NETWORK (three.js)
   Ambient node graph — nods to the network/security
   thread running through the project work. Mouse
   position adds gentle parallax; otherwise idle drift.
   =================================================== */
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const container = canvas.parentElement;
  let w = container.clientWidth, h = container.clientHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, w / h, 1, 2000);
  camera.position.z = 480;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);

  const COUNT = window.innerWidth < 800 ? 46 : 90;
  const RANGE = 620;
  const nodes = [];
  const positions = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    const x = (Math.random() - 0.5) * RANGE * 1.6;
    const y = (Math.random() - 0.5) * RANGE;
    const z = (Math.random() - 0.5) * 400;
    nodes.push({
      x, y, z,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      vz: (Math.random() - 0.5) * 0.12,
    });
    positions[i * 3] = x; positions[i * 3 + 1] = y; positions[i * 3 + 2] = z;
  }

  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pointMat = new THREE.PointsMaterial({
    color: 0x35e28a,
    size: 3.4,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(pointGeo, pointMat);
  scene.add(points);

  const lineGeo = new THREE.BufferGeometry();
  const lineMat = new THREE.LineBasicMaterial({ color: 0x35e28a, transparent: true, opacity: 0.12 });
  const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lineMesh);

  const LINK_DIST = 150;

  function updateLines() {
    const verts = [];
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < LINK_DIST) {
          verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }
    }
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  }

  let frameCount = 0;
  let targetRX = 0, targetRY = 0;

  container.addEventListener('mousemove', (e) => {
    const r = container.getBoundingClientRect();
    targetRY = ((e.clientX - r.left) / r.width - 0.5) * 0.35;
    targetRX = ((e.clientY - r.top) / r.height - 0.5) * -0.25;
  });

  function animate() {
    requestAnimationFrame(animate);
    frameCount++;

    for (let i = 0; i < COUNT; i++) {
      const n = nodes[i];
      n.x += n.vx; n.y += n.vy; n.z += n.vz;
      if (Math.abs(n.x) > RANGE * 0.8) n.vx *= -1;
      if (Math.abs(n.y) > RANGE * 0.55) n.vy *= -1;
      if (Math.abs(n.z) > 220) n.vz *= -1;
      positions[i * 3] = n.x; positions[i * 3 + 1] = n.y; positions[i * 3 + 2] = n.z;
    }
    pointGeo.attributes.position.needsUpdate = true;

    // recompute link lines every few frames (perf)
    if (frameCount % 3 === 0) updateLines();

    points.rotation.y += (targetRY - points.rotation.y) * 0.03;
    points.rotation.x += (targetRX - points.rotation.x) * 0.03;
    lineMesh.rotation.y = points.rotation.y;
    lineMesh.rotation.x = points.rotation.x;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    w = container.clientWidth; h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
})();
