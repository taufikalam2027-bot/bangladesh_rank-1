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
    scene, player, activeBus: firstBus, truck: null,
    inBus: false, inTruck: false,
    superSpeed: false, superJump: false, isNight: false,
    busSpeed: 0, truckSpeed: 0,
    steeringInput: 0, truckSteeringInput: 0,
  };
  window.BRO.state = state;
  window.BRO.Cheats.init(state);

  if (window.BRO.VehicleModels) {
    window.BRO.VehicleModels.loadBus(firstBus);
    window.BRO.VehicleModels.loadTruck(scene, 18, -26).then((truckMesh) => {
      if (truckMesh) {
        state.truck = { mesh: truckMesh, wheels: [], steering: null };
        console.info("Truck is ready. Walk near it and press F to drive.");
      }
    });
  }

  const keys = {};
  let velY = 0;
  let onGround = true;

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === "f") {
      if (state.inBus) {
        state.inBus = false;
        player.mesh.visible = true;
        player.mesh.position.copy(state.activeBus.mesh.position).add(new THREE.Vector3(3.5, 0, 0));
      } else if (state.inTruck) {
        state.inTruck = false;
        player.mesh.visible = true;
        player.mesh.position.copy(state.truck.mesh.position).add(new THREE.Vector3(4.2, 0, 0));
        state.truckSpeed = 0;
      } else if (player.mesh.position.distanceTo(state.activeBus.mesh.position) < 8) {
        state.inBus = true;
        player.mesh.visible = false;
      } else if (state.truck && player.mesh.position.distanceTo(state.truck.mesh.position) < 9) {
        state.inTruck = true;
        player.mesh.visible = false;
      }
    }

    if (k === "h" && state.inBus) state.activeBus.playHorn();
    if (k === "l" && state.inBus) state.activeBus.toggleLights();
    if (k === " " && onGround && !state.inBus && !state.inTruck) {
      velY = state.superJump ? 0.35 : 0.18;
      onGround = false;
    }
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const mult = state.superSpeed ? 2.2 : 1;
    const driving = state.inBus || state.inTruck;
    const vehicle = state.inTruck ? state.truck : state.activeBus;
    const target = driving ? vehicle.mesh : player.mesh;
    let moving = false;

    if (driving) {
      const isTruck = state.inTruck;
      const speedKey = isTruck ? "truckSpeed" : "busSpeed";
      const steerKey = isTruck ? "truckSteeringInput" : "steeringInput";
      const maxForward = isTruck ? 24 : (state.superSpeed ? 27 : 18);
      const forward = keys["w"] || keys["arrowup"];
      const reverse = keys["s"] || keys["arrowdown"];
      const braking = keys[" "] || keys["b"];

      if (braking) {
        state[speedKey] *= Math.max(0, 1 - 5.5 * dt);
      } else if (forward) {
        state[speedKey] = Math.min(maxForward, state[speedKey] + (isTruck ? 6.0 : 5.2) * dt);
      } else if (reverse) {
        state[speedKey] = Math.max(isTruck ? -8 : -6, state[speedKey] - 3.2 * dt);
      } else {
        state[speedKey] *= Math.max(0, 1 - (isTruck ? 0.62 : 0.72) * dt);
        if (Math.abs(state[speedKey]) < 0.04) state[speedKey] = 0;
      }

      const left = keys["a"] || keys["arrowleft"];
      const right = keys["d"] || keys["arrowright"];
      state[steerKey] = left ? 1 : right ? -1 : state[steerKey] * Math.max(0, 1 - 5 * dt);
      const speedFactor = 0.35 + Math.min(Math.abs(state[speedKey]) / maxForward, 1) * 0.65;
      target.rotation.y += state[steerKey] * (isTruck ? 0.78 : 0.92) * speedFactor * dt * (state[speedKey] < -0.2 ? -1 : 1);

      if (vehicle.steering) vehicle.steering.rotation.z = state[steerKey] * 0.48;
      target.translateZ(-state[speedKey] * dt);
      moving = Math.abs(state[speedKey]) > 0.15;

      // The imported truck currently has one combined mesh, so independent wheel
      // rotation will become available after the model is exported with wheel parts.
      if (!isTruck && vehicle.wheels) {
        vehicle.wheels.forEach((w) => (w.rotation.x -= state[speedKey] * dt / 0.55));
      }
    } else {
      const walkSpeed = (keys["shift"] ? 8.0 : 4.5) * mult;
      if (keys["w"] || keys["arrowup"]) { target.translateZ(-walkSpeed * dt); moving = true; }
      if (keys["s"] || keys["arrowdown"]) { target.translateZ(walkSpeed * 0.65 * dt); moving = true; }
      if (keys["a"] || keys["arrowleft"]) target.rotation.y += 1.8 * dt;
      if (keys["d"] || keys["arrowright"]) target.rotation.y -= 1.8 * dt;
    }

    if (!driving && !onGround) {
      player.mesh.position.y += velY;
      velY -= 0.009;
      if (player.mesh.position.y <= 0) {
        player.mesh.position.y = 0;
        velY = 0;
        onGround = true;
      }
    }

    player.update(dt, moving && !driving, false);

    const camOffset = new THREE.Vector3(
      0,
      state.inBus ? 6.5 : state.inTruck ? 5.8 : 3.2,
      state.inBus ? 15 : state.inTruck ? 13.5 : 6.8
    );
    camOffset.applyQuaternion(target.quaternion);
    camera.position.lerp(target.position.clone().add(camOffset), 0.12);
    camera.lookAt(target.position.clone().add(new THREE.Vector3(0, 1.8, 0)));

    if (driving) {
      let speedReadout = document.getElementById("bro-speed-readout");
      if (!speedReadout) {
        speedReadout = document.createElement("div");
        speedReadout.id = "bro-speed-readout";
        speedReadout.style.cssText = "position:fixed;left:20px;top:18px;z-index:12;padding:10px 14px;border-radius:9px;background:rgba(8,14,20,.72);border-left:3px solid #e6e1c5;color:#fff;font:600 14px Segoe UI,sans-serif;letter-spacing:.4px;pointer-events:none";
        document.body.appendChild(speedReadout);
      }
      const speed = state.inTruck ? state.truckSpeed : state.busSpeed;
      speedReadout.textContent = (state.inTruck ? "TRUCK • " : "BUS • ") + Math.round(Math.abs(speed) * 3.6) + " km/h";
    } else {
      const speedReadout = document.getElementById("bro-speed-readout");
      if (speedReadout) speedReadout.remove();
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
