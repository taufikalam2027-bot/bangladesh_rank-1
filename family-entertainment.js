window.BRO = window.BRO || {};

window.BRO.FamilyEntertainment = {
  model: null,
  async load(scene, x = 28, z = 370) {
    if (this.model && this.model.parent === scene) return this.model;
    const url = (window.BRO.CONFIG || {}).familyEntertainmentModelUrl;
    this.model = await window.BRO.HouseModelUtils.load(
      scene, url, x, z, 26, "UserFamilyEntertainmentGLB", "FamilyEntertainment"
    );
    return this.model;
  }
};