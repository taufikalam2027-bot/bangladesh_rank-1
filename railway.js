window.BRO = window.BRO || {};

/**
 * Railway Crossing System
 * Track runs east-west (X axis) for 1,000 world units and crosses the highway
 * at Z=0. Train assets can later follow getTrackPosition(progress).
 */
window.BRO.Railway = (() => {
  const TRACK = Object.freeze({
    length: 1000,
    startX: -500,
    endX: 500,
    centerZ: 0,
    railSpacing: 1.55,
    crossingHalfWidth: 11,
    trainSpeed: 22
  });

  let scene = null;
  let gates = [];
  let warningLamps = [];
  let bellTimer = 0;
  let warningActive = false;
  let gateProgress = 0;
  let audioContext = null;
  let bellOscillators = [];
  let built = false;
  let trainConsist = null;
  let trainLoadPromise = null;
  let trackRoot = null;
  let trackLoadPromise = null;
  let trainCarriagesAttached = 0;
  let engineOscillator = null;
  let engineFilter = null;
  let engineGain = null;
  let trainHeadX = TRACK.startX;
  let trainStopped = false;
  let trainWheelNodes = [];
  let stationDwell = 0;
  let stationApproachAnnounced = false;
  let stationArrivalAnnounced = false;
  let stationDepartureAnnounced = false;
  const TRAIN = Object.freeze({
    speed: 22,
    stationX: 145,
    dwellSeconds: 7,
    engineLength: 11.5,
    carriageLength: 8.2,
    carriageGap: 1.1
  });
  function getTrainTailOffset() {
    if (trainCarriagesAttached <= 0) return -TRAIN.engineLength / 2;
    const lastCarriageCenter = -(
      TRAIN.engineLength / 2 + TRAIN.carriageGap + TRAIN.carriageLength / 2 +
      (trainCarriagesAttached - 1) * (TRAIN.carriageLength + TRAIN.carriageGap)
    );
    return lastCarriageCenter - TRAIN.carriageLength / 2;
  }

  const material = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...extra });

  function addBox(parent, w, h, d, mat, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  async function loadTrack() {
    if (trackRoot) return trackRoot;
    if (trackLoadPromise) return trackLoadPromise;
    if (!scene || !window.BRO.VehicleModels) return null;

    const url = (window.BRO.CONFIG || {}).railLineModelUrl;
    if (!url) {
      console.error("[Railway] railLineModelUrl is missing.");
      return null;
    }

    trackLoadPromise = (async () => {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const gltf = await window.BRO.VehicleModels.parseAsset(bytes);
      window.BRO.VehicleModels.releaseModel(url);
      const template = gltf.scene;
      template.name = "RailLineSegmentPrototype";
      template.updateMatrixWorld(true);

      let bounds = new THREE.Box3().setFromObject(template);
      let size = bounds.getSize(new THREE.Vector3());
      // The supplied segment is already aligned along local X; rotate only if a future export changes axes.
      if (size.z > size.x) {
        template.rotation.y = Math.PI / 2;
        template.updateMatrixWorld(true);
        bounds = new THREE.Box3().setFromObject(template);
        size = bounds.getSize(new THREE.Vector3());
      }
      if (size.x < 0.001 || size.z < 0.001) {
        throw new Error("Rail segment has invalid dimensions.");
      }

      // Each source piece is about one metre long and 0.32 m wide.
      // Scale it to a five-metre track tile while preserving its proportions.
      const tileLength = 5;
      template.scale.multiplyScalar(tileLength / size.x);
      template.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(template);
      const center = bounds.getCenter(new THREE.Vector3());
      template.position.x -= center.x;
      template.position.y -= bounds.min.y;
      template.position.z -= center.z;

      template.traverse((object) => {
        if (!object.isMesh) return;
        object.castShadow = false;
        object.receiveShadow = false;
        object.frustumCulled = true;
      });

      const group = new THREE.Group();
      group.name = "HuggingFaceRailLineTrack";
      const count = Math.ceil(TRACK.length / tileLength);
      template.updateMatrixWorld(true);
      const sourceMeshes = [];
      template.traverse((object) => {
        if (object.isMesh && !object.isSkinnedMesh && object.geometry) sourceMeshes.push(object);
      });
      if (!sourceMeshes.length) throw new Error("Rail segment contains no static meshes.");
      // Keep all 200 track tiles while reducing repeated draw calls with GPU instancing.
      sourceMeshes.forEach((source, meshIndex) => {
        const instances = new THREE.InstancedMesh(source.geometry, source.material, count);
        instances.name = "RailLine_InstancedPart_" + meshIndex;
        instances.castShadow = false;
        instances.receiveShadow = false;
        instances.frustumCulled = true;
        for (let index = 0; index < count; index++) {
          const tileX = TRACK.startX + tileLength / 2 + index * tileLength;
          const tileTransform = new THREE.Matrix4().makeTranslation(tileX, 0, TRACK.centerZ);
          instances.setMatrixAt(index, tileTransform.multiply(source.matrixWorld));
        }
        instances.instanceMatrix.needsUpdate = true;
        instances.computeBoundingSphere();
        group.add(instances);
      });
      scene.add(group);
      trackRoot = group;
      console.info("[Railway] Repeated Hugging Face rail-line sections placed:", count);
      return trackRoot;
    })().catch((error) => {
      trackLoadPromise = null;
      console.error("[Railway] Rail-line GLB failed to load:", error);
      return null;
    });

    return trackLoadPromise;
  }

  function createGate(z, side) {
    const group = new THREE.Group();
    group.position.set(-10.2, 0.35, z);
    scene.add(group);
    const postMat = material(0xf1eee2);
    const red = material(0xe51f2a, { emissive: 0x5b0000 });
    const white = material(0xf5f2e9);
    addBox(group, 0.45, 1.9, 0.45, postMat, 0, 0.85, 0);
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.65, 0);
    group.add(pivot);
    const arm = addBox(pivot, 18.5, 0.16, 0.18, white, 9.25, 0, 0);
    for (let x = 1.2; x < 18.5; x += 2.4) {
      addBox(pivot, 1.15, 0.17, 0.2, red, x, 0, 0);
    }
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), red);
    tip.position.set(18.5, 0, 0);
    pivot.add(tip);
    gates.push({ pivot, side, z, arm });
    return group;
  }

  function createSignal(z) {
    const pole = new THREE.Group();
    pole.position.set(11.6, 0, z);
    scene.add(pole);
    const poleMat = material(0x343a3b, { metalness: 0.45 });
    const housingMat = material(0x202526);
    addBox(pole, 0.2, 3.1, 0.2, poleMat, 0, 1.55, 0);
    addBox(pole, 0.75, 1.35, 0.42, housingMat, 0, 2.7, 0);
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0x4b0808, emissive: 0x170000, roughness: 0.35
    });
    [-0.32, 0.32].forEach(x => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), lampMat.clone());
      lamp.position.set(x, 2.83, 0.24);
      pole.add(lamp);
      warningLamps.push(lamp);
    });
    const hood = addBox(pole, 1.0, 0.12, 0.56, material(0x181d1e), 0, 3.42, 0.05);
    return pole;
  }

  function buildCrossing() {
    // Two road-side gates and warning signals, placed on both approaches.
    createGate(-13, -1);
    createGate(13, 1);
    createSignal(-15);
    createSignal(15);
    // Advance warning boards on both sides of the road.
    [-1, 1].forEach(side => {
      const x = side * 16.5;
      addBox(scene, 0.18, 2.4, 0.18, material(0x555b5a), x, 1.2, -24);
      addBox(scene, 2.1, 1.0, 0.16, material(0xf0c52e), x, 2.35, -24);
      addBox(scene, 1.75, 0.68, 0.08, material(0x202526), x, 2.35, -23.88);
    });
  }

  function ensureAudio() {
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      audioContext = new AudioCtor();
    }
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    return true;
  }

  function playBell() {
    if (!ensureAudio() || !audioContext) return;
    const now = audioContext.currentTime;
    // Two alternating metallic bell tones, short and non-intrusive.
    [0, 0.34].forEach((offset, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(i === 0 ? 880 : 660, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.12, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.28);
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.3);
    });
  }

  function startEngineSound() {
    if (engineOscillator || !ensureAudio() || !audioContext) return;
    engineOscillator = audioContext.createOscillator();
    engineFilter = audioContext.createBiquadFilter();
    engineGain = audioContext.createGain();
    engineOscillator.type = "sawtooth";
    engineOscillator.frequency.value = 52;
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 155;
    engineGain.gain.value = 0.0001;
    engineOscillator.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(audioContext.destination);
    engineOscillator.start();
  }

  function updateEngineSound() {
    if (!trainConsist) return;
    if (!engineOscillator) startEngineSound();
    if (!engineGain || !audioContext || audioContext.state !== "running") return;
    const volume = trainStopped ? 0.004 : 0.018;
    engineGain.gain.setTargetAtTime(volume, audioContext.currentTime, 0.55);
  }

  async function loadTrain() {
    if (trainConsist && trainCarriagesAttached >= 11) return Promise.resolve(trainConsist);
    if (trainLoadPromise) return trainLoadPromise;
    if (!scene || !window.BRO.TrainEngine || !window.BRO.TrainCarriages) return Promise.resolve(null);

    trainLoadPromise = (async () => {
      const engine = await window.BRO.TrainEngine.load();
      const consist = new THREE.Group();
      consist.name = "BangladeshDieselTrain";
      engine.position.set(0, 0, 0);
      consist.add(engine);

      trainWheelNodes = [];
      engine.traverse((object) => {
        if (object.isMesh && /wheel|tyre|tire/i.test(object.name || "")) trainWheelNodes.push(object);
      });
      trainConsist = consist;
      trainCarriagesAttached = 0;
      trainHeadX = TRACK.startX + 300;
      trainStopped = false;
      stationApproachAnnounced = false;
      stationArrivalAnnounced = false;
      stationDepartureAnnounced = false;
      consist.position.set(trainHeadX, 0, TRACK.centerZ);
      scene.add(consist);
      console.info("[Railway] Diesel engine entered first; carriages will couple in sequence.");

      const firstCarX = -(
        TRAIN.engineLength / 2 + TRAIN.carriageGap + TRAIN.carriageLength / 2
      );
      const carriageFleet = await window.BRO.TrainCarriages.createFleet(
        11, firstCarX, TRAIN.carriageLength + TRAIN.carriageGap
      );
      consist.add(carriageFleet);
      trainCarriagesAttached = 11;
      console.info("[Railway] All 11 carriages instanced and coupled.");
      return consist;
    })().catch((error) => {
      console.error("[Railway] Train GLB load failed:", error);
      if (trainConsist) scene.remove(trainConsist);
      trainConsist = null;
      trainWheelNodes = [];
      trainCarriagesAttached = 0;
      trainLoadPromise = null;
      return null;
    });

    return trainLoadPromise;
  }

  function updateTrain(dt) {
    if (!trainConsist) return;

    if (trainStopped) {
      stationDwell -= dt;
      if (stationDwell <= 0) {
        trainStopped = false;
        stationDepartureAnnounced = true;
        if (window.BRO.Station) {
          window.BRO.Station.trainDeparting();
          window.BRO.Station.engineWhistle();
        }
      }
    } else {
      trainHeadX += TRAIN.speed * dt;
      trainConsist.position.x = trainHeadX;
      trainWheelNodes.forEach((wheel) => { wheel.rotation.z += (TRAIN.speed * dt) / 0.48; });
    }

    // Lower the crossing gates before the engine reaches the road. Keep them
    // down until the last carriage has cleared the crossing.
    const tailRearX = trainHeadX + getTrainTailOffset();
    setTrainApproaching(trainHeadX >= -75 && tailRearX <= TRACK.crossingHalfWidth + 3);

    if (!stationApproachAnnounced && trainHeadX >= TRAIN.stationX - 60) {
      stationApproachAnnounced = true;
      if (window.BRO.Station) window.BRO.Station.trainApproaching();
    }

    if (!stationArrivalAnnounced && trainHeadX >= TRAIN.stationX) {
      trainHeadX = TRAIN.stationX;
      trainConsist.position.x = trainHeadX;
      trainStopped = true;
      stationDwell = TRAIN.dwellSeconds;
      stationArrivalAnnounced = true;
      if (window.BRO.Station) window.BRO.Station.trainArrived();
      setTrainApproaching(false);
    }

    // Loop only after the rear of the complete train has left the track.
    const totalLength = Math.abs(getTrainTailOffset());
    if (!trainStopped && trainHeadX > TRACK.endX + totalLength + 10) {
      trainHeadX = TRACK.startX - totalLength - 10;
      trainConsist.position.x = trainHeadX;
      stationApproachAnnounced = false;
      stationArrivalAnnounced = false;
      stationDepartureAnnounced = false;
      setTrainApproaching(false);
    }
  }

  function build(targetScene) {
    if (built || !targetScene) return;
    scene = targetScene;
    // Browsers block audio until the player interacts; unlock the crossing bell on first input.
    const unlockAudio = () => { ensureAudio(); };
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
    buildCrossing();
    built = true;
    console.info("[Railway] Automatic crossing, warning lamps and barrier system ready.");
  }

  function setTrainApproaching(active) {
    const next = Boolean(active);
    if (next === warningActive) return;
    warningActive = next;
    if (warningActive) {
      // Start the warning system only on the approach transition, not each frame.
      ensureAudio();
      bellTimer = 0;
    } else {
      bellTimer = 0;
    }
  }

  function update(deltaSeconds = 1 / 60) {
    if (!built) return;
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    updateTrain(dt);
    updateEngineSound();
    // Move the barrier linearly so it is fully down before the locomotive reaches the road.
    const gateStep = dt / 3.2;
    gateProgress = warningActive
      ? Math.min(1, gateProgress + gateStep)
      : Math.max(0, gateProgress - gateStep);

    // Progress 0 is open/raised; progress 1 is closed across the road.
    const angle = (1 - gateProgress) * (Math.PI / 2);
    gates.forEach(gate => {
      gate.pivot.rotation.z = angle;
    });

    // Alternating red lamps flash only while the train warning is active.
    const flash = warningActive && Math.floor(performance.now() / 430) % 2 === 0;
    warningLamps.forEach((lamp, index) => {
      lamp.material.emissive.setHex(flash && index % 2 === 0 ? 0xff1010 : (flash ? 0x9c0808 : 0x170000));
      lamp.material.color.setHex(flash ? 0xffdddd : 0x4b0808);
    });

    if (warningActive) {
      bellTimer -= dt;
      if (bellTimer <= 0) {
        playBell();
        bellTimer = 1.15;
      }
    } else {
      bellTimer = 0;
    }
  }

  function getTrackPosition(progress) {
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    return new THREE.Vector3(
      THREE.MathUtils.lerp(TRACK.startX, TRACK.endX, t),
      0,
      TRACK.centerZ
    );
  }

  return {
    build,
    update,
    setTrainApproaching,
    getTrackPosition,
    ensureTrackLoaded: loadTrack,
    getAudioContext: () => { ensureAudio(); return audioContext; },
    ensureTrainLoaded: loadTrain,
    track: TRACK
  };
})();
