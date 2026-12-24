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
  let trainHeadX = TRACK.startX - 150;
  let trainStopped = false;
  let stationDwell = 0;
  let stationApproachAnnounced = false;
  let stationArrivalAnnounced = false;
  let stationDepartureAnnounced = false;
  const TRAIN = Object.freeze({
    speed: 15,
    stationX: 145,
    dwellSeconds: 7,
    engineLength: 11.5,
    carriageLength: 8.2,
    carriageGap: 1.1
  });
  const TRAIN_TAIL_OFFSET = -(
    TRAIN.engineLength / 2 + TRAIN.carriageGap + TRAIN.carriageLength / 2 +
    (11 - 1) * (TRAIN.carriageLength + TRAIN.carriageGap) +
    TRAIN.carriageLength / 2
  );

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

  function buildTrack() {
    const ballast = material(0x68645b);
    const sleeperMat = material(0x51463a);
    const steel = material(0x777f83, { metalness: 0.82, roughness: 0.28 });
    const warningYellow = material(0xf0c52e);
    const ballastBed = new THREE.Mesh(new THREE.BoxGeometry(TRACK.length, 0.22, 5.2), ballast);
    ballastBed.position.set(0, 0.06, TRACK.centerZ);
    scene.add(ballastBed);

    // Individual sleepers make the line readable from the road and from above.
    const sleeperGeometry = new THREE.BoxGeometry(2.6, 0.16, 0.24);
    const sleeperCount = 500;
    const sleepers = new THREE.InstancedMesh(sleeperGeometry, sleeperMat, sleeperCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperCount; i++) {
      const x = TRACK.startX + (i / (sleeperCount - 1)) * TRACK.length;
      dummy.position.set(x, 0.22, TRACK.centerZ);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      sleepers.setMatrixAt(i, dummy.matrix);
    }
    sleepers.instanceMatrix.needsUpdate = true;
    scene.add(sleepers);

    [-TRACK.railSpacing / 2, TRACK.railSpacing / 2].forEach(zOffset => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(TRACK.length, 0.22, 0.16),
        steel
      );
      rail.position.set(0, 0.37, TRACK.centerZ + zOffset);
      rail.castShadow = true;
      scene.add(rail);
    });

    // Yellow/black road markings and textured-looking crossing panels.
    [-1, 1].forEach(side => {
      const panel = addBox(scene, 22, 0.12, 2.2, warningYellow, 0, 0.12, side * 2.0);
      panel.material = material(0xd6c9a2);
      for (let i = -9; i <= 9; i += 3) {
        const stripe = addBox(scene, 1.15, 0.025, 2.25, material(0x292b29), i, 0.19, side * 2.0);
        stripe.rotation.y = 0.0;
      }
    });

    // Low railway boundary markers at regular intervals.
    const markerMat = material(0xe8e4d8);
    for (let x = -480; x <= 480; x += 40) {
      [-4.2, 4.2].forEach(z => {
        addBox(scene, 0.16, 0.65, 0.16, markerMat, x, 0.38, z);
      });
    }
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

  function loadTrain() {
    if (trainConsist) return Promise.resolve(trainConsist);
    if (trainLoadPromise) return trainLoadPromise;
    if (!scene || !window.BRO.TrainEngine || !window.BRO.TrainCarriages) return Promise.resolve(null);

    trainLoadPromise = (async () => {
      const carriageModules = [
        window.BRO.TrainCarriage01.load(),
        window.BRO.TrainCarriage02.load(),
        window.BRO.TrainCarriage03.load(),
        window.BRO.TrainCarriage04.load(),
        window.BRO.TrainCarriage05.load(),
        window.BRO.TrainCarriage06.load(),
        window.BRO.TrainCarriage07.load(),
        window.BRO.TrainCarriage08.load(),
        window.BRO.TrainCarriage09.load(),
        window.BRO.TrainCarriage10.load(),
        window.BRO.TrainCarriage11.load()
      ];
      const [engine, ...carriages] = await Promise.all([
        window.BRO.TrainEngine.load(),
        ...carriageModules
      ]);

      const consist = new THREE.Group();
      consist.name = "BangladeshDieselTrain";
      engine.position.set(0, 0, 0);
      consist.add(engine);

      const firstCarX = -(
        TRAIN.engineLength / 2 + TRAIN.carriageGap + TRAIN.carriageLength / 2
      );
      carriages.forEach((carriage, index) => {
        carriage.position.set(
          firstCarX - index * (TRAIN.carriageLength + TRAIN.carriageGap),
          0,
          0
        );
        consist.add(carriage);
      });

      trainConsist = consist;
      trainHeadX = TRACK.startX - 150;
      consist.position.set(trainHeadX, 0, TRACK.centerZ);
      scene.add(consist);
      console.info("[Railway] Separate diesel engine and 11 carriages loaded on approach.");
      return consist;
    })().catch((error) => {
      trainLoadPromise = null;
      console.error("[Railway] Train GLB load failed:", error);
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
    }

    // Lower the crossing gates before the engine reaches the road. Keep them
    // down until the last carriage has cleared the crossing.
    const tailRearX = trainHeadX + TRAIN_TAIL_OFFSET;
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
    const totalLength = Math.abs(TRAIN_TAIL_OFFSET) + TRAIN.carriageLength / 2;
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
    buildTrack();
    buildCrossing();
    built = true;
    console.info("[Railway] 1 km railway and automatic crossing system ready.");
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
    const target = warningActive ? 1 : 0;
    const duration = 3.2;
    gateProgress += (target - gateProgress) * Math.min(1, dt / duration);
    if (Math.abs(target - gateProgress) < 0.002) gateProgress = target;

    // Gate arms rotate down smoothly across the road.
    // Arms lie across the road when closed (warning active) and lift vertically when open.\n    const angle = (1 - gateProgress) * (Math.PI / 2);
    gates.forEach(gate => {
      gate.pivot.rotation.z = gate.side < 0 ? -angle : -angle;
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
    ensureTrainLoaded: loadTrain,
    track: TRACK
  };
})();
