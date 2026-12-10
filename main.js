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

  // Mini roll-a-ball : rampe, balle texturée et cube jaune
  var R = 0.2, RAMP_L = 0.9, RAMP_H = 0.4, RAMP_Z = -0.6, X = 1.85;
  var slope = Math.hypot(RAMP_L, RAMP_H);

  var shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(RAMP_L, 0);
  shape.lineTo(0, RAMP_H);
  var ramp = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false }), mat(0xc9d1de));
  ramp.rotation.y = -Math.PI / 2;
  ramp.position.set(X + 0.25, 0.3, RAMP_Z);

  var texture = new THREE.TextureLoader().load('Image/leon-photo.jpg', function () {
    if (reduce) renderer.render(scene, camera);
  });
  var ball = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), new THREE.MeshLambertMaterial({ map: texture }));
  var cube = box(0.18, 0.18, 0.18, 0xffd21f, X, 0.45, 0.75);
  island.add(ramp, ball, cube);

  /** Place la balle et le cube selon l'avancement u (0 à 1) de la boucle. */
  function roll(u) {
    var start = 0.15, end = slope + 0.18;
    var k = Math.min(u / 0.7, 1);
    var d = start + (end - start) * k * k;
    if (d < slope) {
      var f = d / slope;
      ball.position.set(X, 0.3 + RAMP_H * (1 - f) + R * RAMP_L / slope, RAMP_Z + RAMP_L * f + R * RAMP_H / slope);
    } else {
      ball.position.set(X, 0.3 + R, RAMP_Z + RAMP_L + d - slope + R * RAMP_H / slope * Math.max(0, 1 - (d - slope) / 0.1));
    }
    ball.rotation.x = d / R;

    var hit = Math.max(0, (u - 0.7) / 0.3);
    cube.position.y = 0.45 + hit * 0.6;
    cube.scale.setScalar(1 - hit);
  }
  roll(0);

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
    roll((t * 0.4) % 1);
    cube.rotation.y = t * 3;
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
      title.textContent = a.closest('.proj').querySelector('h3').textContent;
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

