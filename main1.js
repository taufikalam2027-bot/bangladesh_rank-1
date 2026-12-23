window.addEventListener("load", () => {
  const state = window.BRO.state;
  if (!state) return;

  window.BRO.Character1.enhance(state.player);
  window.BRO.Graphics1.initRain(state.scene);
  window.BRO.Map2.buildWorldExpansion(state.scene);
  window.BRO.Traffic1.init(state.scene);
  if (window.BRO.PedestrianNPCs) window.BRO.PedestrianNPCs.init(state.scene);
  if (window.BRO.Railway) window.BRO.Railway.build(state.scene);
  if (window.BRO.Station) window.BRO.Station.build(state.scene);
  window.BRO.Cheats1.init(state);

  // Large GLBs are loaded one at a time, only when the player is near them.
  const startedAt = performance.now();
  const requested = new Set();
  const houseSites = [
    { key: "ColorfulHouse", x: 18, z: -12, load: () => window.BRO.ColorfulHouse.load(state.scene, 18, -12) },
    { key: "ApartmentBuilding", x: -16, z: -28, load: () => window.BRO.ApartmentBuilding.load(state.scene, -16, -28) },
    { key: "ModernHouse", x: 28, z: 205, load: () => window.BRO.ModernHouse.load(state.scene, 28, 205) },
    { key: "FamilyEntertainment", x: 28, z: 370, load: () => window.BRO.FamilyEntertainment.load(state.scene, 28, 370) }
  ];
  let activeAssetJob = false;
  let lastLoadErrorAt = 0;

  function startAssetJob(key, job) {
    if (activeAssetJob || requested.has(key)) return false;
    activeAssetJob = true;
    requested.add(key);
    Promise.resolve().then(job).catch((error) => {
      console.error("[AssetStream] " + key + " failed:", error);
    }).finally(() => {
      activeAssetJob = false;
    });
    return true;
  }

  function runNearbyAssetLoads(now) {
    if (activeAssetJob || now - startedAt < 7000) return;
    const p = state.player.mesh.position;
    const distance = (x, z) => Math.hypot(p.x - x, p.z - z);

    // The bus is close to the starting point, but loads after the scene appears.
    if (!requested.has("HanifBus") && distance(state.activeBus.mesh.position.x, state.activeBus.mesh.position.z) < 45) {
      startAssetJob("HanifBus", () => window.BRO.VehicleModels.loadBus(state.activeBus));
      return;
    }

    // Load one nearby building at a time; distant buildings wait until visited.
    const house = houseSites
      .filter(site => !requested.has(site.key))
      .map(site => ({ site, distance: distance(site.x, site.z) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (house && house.distance < 95) {
      startAssetJob(house.site.key, house.site.load);
      return;
    }

    // The parked decorated truck and police pickup are streamed on approach.
    if (!requested.has("DecoratedTruck") && distance(18, -26) < 26) {
      startAssetJob("DecoratedTruck", async () => {
        const truckMesh = await window.BRO.VehicleModels.loadTruck(state.scene, 18, -26);
        if (!truckMesh) return;
        state.truck = { mesh: truckMesh, wheels: [], steering: null };
        const sourceModel = truckMesh.children[0] || truckMesh;
        window.BRO.WorldModels.replaceTrafficCargo(window.BRO.Traffic1.trucks, sourceModel);
        console.info("[AssetStream] Decorated truck is ready.");
      });
      return;
    }

    if (now - startedAt > 18000 && !requested.has("PolicePickup") && distance(6.1, 15) < 45) {
      startAssetJob("PolicePickup", () => {
        const police = window.BRO.Traffic1.trucks.find(v => v.kind === "police-pickup");
        return window.BRO.WorldModels.loadPolicePickup(police);
      });
      return;
    }

    // Train engine and the eleven carriage instances are loaded only near the station.
    if (now - startedAt > 18000 && !requested.has("StationTrain") && distance(118, 6.1) < 70) {
      startAssetJob("StationTrain", () => window.BRO.Railway.ensureTrainLoaded());
      return;
    }

    // Roadside character GLBs are loaded only when the player approaches them.
    if (!activeAssetJob && now - startedAt > 15000 && window.BRO.PedestrianNPCs) {
      const npcRequest = window.BRO.PedestrianNPCs.loadNearest(p);
      if (npcRequest) {
        activeAssetJob = true;
        Promise.resolve(npcRequest).catch(error => console.error("[AssetStream] NPC load failed:", error))
          .finally(() => { activeAssetJob = false; });
      }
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

    runNearbyAssetLoads(now);
    window.BRO.Traffic1.update(state, dt);
    if (window.BRO.PedestrianNPCs) window.BRO.PedestrianNPCs.update(dt);
    const active = state.inBus ? state.activeBus.mesh :
      state.inTruck && state.truck ? state.truck.mesh : state.player.mesh;
    window.BRO.Graphics1.updateRain(active.position);
    if (window.BRO.Railway) window.BRO.Railway.update(dt);
    if (window.BRO.Bus2) window.BRO.Bus2.update(state.activeBus);
    if (window.BRO.Runtime && window.BRO.Runtime.updateZones) window.BRO.Runtime.updateZones(now);
  }
  requestAnimationFrame(tick);
});