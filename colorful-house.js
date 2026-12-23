window.BRO = window.BRO || {};
window.BRO.ColorfulHouse = {
  model: null,
  async load(scene, x = 18, z = -12) {
    if (this.model && this.model.parent === scene) return this.model;
    const url = (window.BRO.CONFIG || {}).colorfulHouseModelUrl;
    this.model = await window.BRO.HouseModelUtils.load(
      scene, url, x, z, 22, "UserOriginalColorfulHouse", "ColorfulHouse", -Math.PI / 2
    );
    return this.model;
  }
};
