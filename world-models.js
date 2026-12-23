window.BRO = window.BRO || {};

window.BRO.WorldModels = {
  policeLoaded: false,

  async fetchScene(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("GLB request failed: " + response.status + " " + url);
    const bytes = await response.arrayBuffer();
    return new Promise((resolve, reject) => {
      if (!THREE.GLTFLoader) return reject(new Error("GLTFLoader is unavailable."));
      new THREE.GLTFLoader().parse(bytes, "", (gltf) => resolve(gltf.scene), reject);
    });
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

  // Police pickup support remains here; house loaders now live in separate files.
  async loadPolicePickup(vehicle) {
    if (!vehicle || !vehicle.mesh || this.policeLoaded) return;
    const url = window.BRO.CONFIG && window.BRO.CONFIG.policePickupModelUrl;
    if (!url) return;
    try {
      const model = this.fit(await this.fetchScene(url), 5.1, true);
      vehicle.mesh.children.forEach((child) => { child.visible = false; });
      vehicle.mesh.add(model);
      vehicle.importedModel = model;
      this.policeLoaded = true;
      console.info("Loaded original police pickup GLB.");
    } catch (error) {
      console.error("Police pickup GLB failed; keeping the existing vehicle.", error);
    }
  }
};
