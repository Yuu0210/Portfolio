(function () {
  var canvas = document.getElementById('scene');
  if (!canvas || !window.THREE) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 3.2, 9);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xfff2d8, 0x36427a, 0.9));
  var sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(4, 8, 5);
  scene.add(sun);

  var mat = function (c) { return new THREE.MeshLambertMaterial({ color: c, flatShading: true }); };
  var island = new THREE.Group();

  var top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.3, 0.6, 8), mat(0xa8c256));
  var rock = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2.4, 8), mat(0x6b5a4e));
  rock.rotation.x = Math.PI;
  rock.position.y = -1.5;
  island.add(top, rock);

  var spots = [[-1.4, 0.5], [-0.4, 1.5], [1.3, 0.9], [1.5, -0.8], [-1.2, -1.1], [0.2, -1.6]];
  spots.forEach(function (p, i) {
    var h = 0.9 + (i % 3) * 0.25;
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.4, 5), mat(0x7a4a2e));
    var leaves = new THREE.Mesh(new THREE.ConeGeometry(0.4, h, 6), mat(i % 2 ? 0x2f8f6b : 0x3fa37a));
    trunk.position.set(p[0], 0.5, p[1]);
    leaves.position.set(p[0], 0.7 + h / 2, p[1]);
    island.add(trunk, leaves);
  });

  var tent = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 4), mat(0xf0e2bd));
  tent.position.set(0.5, 0.7, 0);
  tent.rotation.y = Math.PI / 4;
  island.add(tent);

  var fire = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xf08a4b }));
  fire.position.set(-0.3, 0.45, 0.1);
  island.add(fire);


  // Anna, l'héroïne d'Anna's Resilience : armure argent, cheveux bleus, plume violette, bouclier
  var box = function (w, h, d, c, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z);
    return m;
  };
  var anna = new THREE.Group();
  anna.add(
    box(0.11, 0.24, 0.13, 0x8a93a8, -0.07, 0.12, 0),    // jambes
    box(0.11, 0.24, 0.13, 0x8a93a8, 0.07, 0.12, 0),
    box(0.3, 0.3, 0.2, 0xc9d1de, 0, 0.39, 0),           // torse
    box(0.22, 0.22, 0.22, 0xdfe5ee, 0, 0.67, 0),        // casque
    box(0.26, 0.3, 0.08, 0x3d7bff, 0, 0.6, -0.14),      // cheveux bleus
    box(0.07, 0.12, 0.1, 0x8a4fd1, 0, 0.84, 0),         // plume violette
    box(0.16, 0.05, 0.02, 0x2a3350, 0, 0.67, 0.12),     // visière
    box(0.06, 0.26, 0.2, 0x3b4d78, 0.2, 0.4, 0.04),     // bouclier
    box(0.04, 0.34, 0.04, 0xe8edf5, -0.2, 0.45, 0.1)    // épée
  );
  anna.position.set(0.1, 0.3, 0.85);
  anna.rotation.y = Math.PI + 0.5;
  island.add(anna);

  // décor du camp d'Anna's Resilience : deux bannières bleues sur poteaux
  [[-2, -0.5], [-2, 0.4]].forEach(function (p) {
    island.add(box(0.06, 0.9, 0.06, 0x7a4a2e, p[0], 0.75, p[1]));
    island.add(box(0.04, 0.55, 0.32, 0x3b4d78, p[0], 0.8, p[1]));
  });

  scene.add(island);

  var mx = 0, my = 0, baseY = 0;
  addEventListener('pointermove', function (e) {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  });

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var wide = w / h > 1.1;
    baseY = wide ? 0 : 2.2;
    island.position.set(wide ? 3 : 0, baseY, 0);
    island.scale.setScalar(wide ? 1 : 0.7);
    if (reduce) renderer.render(scene, camera);
  }
  addEventListener('resize', resize);
  resize();
  if (reduce) return;

  var visible = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);

  var t = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    t += 0.01;
    island.rotation.y = t * 0.5 + mx * 1.2;
    island.rotation.x = my * 0.3;
    island.position.y = baseY + Math.sin(t * 2) * 0.15;
    fire.scale.setScalar(1 + Math.sin(t * 12) * 0.25);
    anna.position.y = 0.3 + Math.abs(Math.sin(t * 3)) * 0.03;
    renderer.render(scene, camera);
  })();
})();

// Démos ouvertes dans la page (fenêtre avec bouton Fermer)
(function () {
  var dlg = document.getElementById('demo');
  if (!dlg || !dlg.showModal) return;
  var frame = document.getElementById('demo-frame');
  var title = document.getElementById('demo-title');

  document.querySelectorAll('[data-demo]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      title.textContent = a.getAttribute('data-demo');
      frame.src = a.getAttribute('href');
      dlg.showModal();
      document.body.style.overflow = 'hidden';
    });
  });

  function reset() {
    frame.src = 'about:blank';
    document.body.style.overflow = '';
  }
  document.getElementById('demo-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('close', reset);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();