window.addEventListener("load", () => {
  const state = window.BRO.state;
  if (!state) return;

  window.BRO.Character1.enhance(state.player);
  window.BRO.Graphics1.initRain(state.scene);
  window.BRO.Map2.buildWorldExpansion(state.scene);
  window.BRO.Traffic1.init(state.scene);
  if (window.BRO.PedestrianNPCs) window.BRO.PedestrianNPCs.init(state.scene);
  if (window.BRO.WorldModels) {
    if (state.truck && state.truck.mesh) {
      const suppliedTruckModel = state.truck.mesh.children[0] || state.truck.mesh;
      window.BRO.WorldModels.replaceTrafficCargo(window.BRO.Traffic1.trucks, suppliedTruckModel);
    }
    const police = window.BRO.Traffic1.trucks.find(v => v.kind === "police-pickup");
    window.BRO.WorldModels.loadPolicePickup(police);
  }
  if (window.BRO.Railway) window.BRO.Railway.build(state.scene);
  if (window.BRO.Station) window.BRO.Station.build(state.scene);
  window.BRO.Cheats1.init(state);

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "o" && state.activeBus.toggleDoor) state.activeBus.toggleDoor();
    if (k === "r") window.BRO.Graphics1.toggleRain();
  });

  // Non-rendering world systems run at 30 Hz instead of creating another
  // full-speed animation loop alongside the renderer.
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
