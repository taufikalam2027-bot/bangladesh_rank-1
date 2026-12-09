(function startGame() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 600);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  window.BRO.Graphics.init(scene, renderer);
  window.BRO.Map.buildCore(scene);
  const player = window.BRO.Character.create(scene);
  const firstBus = window.BRO.Bus.create(scene, -4, 0, "hanif");

  const state = {
    scene, player, activeBus: firstBus, inBus: false,
    superSpeed: false, superJump: false, isNight: false,
    hasGun: false, ammo: 30, bullets: []
  };
  window.BRO.state = state;
  window.BRO.Cheats.init(state);

  const keys = {};
  let velY = 0;
  let onGround = true;

  function shoot() {
    if (!state.hasGun || state.inBus || state.ammo <= 0) return;
    state.ammo--;
    document.getElementById("ammo-label").textContent = `অস্ত্র: পিস্তল (${state.ammo})`;
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.12),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    b.position.copy(player.mesh.position).add(new THREE.Vector3(0, 1.5, 0));
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(player.mesh.quaternion);
    scene.add(b);
    state.bullets.push({ mesh: b, dir, life: 60 });
  }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === "f") {
      if (!state.inBus && player.mesh.position.distanceTo(state.activeBus.mesh.position) < 8) {
        state.inBus = true;
        player.mesh.visible = false;
      } else if (state.inBus) {
        state.inBus = false;
        player.mesh.visible = true;
        player.mesh.position.copy(state.activeBus.mesh.position).add(new THREE.Vector3(3.5, 0, 0));
      }
    }
    if (k === "h" && state.inBus) state.activeBus.playHorn();
    if (k === "l" && state.inBus) state.activeBus.toggleLights();
    if (k === " " && onGround && !state.inBus) {
      velY = state.superJump ? 0.35 : 0.18;
      onGround = false;
    }
    if (k === "1" || k === "2") {
      state.hasGun = k === "2";
      document.getElementById("slot-1").classList.toggle("active", !state.hasGun);
      document.getElementById("slot-2").classList.toggle("active", state.hasGun);
      document.getElementById("crosshair").style.display = state.hasGun ? "block" : "none";
      document.getElementById("ammo-label").textContent = state.hasGun ? `অস্ত্র: পিস্তল (${state.ammo})` : "অস্ত্র: খালি হাত";
    }
    if (k === "e") shoot();
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));
  window.addEventListener("mousedown", () => shoot());

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const mult = state.superSpeed ? 2.2 : 1;
    const target = state.inBus ? state.activeBus.mesh : player.mesh;

    let moving = false;
    const moveSpd = (state.inBus ? 0.52 : keys["shift"] ? 0.25 : 0.14) * mult;
    if (keys["w"] || keys["arrowup"]) { target.translateZ(-moveSpd); moving = true; }
    if (keys["s"] || keys["arrowdown"]) { target.translateZ(moveSpd * 0.6); moving = true; }
    if (keys["a"] || keys["arrowleft"]) {
      target.rotation.y += 0.04;
      if (state.inBus) state.activeBus.steering.rotation.z = 0.5;
    } else if (keys["d"] || keys["arrowright"]) {
      target.rotation.y -= 0.04;
      if (state.inBus) state.activeBus.steering.rotation.z = -0.5;
    } else if (state.inBus) {
      state.activeBus.steering.rotation.z *= 0.85;
    }

    if (state.inBus && moving) {
      state.activeBus.wheels.forEach((w) => (w.rotation.x -= 0.18));
    }

    if (!state.inBus && !onGround) {
      player.mesh.position.y += velY;
      velY -= 0.009;
      if (player.mesh.position.y <= 0) {
        player.mesh.position.y = 0;
        velY = 0;
        onGround = true;
      }
    }

    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.mesh.position.addScaledVector(b.dir, 1.4);
      b.life--;
      if (b.life <= 0) {
        scene.remove(b.mesh);
        state.bullets.splice(i, 1);
      }
    }

    player.update(dt, moving && !state.inBus, state.hasGun);

    const camOffset = new THREE.Vector3(0, state.inBus ? 6.5 : 3.2, state.inBus ? 15 : 6.8);
    camOffset.applyQuaternion(target.quaternion);
    camera.position.lerp(target.position.clone().add(camOffset), 0.12);
    camera.lookAt(target.position.clone().add(new THREE.Vector3(0, 1.8, 0)));

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
