/* Digital Hall of Illusions — the spirit fox's model: APPSYCH_MUSEUM.fox
 *
 * Load after registry.js. Only the look and the fox's own motion (trot, sitting, tail, glow,
 * light motes) live here; following the character, catching up and warping are in script.js,
 * so a new model (step 7b, the white fox with several tails) replaces this file and nothing
 * else.
 *
 * APPSYCH_MUSEUM.fox.create(THREE, pal, opts) → {
 *   root      a THREE.Group, paws at its origin, facing −z; script.js places and turns it
 *   extras    objects that live in world space (the light motes); script.js adds them to the
 *             scene once. They read root's position and turn in update().
 *   update(dt, s)   once per frame, after root is placed: s = { speed (m/s), sit (0 standing to
 *             1 sitting), reduced (reduced motion: no motes, no glow pulse, no tail sway) }
 *   fade(a)   how visible it is, 0 to 1 (script.js fades it out and in when it blinks to you)
 * }
 * opts.glowTex: a soft round texture for the halo, the floor glow and the motes (kit.tex.glow).
 * Colours: the --art-fox-* group in style.css (pal.foxCore, foxRim, foxEye, foxGlow).
 *
 * Its light on the floor is faked: a soft glowing disc under it, not a light (a fifth real
 * light would recompile every shader and cost every pixel; plan, Implementation notes).
 *
 * This is Prototype v13's fox (an oval body, chest and head, cone snout and ears, stick legs and
 * a tail of five spheres), until step 7b.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !window.THREE) return;

  function create(THREE, pal, opts) {
    var V3 = THREE.Vector3;
    var glowTex = opts && opts.glowTex;
    var root = new THREE.Group(), body = new THREE.Group();
    root.name = 'fox';
    root.add(body);

    // glowing, slightly see-through, brighter toward its edges
    var mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: true,
      uniforms: { uCore: { value: pal.foxCore.clone() }, uRim: { value: pal.foxRim.clone() }, uA: { value: 1 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCore; uniform vec3 uRim; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(mix(uCore, uRim, f) * 1.1, (0.5 + 0.45 * f) * uA); }'
    });
    function part(geo, x, y, z, sx, sy, sz, parent) { var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); (parent || body).add(m); return m; }
    var S = new THREE.SphereGeometry(1, 16, 12);
    part(S, 0, 0.34, 0.02, 0.13, 0.12, 0.27);     // body
    part(S, 0, 0.38, -0.17, 0.12, 0.13, 0.13);    // chest
    var head = new THREE.Group(); head.position.set(0, 0.5, -0.27); body.add(head);
    part(S, 0, 0, 0, 0.1, 0.09, 0.1, head);
    var sn = part(new THREE.ConeGeometry(1, 1, 12), 0, -0.025, -0.11, 0.045, 0.13, 0.045, head); sn.rotation.x = -Math.PI / 2;
    [-1, 1].forEach(function (s) { var e = part(new THREE.ConeGeometry(1, 1, 10), s * 0.055, 0.1, 0.01, 0.035, 0.1, 0.022, head); e.rotation.z = -s * 0.25; });
    var eyeM = new THREE.MeshBasicMaterial({ color: pal.foxEye, transparent: true });
    [-1, 1].forEach(function (s) { var e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), eyeM); e.position.set(s * 0.045, 0.02, -0.085); head.add(e); });
    var legs = [];
    [[-0.07, -0.15], [0.07, -0.15], [-0.07, 0.17], [0.07, 0.17]].forEach(function (xz, i) {
      var g = new THREE.Group(); g.position.set(xz[0], 0.3, xz[1]); body.add(g);
      part(new THREE.CylinderGeometry(1, 1, 1, 8), 0, -0.15, 0, 0.022, 0.3, 0.022, g);
      legs.push({ g: g, ph: (i === 0 || i === 3) ? 0 : Math.PI, front: i < 2 });   // diagonal pairs
    });
    var tail = new THREE.Group(); tail.position.set(0, 0.38, 0.27); body.add(tail);
    [[0.05, 0.06], [0.08, 0.15], [0.095, 0.26], [0.085, 0.36], [0.055, 0.44]].forEach(function (rz) { part(S, 0, rz[1] * 0.25, rz[1], rz[0], rz[0], rz[0] * 1.3, tail); });

    // a soft halo, and a pale glow on the floor under it (instead of a light)
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: pal.foxGlow, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(1.6, 1.6, 1); halo.position.y = 0.38; root.add(halo);
    var poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: pal.foxGlow, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    var poolGeo = new THREE.PlaneGeometry(1.7, 1.7); poolGeo.rotateX(-Math.PI / 2);
    var pool = new THREE.Mesh(poolGeo, poolMat); pool.position.y = 0.03; pool.renderOrder = 1; root.add(pool);

    // light motes trailing behind (world space)
    var NM = 40, mpos = new Float32Array(NM * 3), mlife = new Float32Array(NM), mvel = [], i;
    for (i = 0; i < NM; i++) { mvel.push(new V3()); mpos[i * 3 + 1] = -999; }
    var mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
    var motesMat = new THREE.PointsMaterial({ map: glowTex, color: pal.foxRim, size: 0.09, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    var motes = new THREE.Points(mg, motesMat);
    motes.frustumCulled = false; motes.name = 'fox-motes';

    var phase = 0, t = 0, mi = 0, emitAcc = 0, alpha = 1, _t = new V3();
    function fade(a) {
      alpha = Math.max(0, Math.min(1, a));
      mat.uniforms.uA.value = alpha; eyeM.opacity = alpha; poolMat.opacity = 0.45 * alpha; motesMat.opacity = 0.8 * alpha;
    }
    function update(dt, s) {
      var speed = s.speed || 0, sitK = s.sit || 0, reduced = !!s.reduced;
      t += dt; phase += speed * dt / 0.75 * Math.PI * 2;
      var mv = Math.min(1, speed / 1.0);
      legs.forEach(function (L) { L.g.rotation.x = Math.sin(phase + L.ph) * 0.55 * mv; });
      body.position.y = Math.abs(Math.sin(phase)) * 0.025 * mv;
      body.rotation.x = 0.32 * sitK; body.position.z = 0.06 * sitK; body.position.y -= 0.07 * sitK;
      legs.forEach(function (L) { if (!L.front) L.g.rotation.x += 1.1 * sitK; else L.g.rotation.x -= 0.32 * sitK; });
      tail.rotation.y = reduced ? 0 : Math.sin(t * (2 + 3 * mv)) * (0.25 + 0.15 * (1 - mv));
      tail.rotation.x = -0.25 + 0.2 * mv - 0.5 * sitK;
      halo.material.opacity = (0.28 + (reduced ? 0 : 0.06 * Math.sin(t * 2.4))) * alpha;
      // motes
      emitAcc += dt * (reduced ? 0 : (6 + speed * 10));
      while (emitAcc > 1) {
        emitAcc -= 1; mi = (mi + 1) % NM;
        _t.set((Math.random() - 0.5) * 0.25, 0.2 + Math.random() * 0.3, 0.2 + Math.random() * 0.3).applyQuaternion(root.quaternion).add(root.position);
        mpos[mi * 3] = _t.x; mpos[mi * 3 + 1] = _t.y; mpos[mi * 3 + 2] = _t.z;
        mlife[mi] = 1.2; mvel[mi].set((Math.random() - 0.5) * 0.1, 0.12, (Math.random() - 0.5) * 0.1).applyQuaternion(root.quaternion);
      }
      for (var k = 0; k < NM; k++) {
        if (mlife[k] <= 0 || reduced) { mlife[k] = 0; mpos[k * 3 + 1] = -999; continue; }
        mlife[k] -= dt; mpos[k * 3] += mvel[k].x * dt; mpos[k * 3 + 1] += mvel[k].y * dt; mpos[k * 3 + 2] += mvel[k].z * dt;
      }
      mg.attributes.position.needsUpdate = true;
    }
    return { root: root, extras: [motes], update: update, fade: fade };
  }

  M.fox = { create: create };
})();
