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

  removeFallbackAt(scene, x, z) {
    let removed = 0;
    scene.children.slice().forEach((child) => {
      if (!child.name || !child.name.startsWith("FallbackHouse_")) return;
      // Fallback house meshes use world-space child positions while their
      // parent Group stays at (0, 0, 0). Compare their saved spawn point,
      // not the parent's transform.
      const fallbackX = Number.isFinite(child.userData && child.userData.spawnX)
        ? child.userData.spawnX : child.position.x;
      const fallbackZ = Number.isFinite(child.userData && child.userData.spawnZ)
        ? child.userData.spawnZ : child.position.z;
      const dx = fallbackX - x;
      const dz = fallbackZ - z;
      if (Math.hypot(dx, dz) < 16) {
        scene.remove(child);
        removed++;
      }
    });
    return removed;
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

  async loadModernHouse(scene, x = 14, z = -12) {
    if (this.modernHouse && this.modernHouse.parent === scene) return this.modernHouse;
    const config = window.BRO.CONFIG || {};
    const url = config.modernHouseModelUrl;
    if (!url) {
      console.error("[ModernHouse] CONFIG.modernHouseModelUrl is missing.");
      return null;
    }
    try {
      // Match the proven decorated-truck pipeline: fetch bytes -> GLTFLoader.parse -> add Group to scene.
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const model = await window.BRO.VehicleModels.parse(bytes);
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const horizontalSize = Math.max(size.x, size.z, 0.001);
      model.scale.multiplyScalar(24 / horizontalSize);
      model.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -bounds.min.y, -center.z);
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => {
            material.side = THREE.DoubleSide;
            material.needsUpdate = true;
          });
        }
      });
      const houseRoot = new THREE.Group();
      houseRoot.name = "UserOriginalModernHouse";
      houseRoot.position.set(x, 0, z);
      houseRoot.add(model);
      this.removeFallbackAt(scene, x, z);
      scene.add(houseRoot);
      this.modernHouse = houseRoot;
      console.info("[ModernHouse] Original GLB loaded and added to scene.", {
        url, position: houseRoot.position.toArray(),
        dimensions: size.toArray(), meshCount: (() => {
          let count = 0;
          model.traverse((node) => { if (node.isMesh) count++; });
          return count;
        })()
      });
      return houseRoot;
    } catch (error) {
      console.error("[ModernHouse] Original GLB failed in truck-style loader pipeline.", error);
      return null;
    }
  },


  async loadColorfulHouse(scene, x = -18, z = -12) {
    if (this.colorfulHouse && this.colorfulHouse.parent === scene) return this.colorfulHouse;
    const url = (window.BRO.CONFIG || {}).colorfulHouseModelUrl;
    if (!url) { console.error("[ColorfulHouse] GLB URL missing."); return null; }
    try {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const model = await window.BRO.VehicleModels.parse(bytes);
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const horizontalSize = Math.max(size.x, size.z, 0.001);
      model.scale.multiplyScalar(22 / horizontalSize);
      model.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -bounds.min.y, -center.z);
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => { material.side = THREE.DoubleSide; material.needsUpdate = true; });
        }
      });
      const root = new THREE.Group();
      root.name = "UserOriginalColorfulHouse";
      root.position.set(x, 0, z);
      root.add(model);
      this.removeFallbackAt(scene, x, z);
      scene.add(root);
      this.colorfulHouse = root;
      console.info("[ColorfulHouse] Original GLB loaded.", {position: root.position.toArray(), dimensions: size.toArray()});
      return root;
    } catch (error) {
      console.error("[ColorfulHouse] Original GLB failed.", error);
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

  async loadApartmentHouse(scene, x = -25, z = -48) {
    if (this.apartmentHouse && this.apartmentHouse.parent === scene) return this.apartmentHouse;
    const url = (window.BRO.CONFIG || {}).apartmentModelUrl;
    if (!url) { console.error("[ApartmentHouse] GLB URL missing."); return null; }
    try {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const model = await window.BRO.VehicleModels.parse(bytes);
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const horizontalSize = Math.max(size.x, size.z, 0.001);
      // Keep the first test building compact enough to sit beside the road.
      model.scale.multiplyScalar(20 / horizontalSize);
      model.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -bounds.min.y, -center.z);
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => { material.side = THREE.DoubleSide; material.needsUpdate = true; });
        }
      });
      const root = new THREE.Group();
      root.name = "UserOriginalApartmentBuilding";
      root.position.set(x, 0, z);
      root.add(model);
      this.removeFallbackAt(scene, x, z);
      scene.add(root);
      this.apartmentHouse = root;
      console.info("[ApartmentHouse] Original apartment GLB loaded.", {
        position: root.position.toArray(),
        dimensions: size.toArray(),
        meshCount: (() => {
          let count = 0;
          model.traverse((node) => { if (node.isMesh) count++; });
          return count;
        })()
      });
      return root;
    } catch (error) {
      console.error("[ApartmentHouse] Original GLB failed.", error);
      return null;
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