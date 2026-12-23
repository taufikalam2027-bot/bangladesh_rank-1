window.addEventListener("load", () => {
  const state = window.BRO.state;
  if (!state) return;
  window.BRO.Map3.buildPadmaBridgeAndZones(state.scene);

  // Zone labels are refreshed by the lightweight world tick in main1.js.
  let lastZoneUpdate = 0;
  window.BRO.Runtime = window.BRO.Runtime || {};
  window.BRO.Runtime.updateZones = (now) => {
    if (now - lastZoneUpdate < 180) return;
    const activePos = state.inBus ? state.activeBus.mesh.position :
      state.inTruck && state.truck ? state.truck.mesh.position :
      state.inTrafficTruck && state.currentTrafficTruck ? state.currentTrafficTruck.mesh.position :
      state.player.mesh.position;
    window.BRO.Map3.updateZoneLabel(activePos);
    lastZoneUpdate = now;
  };
});
