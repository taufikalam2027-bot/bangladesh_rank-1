window.addEventListener("load", () => {
  const state = window.BRO.state;
  if (!state) return;

  window.BRO.Map3.buildPadmaBridgeAndZones(state.scene);
  window.BRO.Action2.init(state);

  function loopPart3() {
    requestAnimationFrame(loopPart3);
    const activePos = state.inBus ? state.activeBus.mesh.position : state.player.mesh.position;
    window.BRO.Map3.updateZoneLabel(activePos);
    window.BRO.Action2.update(state);
    window.BRO.Bus2.update(state.activeBus);
  }
  loopPart3();
});
