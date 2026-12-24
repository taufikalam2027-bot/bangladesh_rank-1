(function startGame() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 600);
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  // Keep fill-rate and memory use modest on integrated graphics and laptops.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  // Touch/mouse drag rotates the third-person camera around the active player or vehicle.
  let cameraOrbitYaw = 0;
  let cameraOrbitPitch = 0.38;
  let cameraDistance = 7.5;
  let activeCameraPointer = null;
  let lastCameraPointerX = 0;
  let lastCameraPointerY = 0;
  renderer.domElement.style.touchAction = "none";
  renderer.domElement.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    activeCameraPointer = event.pointerId;
    lastCameraPointerX = event.clientX;
    lastCameraPointerY = event.clientY;
    try { renderer.domElement.setPointerCapture(event.pointerId); } catch (_) {}
  });
  renderer.domElement.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activeCameraPointer) return;
    const dx = event.clientX - lastCameraPointerX;
    const dy = event.clientY - lastCameraPointerY;
    lastCameraPointerX = event.clientX;
    lastCameraPointerY = event.clientY;
    cameraOrbitYaw -= dx * 0.006;
    cameraOrbitPitch = THREE.MathUtils.clamp(cameraOrbitPitch + dy * 0.004, 0.12, 1.18);
  });
  const stopCameraDrag = (event) => {
    if (event.pointerId !== activeCameraPointer) return;
    activeCameraPointer = null;
  };
  renderer.domElement.addEventListener("pointerup", stopCameraDrag);
  renderer.domElement.addEventListener("pointercancel", stopCameraDrag);
  renderer.domElement.addEventListener("wheel", (event) => {
    cameraDistance = THREE.MathUtils.clamp(cameraDistance + event.deltaY * 0.006, 5.5, 18);
    event.preventDefault();
  }, { passive: false });

  window.BRO.Graphics.init(scene, renderer);
  window.BRO.Map.buildCore(scene);
  const player = window.BRO.Character.create(scene);
  const firstBus = window.BRO.Bus.create(scene, -5.2, -42, "hanif");

  const state = {
    scene, player, activeBus: firstBus, truck: null, currentTrafficTruck: null,
    inBus: false, inTruck: false, inTrafficTruck: false, inTrafficBus: false,
    currentTrafficBus: null,
    superSpeed: false, superJump: false, isNight: false,
    busSpeed: 0, truckSpeed: 0,
    steeringInput: 0, truckSteeringInput: 0,
    health: 100, isFallen: false, fallTimer: 0, lastDamageAt: -Infinity,
  };
  window.BRO.state = state;
  window.BRO.Cheats.init(state);

  // Large vehicle GLBs are loaded by the proximity manager after the world is visible.

  const keys = {};
  let velY = 0;
  let onGround = true;
  let groundY = 0;
  const groundRay = new THREE.Raycaster();
  const groundDown = new THREE.Vector3(0, -1, 0);
  const walkableSurfaces = [];
  const MAX_STEP_UP = 0.25;
  const MAX_STEP_DOWN = 1.25;
  let lastSurfaceRefresh = 0;

  // Refresh while the world is running: station platforms, trainside assets and
  // asynchronously loaded GLBs are added after the initial scene build.
  function refreshWalkableSurfaces(force = false) {
    const now = performance.now();
    if (!force && now - lastSurfaceRefresh < 250) return;
    walkableSurfaces.length = 0;
    scene.traverse((obj) => {
      if (obj.isMesh && obj.userData && obj.userData.walkable) walkableSurfaces.push(obj);
    });
    lastSurfaceRefresh = now;
  }

  function sampleGround(x, z, fromY, maxAbove = MAX_STEP_UP, maxBelow = MAX_STEP_DOWN) {
    refreshWalkableSurfaces();
    groundRay.set(new THREE.Vector3(x, Math.max(fromY + 5, 8), z), groundDown);
    groundRay.far = 55;
    const hits = groundRay.intersectObjects(walkableSurfaces, false);
    let highest = null;
    for (const hit of hits) {
      const y = hit.point.y;
      if (y > fromY + maxAbove || y < fromY - maxBelow) continue;
      if (highest === null || y > highest) highest = y;
    }
    return highest;
  }
  const buildingColliders = [];
  const buildingRay = new THREE.Raycaster();
  let lastBuildingRefresh = 0;
  function refreshBuildingColliders() {
    const now = performance.now();
    if (now - lastBuildingRefresh < 250) return;
    buildingColliders.length = 0;
    const center = new THREE.Vector3();
    const worldScale = new THREE.Vector3();
    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.userData || !obj.userData.broSolid || !obj.geometry) return;
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      const sphere = obj.geometry.boundingSphere;
      if (!sphere) return;
      obj.getWorldScale(worldScale);
      center.copy(sphere.center);
      obj.localToWorld(center);
      buildingColliders.push({
        object: obj,
        x: center.x,
        y: center.y,
        z: center.z,
        radius: sphere.radius * Math.max(Math.abs(worldScale.x), Math.abs(worldScale.y), Math.abs(worldScale.z))
      });
    });
    lastBuildingRefresh = now;
  }
  function movementBlocked(position, dx, dz) {
    const distance = Math.hypot(dx, dz);
    if (distance < 0.0001) return false;
    refreshBuildingColliders();
    const direction = new THREE.Vector3(dx / distance, 0, dz / distance);
    const far = Math.max(0.55, distance + 0.38);
    // Broad-phase by cached world bounding spheres before detailed ray tests.
    const reach = far + 0.5;
    const candidates = [];
    for (const item of buildingColliders) {
      const ox = item.x - position.x;
      const oz = item.z - position.z;
      const range = item.radius + reach;
      if (ox * ox + oz * oz <= range * range) candidates.push(item.object);
    }
    if (!candidates.length) return false;
    // Cast at shin and torso height so raised platform edges cannot be walked through.
    for (const height of [0.34, 1.18]) {
      const origin = position.clone();
      origin.y += height;
      buildingRay.set(origin, direction);
      buildingRay.near = 0;
      buildingRay.far = far;
      if (buildingRay.intersectObjects(candidates, false).length) return true;
    }
    return false;
  }
  const initialGround = sampleGround(player.mesh.position.x, player.mesh.position.z, 0);
  if (initialGround !== null) { groundY = initialGround; player.mesh.position.y = groundY; }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === "f") {
      if (state.inBus) {
        state.inBus = false;
        player.mesh.visible = true;
        player.mesh.position.copy(state.activeBus.mesh.position).add(new THREE.Vector3(3.5, 0, 0));
      } else if (state.inTruck || state.inTrafficTruck || state.inTrafficBus) {
        const leavingVehicle = state.inTrafficBus ? state.currentTrafficBus :
          state.inTrafficTruck ? state.currentTrafficTruck : state.truck;
        state.inTruck = false;
        state.inTrafficTruck = false;
        state.inTrafficBus = false;
        state.currentTrafficTruck = null;
        state.currentTrafficBus = null;
        player.mesh.visible = true;
        if (leavingVehicle) player.mesh.position.copy(leavingVehicle.mesh.position).add(new THREE.Vector3(4.2, 0, 0));
        state.truckSpeed = 0;
        state.busSpeed = 0;
      } else if (player.mesh.position.distanceTo(state.activeBus.mesh.position) < 8) {
        state.inBus = true;
        player.mesh.visible = false;
      } else if (state.truck && player.mesh.position.distanceTo(state.truck.mesh.position) < 9) {
        state.inTruck = true;
        player.mesh.visible = false;
      } else if (window.BRO.Traffic1) {
        const nearby = window.BRO.Traffic1.findNearby(player.mesh.position, 8);
        if (nearby) {
          player.mesh.visible = false;
          if (nearby.kind === "bus") {
            state.inTrafficBus = true;
            state.currentTrafficBus = nearby;
            state.busSpeed = 0;
          } else {
            state.inTrafficTruck = true;
            state.currentTrafficTruck = nearby;
            state.truckSpeed = 0;
          }
        }
      }
    }

    if (k === "e" && window.BRO.BuildingInteraction) {
      window.BRO.BuildingInteraction.toggleNearestDoor(player.mesh.position);
    }

    if (k === "h" && state.inBus) state.activeBus.playHorn();
    if (k === "l" && state.inBus) state.activeBus.toggleLights();
    if (k === " " && onGround && !state.inBus && !state.inTruck && !state.inTrafficTruck && !state.inTrafficBus && !state.isFallen) {
      velY = state.superJump ? 0.35 : 0.18;
      onGround = false;
    }
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  const clock = new THREE.Clock();
  let lastHudUpdate = 0;
  let lastSpeedHudUpdate = 0;
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const mult = state.superSpeed ? 2.2 : 1;
    const driving = state.inBus || state.inTruck || state.inTrafficTruck || state.inTrafficBus;
    const isAnyTruck = state.inTruck || state.inTrafficTruck;
    const vehicle = state.inTrafficTruck ? state.currentTrafficTruck : state.inTrafficBus ? state.currentTrafficBus : state.inTruck ? state.truck : state.activeBus;
    const target = driving ? vehicle.mesh : player.mesh;
    let moving = false;

    if (driving) {
      const isTruck = isAnyTruck;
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

      // The imported truck is a combined mesh; wheel animation needs separate wheel parts.
      if (!isTruck) {
        const rollingWheels = [...(vehicle.wheels || []), ...(vehicle.importedWheels || [])];
        rollingWheels.forEach((wheel) => { wheel.rotation.x -= state[speedKey] * dt / 0.55; });
      }
    } else if (!state.isFallen) {
      const walkSpeed = (keys["shift"] ? 10.0 : 6.0) * mult;
      const oldX = player.mesh.position.x;
      const oldZ = player.mesh.position.z;
      // Arrow-key direction is corrected for the imported player model's facing:
      // Up moves forward; Down moves backward.
      if (keys["w"] || keys["arrowup"]) { target.translateZ(walkSpeed * dt); moving = true; }
      if (keys["s"] || keys["arrowdown"]) { target.translateZ(-walkSpeed * 0.65 * dt); moving = true; }
      if (keys["a"] || keys["arrowleft"]) target.rotation.y += 1.8 * dt;
      if (keys["d"] || keys["arrowright"]) target.rotation.y -= 1.8 * dt;
      if (onGround && moving) {
        const dx = player.mesh.position.x - oldX;
        const dz = player.mesh.position.z - oldZ;
        if (movementBlocked(new THREE.Vector3(oldX, player.mesh.position.y, oldZ), dx, dz)) {
          player.mesh.position.x = oldX;
          player.mesh.position.z = oldZ;
          moving = false;
        }
        const nextY = sampleGround(player.mesh.position.x, player.mesh.position.z, groundY, MAX_STEP_UP, 8);
        if (nextY === null || nextY - groundY > MAX_STEP_UP) {
          player.mesh.position.x = oldX;
          player.mesh.position.z = oldZ;
        } else if (nextY - groundY < -MAX_STEP_DOWN) {
          onGround = false;
          velY = 0;
        } else {
          groundY = nextY;
          player.mesh.position.y = groundY;
        }
      }
    }

    if (!driving && !onGround) {
      player.mesh.position.y += velY * dt * 60;
      velY -= 0.009 * dt * 60;
      const landingY = sampleGround(player.mesh.position.x, player.mesh.position.z, player.mesh.position.y, 0.2, 55);
      if (landingY !== null && velY <= 0 && player.mesh.position.y <= landingY) {
        groundY = landingY;
        player.mesh.position.y = groundY;
        velY = 0;
        onGround = true;
      }
    } else if (!driving && onGround && !state.isFallen) {
      const supportY = sampleGround(player.mesh.position.x, player.mesh.position.z, groundY);
      if (supportY !== null && Math.abs(supportY - groundY) <= MAX_STEP_UP) {
        groundY = supportY;
        player.mesh.position.y = groundY;
      }
    }

    // Detect a pedestrian hit using each vehicle's actual footprint.
    if (!driving && !state.isFallen && window.BRO.Traffic1 && performance.now() - state.lastDamageAt > 2600) {
      const traffic = [...window.BRO.Traffic1.vehicles, ...window.BRO.Traffic1.trucks];
      const hitVehicle = traffic.find(v => {
        const local = player.mesh.position.clone().sub(v.mesh.position);
        local.applyAxisAngle(new THREE.Vector3(0, 1, 0), -v.mesh.rotation.y);
        const halfWidth = v.kind === "cng" ? 1.0 : 1.55;
        const halfLength = v.kind === "cng" ? 1.55 : v.kind === "police-pickup" ? 2.7 : 3.8;
        return Math.abs(local.x) < halfWidth + 0.48 && Math.abs(local.z) < halfLength + 0.55;
      });
      if (hitVehicle) {
        state.health = Math.max(0, state.health - 10);
        state.isFallen = true;
        state.fallTimer = 1.35;
        state.lastDamageAt = performance.now();
        const push = player.mesh.position.x < hitVehicle.mesh.position.x ? -1 : 1;
        player.mesh.position.x += push * 1.25;
        player.mesh.rotation.z = push * 1.12;
        player.mesh.rotation.x = -0.12;
        player.mesh.position.y = groundY + 0.16;
        velY = 0;
        onGround = true;
      }
    }
    if (state.isFallen) {
      state.fallTimer -= dt;
      if (state.fallTimer <= 0) {
        state.isFallen = false;
        player.mesh.rotation.z = 0;
        player.mesh.rotation.x = 0;
        player.mesh.position.y = groundY;
      }
    } else if (performance.now() - state.lastDamageAt > 2200 && state.health < 100) {
      state.health = Math.min(100, state.health + 7 * dt);
    }
    const hudNow = performance.now();
    let healthHud = document.getElementById("bro-health-readout");
    if (!healthHud) {
      healthHud = document.createElement("div");
      healthHud.id = "bro-health-readout";
      healthHud.style.cssText = "position:fixed;right:20px;top:92px;z-index:12;padding:9px 13px;border-radius:9px;background:rgba(8,14,20,.76);border-left:3px solid #dc6262;color:#fff;font:600 14px Segoe UI,sans-serif;pointer-events:none";
      document.body.appendChild(healthHud);
    }
    if (hudNow - lastHudUpdate > 150) {
      healthHud.textContent = "HEALTH • " + Math.round(state.health) + "%";
      lastHudUpdate = hudNow;
    }
    if (window.BRO.BuildingInteraction) {
      window.BRO.BuildingInteraction.update(player.mesh.position);
    }
    if (!state.isFallen) player.update(dt, moving && !driving, Boolean(keys["shift"]));

    const drivingCamera = state.inBus || state.inTruck || state.inTrafficTruck || state.inTrafficBus;
    const orbitDistance = cameraDistance + (drivingCamera ? 6.2 : 0);
    const orbitYaw = target.rotation.y + cameraOrbitYaw;
    const horizontalDistance = Math.cos(cameraOrbitPitch) * orbitDistance;
    const camOffset = new THREE.Vector3(
      Math.sin(orbitYaw) * horizontalDistance,
      Math.sin(cameraOrbitPitch) * orbitDistance,
      Math.cos(orbitYaw) * horizontalDistance
    );
    camera.position.lerp(target.position.clone().add(camOffset), 0.12);
    camera.lookAt(target.position.clone().add(new THREE.Vector3(0, drivingCamera ? 2.4 : 1.55, 0)));

    if (driving) {
      let speedReadout = document.getElementById("bro-speed-readout");
      if (!speedReadout) {
        speedReadout = document.createElement("div");
        speedReadout.id = "bro-speed-readout";
        speedReadout.style.cssText = "position:fixed;left:20px;top:18px;z-index:12;padding:10px 14px;border-radius:9px;background:rgba(8,14,20,.72);border-left:3px solid #e6e1c5;color:#fff;font:600 14px Segoe UI,sans-serif;letter-spacing:.4px;pointer-events:none";
        document.body.appendChild(speedReadout);
      }
      const speed = isAnyTruck ? state.truckSpeed : state.busSpeed;
      if (hudNow - lastSpeedHudUpdate > 150) {
        speedReadout.textContent = (isAnyTruck ? "TRUCK • " : "BUS • ") + Math.round(Math.abs(speed) * 3.6) + " km/h";
        lastSpeedHudUpdate = hudNow;
      }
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
