window.BRO = window.BRO || {};

window.BRO.WorldModels = {
  houseTemplates: null,
  apartment: null,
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

  async loadModernHouse(scene, x = 23, z = -54) {
    if (this.modernHouse) return this.modernHouse;
    const url = window.BRO.CONFIG && window.BRO.CONFIG.modernHouseModelUrl;
    if (!url) {
      console.error("Modern house GLB URL is missing.");
      return null;
    }
    try {
      const model = this.fit(await this.fetchScene(url), 8.5, false);
      model.position.set(x, 0, z);
      scene.add(model);
      this.modernHouse = model;
      console.info("Original modern house GLB loaded into the game world.");
      return model;
    } catch (error) {
      console.error("Modern house GLB failed to load.", error);
      return null;
    }
  },

  async loadHouses(scene) {
    if (this.houseTemplates) return;
    const config = window.BRO.CONFIG || {};
    const specs = [
      ["colorful", config.colorfulHouseModelUrl],
      ["modern", config.modernHouseModelUrl]
    ];

    // Download the two house assets together, without changing their geometry or textures.
    const loaded = await Promise.all(specs.map(async ([name, url]) => {
      if (!url) return [name, null];
      try {
        const root = this.fit(await this.fetchScene(url), 8.5, false);
        console.info("Loaded original " + name + " house GLB.");
        return [name, root];
      } catch (error) {
        console.error("Could not load " + name + " house GLB.", error);
        return [name, null];
      }
    }));
    const templates = Object.fromEntries(loaded.filter((entry) => entry[1]));
    this.houseTemplates = templates;

    // Replace the four placeholder houses beside the starting area.
    const startPositions = [
      { x: -22, z: -24, type: "colorful" },
      { x: 23, z: -54, type: "modern" },
      { x: -25, z: 40, type: "colorful" },
      { x: 25, z: 118, type: "modern" },
      { x: -24, z: 278, type: "colorful" },
      { x: 25, z: 370, type: "modern" },
      { x: -38, z: 35, type: "colorful" },
      { x: -48, z: 52, type: "modern" },
      { x: 36, z: -65, type: "colorful" },
      { x: 44, z: 48, type: "modern" }
    ];
    // Add the supplied house models along the highway homesteads as well.
    const roadsidePositions = [];
    for (let i = 0; i < 22; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -500 + Math.floor(i / 2) * 88 + (i % 3) * 13;
      roadsidePositions.push({
        x: side * (30 + (i % 4) * 7),
        z,
        type: i % 2 === 0 ? "colorful" : "modern"
      });
    }

    [...startPositions, ...roadsidePositions].forEach((spot) => {
      const template = templates[spot.type] || templates.colorful || templates.modern;
      if (!template) return;
      const model = template.clone(true);
      model.position.set(spot.x, 0, spot.z);
      scene.add(model);
    });

    if (config.apartmentModelUrl) {
      try {
        const apartment = this.fit(await this.fetchScene(config.apartmentModelUrl), 18, false);
        apartment.position.set(-48, 0, -330);
        scene.add(apartment);
        this.apartment = apartment;
        console.info("Loaded original apartment building GLB.");
      } catch (error) {
        console.error("Could not load apartment building GLB.", error);
      }
    }
  },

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