// Bascule FR/EN : le français reste dans le HTML, l'anglais vient de ce dictionnaire
(function () {
  const EN = {
    'meta.title': 'Léon Chacornac – Video game & 3D portfolio',
    'meta.desc': 'Léon Chacornac, BUT Computer Science student. Video games, 3D and application development.',
    'lang.aria': 'Switch to French',
    'nav.games': 'Games &amp; 3D',
    'nav.stage': 'Internship',
    'nav.others': 'Other projects',
    'nav.path': 'Background',
    'nav.skills': 'Skills',
    'hero.h1': 'I make games and 3D worlds.',
    'hero.p': 'Léon Chacornac, 3<sup>rd</sup> year of the BUT Informatique (Computer Science degree) in Arles. I am looking for a work-study position in development for 2026–2027.',
    'hero.stage': '12-week internship at IMCA Provence in 2026 →',
    'hero.btn1': 'See my games',
    'hero.btn2': 'Download my CV',
    'games.h2': 'Video games &amp; 3D',
    'anna.alt': 'Screenshot of the game Anna\'s Resilience: a knight in a pixel art camp',
    'anna.badge': 'Students\' Favorite, Dev\'Art 2025',
    'anna.p1': 'A game made in 32 hours during my first year of BUT, with two friends, for the Dev\'Art competition (April 2025). The theme was resilience: each time you die, you start over, but stronger.',
    'anna.p2': 'I handled the character, all the environments and the collisions.',
    'tag.team': 'Team of 3',
    'fps.h': 'FPS scene',
    'fps.p': 'Unity and C#: colliders, Rigidbody, crosshair, animated doors that open on interaction.',
    'roll.p': 'A ball to roll around and collect cubes, with walls, score, victory zone and obstacles.',
    'ogl.h': 'OpenGL rendering',
    'ogl.p': 'Loading OBJ models with their normals, then Phong lighting.',
    'soon.h': 'Game project in progress',
    'soon.p': 'This year\'s group project will show up here as soon as there is something to show.',
    'stage.h2': 'Internship at IMCA Provence',
    'stage.role': 'Developer intern',
    'stage.meta': 'IMCA Provence, Sorgues · April – June 2026 · 12 weeks',
    'stage.badge': 'Final defense passed',
    'stage.intro': 'My first real internship in a company, around two missions: automating administrative tasks, and developing tools for video equipment.',
    'auto.h': 'Automation',
    'auto.p': 'Google Apps Script scripts to process applications automatically: processing pipeline and document generation.',
    'wp.h': 'WordPress website',
    'wp.p': 'Maintenance and evolution of imca-provence.com: Astra child theme, Elementor, backups, CSS fixes and mobile display.',
    'dve.h': 'Video animation in C#',
    'dve.p': 'Program using the Blackmagic ATEM SDK to animate the DVE parameters of a video switcher.',
    'macro.h': 'Macro tool in C++',
    'macro.p': 'Tool that extracts and sends the macros of an ATEM switcher using the same SDK.',
    'others.h2': 'Other projects',
    'lol.p': 'Typing test based on Yunara\'s lore (League of Legends), with letter-by-letter visual feedback and WPM calculation.',
    'fox.p': 'Desktop application that automatically grades students\' Bash scripts, for teachers.',
    'pp.h': 'Le Petit Prince app',
    'pp.p': 'Mobile application for a primary school: news, photo galleries and event calendar.',
    'resto.h': 'Restaurant finder',
    'resto.p': 'Leaflet map of restaurants within a 2 km radius around any address in France.',
    'volley.badge': 'Sport Prize, NSI Trophy 2024, Montpellier',
    'volley.p': 'Made in my final year of high school for the NSI Trophy (sport theme, just before the Olympics). A score counter that follows the rules of volleyball.',
    'agenda.h': 'Digital agenda',
    'agenda.p': '1st-year BUT project (S1): a calendar to manage events, in C++.',
    'poly.h': 'Polynomial calculator',
    'poly.p': '1st-year BUT project (S2): a calculator to manipulate polynomials, in C++.',
    'btn.play': 'Play the demo',
    'btn.test': 'Try the demo',
    'btn.video': 'Watch the video',
    'details': 'Details',
    'lol.d': '<ul><li>Text to retype in 60 seconds</li><li>Visual alerts at 20 s and 10 s</li><li>Correct and incorrect words underlined</li><li>Game history kept in the global state</li></ul><p><b>Architecture:</b> state management with useReducer and the Context API. The START_TIMER, TICK, NEXT_WORD, END_GAME and RESTART actions are handled in a reducer, and the display is split into components (Timer, WordDisplay, InputArea, Results).</p>',
    'fox.d': '<ul><li>Each script runs in an isolated Docker container (limited memory and CPU)</li><li>Analysis by keywords and code structures</li><li>Plagiarism detection</li><li>Results export to PDF or CSV</li><li>User accounts, history and statistics</li></ul><p><b>Architecture:</b> CustomTkinter interface, then business logic (exercises, criteria, evaluations), then Docker sandbox. File storage is encrypted.</p>',
    'pp.d': '<ul><li>Login with a “Remember me” option</li><li>Articles with search, photos and favorites</li><li>Collapsible photo galleries with captions</li><li>Favorites stored on the phone (AsyncStorage)</li><li>Automatic light or dark theme</li></ul><p><b>Architecture:</b> Expo Router with a login screen, a tab bar (home and favorites, articles, galleries, calendar) and a school info window. Data comes from an authenticated REST API.</p>',
    'resto.d': '<ul><li>Address converted to coordinates with the Adresse API (data.gouv.fr)</li><li>Restaurants fetched with Overpass (OpenStreetMap), 20 at most</li><li>Name, cuisine, opening hours and address displayed</li><li>Mobile-friendly display</li></ul><p><b>Architecture:</b> object-oriented programming with three classes: Restaurant (the model), APIService (geocoding and OSM) and ApplicationRestaurants (controller and map).</p>',
    'volley.d': '<ul><li>At each point, the score is written to a text file</li><li>OBS reads this file to display the score in the live stream</li><li>Used to broadcast a match, visible on the IMCA Provence YouTube channel</li></ul><p><b>Architecture:</b> the Python program updates the text file, and the streaming software picks it up.</p>',
    'agenda.d': '<ul><li>Create an event</li><li>Delete an event</li><li>Export and save events</li></ul><p><b>Architecture:</b> object-oriented programming in C++, with data management.</p>',
    'poly.d': '<ul><li>Add polynomials</li><li>Sum several polynomials</li><li>Store results at a given index</li></ul><p><b>Architecture:</b> object-oriented programming in C++, with applied math concepts.</p>',
    'com.comm': '<b>Communication:</b> scientific poster on sustainable travel (Booking.com Sustainable Travel badge) and flyer for the BUT Informatique in Arles (track A, QR code).',
    'path.h2': 'Background',
    'tl1.b': '2024 – present',
    'tl1.p': 'BUT Informatique, IUT d\'Aix-Marseille (Arles), track A: application development.',
    'tl2.b': 'April – June 2026',
    'tl2.p': '12-week developer internship at IMCA Provence, in Sorgues (details above).',
    'tl3.b': 'April 2025',
    'tl3.p': 'Students\' Favorite at the IUT\'s Dev\'Art competition, for Anna\'s Resilience.',
    'tl4.p': 'Sport Prize at the NSI Trophy in Montpellier, for my volleyball score counter.',
    'tl5.p': 'High school diploma at lycée Jean Vilar (Villeneuve-lès-Avignon), NSI and math specialties.',
    'com.interests': '<b>Interests:</b> video games, development, volleyball, photography, film, music, sport.',
    'skills.h2': 'Skills',
    'me.alt': 'Photo of Léon Chacornac',
    's1.h': 'Games &amp; 3D',
    's1.p': '<b>Godot</b> (Anna\'s Resilience), <b>Unity and C#</b> (FPS scene, Roll A Ball), <b>C++ and OpenGL</b> (OBJ loading, Phong lighting).',
    's2.p': '<b>HTML/CSS, JavaScript, TypeScript</b>, <b>React</b> with Vite (LoL Typing Test), <b>Webpack</b>, <b>Bootstrap</b> and Leaflet for the restaurant map. I also care about UI/UX.',
    's3.p': '<b>React Native with Expo Router</b>: Le Petit Prince school app, with login, favorites and REST API.',
    's4.h': 'Back-end &amp; data',
    's4.p': '<b>Node.js / Express</b> and <b>SQLite</b> (DAO, Factory), <b>MongoDB</b> and <b>Redis</b> currently in my NoSQL course.',
    's5.h': 'Tools &amp; automation',
    's5.p': '<b>Python</b> (FoxCorrector, volleyball scoring), <b>Bash</b>, <b>Docker</b>, <b>Git/GitHub</b>, <b>Google Apps Script</b>, <b>WordPress</b>.',
    's6.h': 'Video hardware',
    's6.p': '<b>C# and C++ with the Blackmagic ATEM SDK</b> during my internship, to control a video switcher.',
    'contact.p': 'An internship, a project, a question? Write to me. I am based in Arles.',
    'demo.aria': 'Demo',
    'demo.close': 'Close',
    'demo.frame': 'Project demo'
  };

  const ATTRS = [['alt', 'alt'], ['aria', 'aria-label'], ['title', 'title'], ['content', 'content']];
  const frTitle = document.title;
  const btn = document.getElementById('lang');

  /** Applique la langue demandée ('fr' ou 'en') à toute la page */
  function apply(lang) {
    const en = lang === 'en';
    document.documentElement.lang = lang;
    document.title = en ? EN['meta.title'] : frTitle;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML;
      el.innerHTML = en && EN[el.dataset.i18n] !== undefined ? EN[el.dataset.i18n] : el.dataset.fr;
    });

    ATTRS.forEach(function (pair) {
      const key = 'data-i18n-' + pair[0];
      const store = 'fr-' + pair[1];
      document.querySelectorAll('[' + key + ']').forEach(function (el) {
        if (!el.hasAttribute('data-' + store)) el.setAttribute('data-' + store, el.getAttribute(pair[1]));
        const k = el.getAttribute(key);
        el.setAttribute(pair[1], en && EN[k] !== undefined ? EN[k] : el.getAttribute('data-' + store));
      });
    });

    btn.textContent = en ? 'FR' : 'ENG';
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  btn.addEventListener('click', function () {
    apply(document.documentElement.lang === 'en' ? 'fr' : 'en');
  });

  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  if (saved === 'en') apply('en');
})();