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
    hasGun: false
  };
  window.BRO.state = state;
  window.BRO.Cheats.init(state);

  const keys = {};
  let velY = 0;
  let onGround = true;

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
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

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

    player.update(dt, moving && !state.inBus, false);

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
