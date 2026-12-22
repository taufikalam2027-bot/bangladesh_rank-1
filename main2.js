window.addEventListener("load", () => {
  const state = window.BRO.state;
  if (!state) return;

  window.BRO.Map3.buildPadmaBridgeAndZones(state.scene);

  let lastZoneUpdate = 0;
  function loopPart3() {
    requestAnimationFrame(loopPart3);
    const now = performance.now();
    if (now - lastZoneUpdate > 180) {
      const activePos = state.inBus ? state.activeBus.mesh.position : state.inTruck && state.truck ? state.truck.mesh.position : state.player.mesh.position;
      window.BRO.Map3.updateZoneLabel(activePos);
      lastZoneUpdate = now;
    }
    window.BRO.Bus2.update(state.activeBus);
  }
  loopPart3();
});
