window.addEventListener("load", () => {
  const state = window.BRO.state;
  if (!state) return;

  window.BRO.Character1.enhance(state.player);
  window.BRO.Graphics1.initRain(state.scene);
  window.BRO.Map2.buildWorldExpansion(state.scene);
  window.BRO.Traffic1.init(state.scene);
  if (window.BRO.WorldModels) {
    const police = window.BRO.Traffic1.trucks.find(v => v.kind === "police-pickup");
    window.BRO.WorldModels.loadPolicePickup(police);
  }
  if (window.BRO.Railway) window.BRO.Railway.build(state.scene);
  window.BRO.Cheats1.init(state);

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "o" && state.activeBus.toggleDoor) state.activeBus.toggleDoor();
    if (k === "r") window.BRO.Graphics1.toggleRain();
  });

  let previousFrame = performance.now();
  function loopExt() {
    requestAnimationFrame(loopExt);
    const now = performance.now();
    const delta = Math.min((now - previousFrame) / 1000, 0.1);
    previousFrame = now;
    window.BRO.Traffic1.update(state);
    window.BRO.Graphics1.updateRain(state.player.mesh.position);
    if (window.BRO.Railway) window.BRO.Railway.update(delta);
  }
  loopExt();
});
