window.BRO = window.BRO || {};
window.BRO.ApartmentBuilding = {
  model: null,
  async load(scene, x = -16, z = -28) {
    if (this.model && this.model.parent === scene) return this.model;
    const url = (window.BRO.CONFIG || {}).apartmentModelUrl;
    this.model = await window.BRO.HouseModelUtils.load(
      scene, url, x, z, 20, "UserOriginalApartmentBuilding", "ApartmentBuilding", Math.PI / 2
    );
    return this.model;
  }
};
