window.BRO = window.BRO || {};
window.BRO.ModernHouse = {
  model: null,
  async load(scene, x = 14, z = -12) {
    if (this.model && this.model.parent === scene) return this.model;
    const url = (window.BRO.CONFIG || {}).modernHouseModelUrl;
    this.model = await window.BRO.HouseModelUtils.load(
      scene, url, x, z, 24, "UserOriginalModernHouse", "ModernHouse"
    );
    return this.model;
  }
};
