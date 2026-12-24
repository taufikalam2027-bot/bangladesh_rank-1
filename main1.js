(() => {
  const initializeWorldSystems = () => {
  const state = window.BRO && window.BRO.state;
  if (!state) return;

  window.BRO.Character1.enhance(state.player);
  window.BRO.Graphics1.initRain(state.scene);
  window.BRO.Map2.buildWorldExpansion(state.scene);
  window.BRO.Traffic1.init(state.scene);
  if (window.BRO.PedestrianNPCs) window.BRO.PedestrianNPCs.init(state.scene);
  if (window.BRO.Railway) window.BRO.Railway.build(state.scene);
  if (window.BRO.Station) window.BRO.Station.build(state.scene);
  window.BRO.Cheats1.init(state);

  // Spawn-area GLB models. These are queued during the intro so they can
  // become visible behind the slideshow before gameplay is revealed.
  const houseSites = [
    {
      key: "ColorfulHouse", x: 18, z: -12,
      load: async () => {
        const root = await window.BRO.ColorfulHouse.load(state.scene, 18, -12);
        if (root) window.BRO.HouseModelUtils.cloneMany(state.scene, root, [
          [-42, -520], [42, -380], [-42, -220], [42, -80],
          [-42, 105], [42, 265], [-42, 430], [42, 545]
        ]);
        return root;
      }
    },
    {
      key: "ApartmentBuilding", x: -16, z: -28,
      load: async () => {
        const root = await window.BRO.ApartmentBuilding.load(state.scene, -16, -28);
        if (root) window.BRO.HouseModelUtils.cloneMany(state.scene, root, [
          [42, -485], [-42, -335], [42, -180], [-42, -25],
          [42, 135], [-42, 295], [42, 455]
        ]);
        return root;
      }
    },
    {
      key: "ModernHouse", x: 28, z: 205,
      load: async () => {
        const root = await window.BRO.ModernHouse.load(state.scene, 28, 205);
        if (root) window.BRO.HouseModelUtils.cloneMany(state.scene, root, [
          [-115, -410], [115, -270], [-115, -80],
          [115, 105], [-115, 285], [115, 460], [300, -35]
        ]);
        return root;
      }
    },
    {
      key: "FamilyEntertainment", x: 28, z: 370,
      load: () => window.BRO.FamilyEntertainment.load(state.scene, 28, 370)
    }
  ];

  // Stream the assets visible from the starting position first.
  // Keep mobile memory/CPU use lower; desktop can decode one more asset at a time.
  const startedAt = performance.now();
  const requested = new Set();
  const inFlight = new Set();
  const retryAfter = new Map();
  const mobileOrLowMemory =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
    (Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4);
  const MAX_PARALLEL_ASSET_JOBS = mobileOrLowMemory ? 2 : 3;
  let activeAssetJobs = 0;

  const streamStats = { started: 0, ready: 0, failed: 0, active: 0, maxParallel: MAX_PARALLEL_ASSET_JOBS };
  window.BRO.AssetStreaming = streamStats;

  function canStartAsset(key, now) {
    return !requested.has(key) && !inFlight.has(key) && (retryAfter.get(key) || 0) <= now;
  }

  function startAssetJob(key, job) {
    if (activeAssetJobs >= MAX_PARALLEL_ASSET_JOBS || requested.has(key) ||
        inFlight.has(key) || (retryAfter.get(key) || 0) > performance.now()) return false;

    activeAssetJobs++;
    inFlight.add(key);
    streamStats.started++;
    streamStats.active = activeAssetJobs;
    streamStats.lastStarted = key;

    Promise.resolve().then(job).then((result) => {
      if (result === null || result === false) {
        retryAfter.set(key, performance.now() + 20000);
        streamStats.failed++;
        streamStats.lastFailed = key;
      } else {
        requested.add(key);
        streamStats.ready++;
        streamStats.lastReady = key;
      }
    }).catch((error) => {
      retryAfter.set(key, performance.now() + 20000);
      streamStats.failed++;
      streamStats.lastFailed = key;
      console.error("[AssetStream] " + key + " failed:", error);
    }).finally(() => {
      activeAssetJobs = Math.max(0, activeAssetJobs - 1);
      inFlight.delete(key);
      streamStats.active = activeAssetJobs;
    });
    return true;
  }

  function runNearbyAssetLoads(now) {
    if (activeAssetJobs >= MAX_PARALLEL_ASSET_JOBS) return;
    const p = state.player.mesh.position;
    const elapsed = now - startedAt;
    const distance = (x, z) => Math.hypot(p.x - x, p.z - z);
    const jobs = [];

    // 1) The rail crossing is part of the visible starting road.
    if (window.BRO.Railway && canStartAsset("RailwayTrack", now)) {
      jobs.push(["RailwayTrack", () => window.BRO.Railway.ensureTrackLoaded()]);
    }

    // 2) Load the nearby Hanif bus early instead of waiting behind distant railway assets.
    if (distance(state.activeBus.mesh.position.x, state.activeBus.mesh.position.z) < 80 &&
        canStartAsset("HanifBus", now)) {
      jobs.push(["HanifBus", async () => {
        await window.BRO.VehicleModels.loadBus(state.activeBus);
        if (state.activeBus.importedModel && window.BRO.Traffic1.addHanifBus) {
          window.BRO.Traffic1.addHanifBus(state.scene, state.activeBus);
          return true;
        }
        return false;
      }]);
    }

    // 3) Nearby houses are more useful at spawn than distant station/train assets.
    const house = houseSites
      .filter((site) => canStartAsset(site.key, now))
      .map((site) => ({ site, distance: distance(site.x, site.z) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (house && house.distance < 110) {
      jobs.push([house.site.key, house.site.load]);
    }

    // 4) The parked decorated truck is also close to the starting position.
    if (distance(18, -26) < 65 && canStartAsset("DecoratedTruck", now)) {
      jobs.push(["DecoratedTruck", async () => {
        const truckMesh = await window.BRO.VehicleModels.loadTruck(state.scene, 18, -26);
        if (!truckMesh) return false;
        state.truck = { mesh: truckMesh, wheels: [], steering: null };
        const sourceModel = truckMesh.children[0] || truckMesh;
        window.BRO.WorldModels.replaceTrafficCargo(window.BRO.Traffic1.trucks, sourceModel);
        console.info("[AssetStream] Decorated truck is ready.");
        return true;
      }]);
    }

    // Keep secondary houses streaming after the first nearby house has started.
    const secondHouse = houseSites
      .filter((site) => canStartAsset(site.key, now) && (!house || site.key !== house.site.key))
      .map((site) => ({ site, distance: distance(site.x, site.z) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (secondHouse && secondHouse.distance < 95) {
      jobs.push([secondHouse.site.key, secondHouse.site.load]);
    }

    // Pedestrians are deferred until the first 10-second intro is almost finished.
    if (elapsed >= 8500 && window.BRO.PedestrianNPCs && canStartAsset("PedestrianNPC", now)) {
      jobs.push(["PedestrianNPC", async () => {
        const walker = await window.BRO.PedestrianNPCs.loadNearest(p);
        return Boolean(walker);
      }]);
    }

    // Station and train are far from spawn: load them later, without occupying startup slots.
    if (elapsed >= 16000 && distance(118, 8.5) < 165 &&
        window.BRO.Station && canStartAsset("StationModel", now)) {
      jobs.push(["StationModel", () => window.BRO.Station.ensureModelLoaded()]);
    }

    if (elapsed >= 24000 && window.BRO.Railway && canStartAsset("StationTrain", now)) {
      jobs.push(["StationTrain", () => window.BRO.Railway.ensureTrainLoaded()]);
    }

    if (elapsed >= 18000 && distance(6.1, 15) < 45 &&
        canStartAsset("PolicePickup", now)) {
      jobs.push(["PolicePickup", async () => {
        const police = window.BRO.Traffic1.trucks.find((v) => v.kind === "police-pickup");
        await window.BRO.WorldModels.loadPolicePickup(police);
        return Boolean(police && police.importedModel);
      }]);
    }

    for (const [key, job] of jobs) {
      if (activeAssetJobs >= MAX_PARALLEL_ASSET_JOBS) break;
      startAssetJob(key, job);
    }
  }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "o" && state.activeBus.toggleDoor) state.activeBus.toggleDoor();
    if (k === "r") window.BRO.Graphics1.toggleRain();
  });

  // Non-rendering world systems run at 30 Hz; no second full-speed RAF loop.
  let previous = performance.now();
  let accumulator = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const elapsed = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    accumulator += elapsed;
    if (accumulator < 1 / 30) return;
    const dt = Math.min(accumulator, 0.1);
    accumulator = 0;

    try {
      runNearbyAssetLoads(now);
      streamStats.schedulerError = null;
    } catch (error) {
      streamStats.schedulerError = String(error && error.message ? error.message : error);
      if (streamStats.lastLoggedSchedulerError !== streamStats.schedulerError) {
        console.error("[AssetStream] Scheduler stopped by an error:", error);
        streamStats.lastLoggedSchedulerError = streamStats.schedulerError;
      }
    }
    window.BRO.Traffic1.update(state, dt);
    if (window.BRO.PedestrianNPCs) window.BRO.PedestrianNPCs.update(dt);
    const active = state.inBus ? state.activeBus.mesh :
      state.inTrafficBus && state.currentTrafficBus ? state.currentTrafficBus.mesh :
      state.inTrafficTruck && state.currentTrafficTruck ? state.currentTrafficTruck.mesh :
      state.inTruck && state.truck ? state.truck.mesh : state.player.mesh;
    window.BRO.Graphics1.updateRain(active.position);
    if (window.BRO.Railway) window.BRO.Railway.update(dt);
    if (window.BRO.Bus2) window.BRO.Bus2.update(state.activeBus);
    if (window.BRO.Runtime && window.BRO.Runtime.updateZones) window.BRO.Runtime.updateZones(now);
  }
  requestAnimationFrame(tick);
  };

  // main.js is loaded immediately before this file and creates the scene/player
  // synchronously. Start GLB streaming now; do not wait for window 'load',
  // which can be delayed by slow external resources on mobile networks.
  if (window.BRO && window.BRO.state) {
    initializeWorldSystems();
  } else {
    window.addEventListener("load", initializeWorldSystems, { once: true });
  }
})();