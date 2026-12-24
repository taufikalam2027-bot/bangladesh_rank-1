window.BRO = window.BRO || {};

window.BRO.WorldModels = {
  policeLoaded: false,

  async fetchScene(url) {
    const bytes = await window.BRO.VehicleModels.readModel(url);
    const scene = await window.BRO.VehicleModels.parse(bytes);
    window.BRO.VehicleModels.releaseModel(url);
    return scene;
  },

  fit(root, targetSize, rotate = false) {
    root.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(root);
    const size = bounds.getSize(new THREE.Vector3());
    const longest = Math.max(size.x, size.z, 0.001);
    root.scale.multiplyScalar(targetSize / longest);
    if (rotate) root.rotation.y += Math.PI;
    root.updateMatrixWorld(true);
    bounds = new THREE.Box3().setFromObject(root);
    const center = bounds.getCenter(new THREE.Vector3());
    root.position.x -= center.x;
    root.position.y -= bounds.min.y;
    root.position.z -= center.z;
    root.traverse((node) => {
      if (!node.isMesh) return;
      node.castShadow = false;
      node.receiveShadow = false;
      if (node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => { material.needsUpdate = true; });
      }
    });
    return root;
  },

  replaceTrafficCargo(vehicles, sourceModel) {
    if (!Array.isArray(vehicles) || !sourceModel) return;
    vehicles.forEach((vehicle) => {
      if (!vehicle || vehicle.kind !== "truck" || vehicle.importedModel) return;
      const model = sourceModel.clone(true);
      model.name = vehicle.mesh.name + "_UserGLB";
      vehicle.mesh.add(model);
      vehicle.mesh.visible = true;
      vehicle.importedModel = model;
    });
    console.info("[Traffic] Reused the supplied decorated truck GLB for traffic copies.");
  },
  // Police pickup support remains here; house loaders now live in separate files.
  async loadPolicePickup(vehicle) {
    if (!vehicle || !vehicle.mesh || this.policeLoaded) return;
    const url = window.BRO.CONFIG && window.BRO.CONFIG.policePickupModelUrl;
    if (!url) return;
    try {
      const model = this.fit(await this.fetchScene(url), 5.1, true);
      // The supplied Police Pickup GLB is the complete vehicle; hide every
      // procedural shell part rather than layering two vehicles together.
      vehicle.mesh.children.forEach((child) => { child.visible = false; });
      vehicle.mesh.add(model);
      vehicle.importedModel = model;
      this.policeLoaded = true;
      console.info("Loaded original police pickup GLB.");
    } catch (error) {
      // Keep the existing in-world police pickup as a backup if the uploaded GLB cannot load.
      console.error("Police pickup GLB failed; keeping the existing vehicle.", error);
    }
  }
};
