window.BRO = window.BRO || {};

window.BRO.TrainEngine = {
  async load() {
    const config = window.BRO.CONFIG || {};
    const prototype = await window.BRO.TrainModelUtils.prototype(
      config.trainEngineModelUrl,
      "DieselLocomotive",
      11.5
    );
    return window.BRO.TrainModelUtils.clonePart(prototype, "TrainEngine");
  }
};