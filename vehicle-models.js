window.BRO = window.BRO || {};

window.BRO.VehicleModels = {
  loaded: { bus: false, truck: false },
  modelBytes: new Map(),

  async readModel(url) {
    if (!this.modelBytes.has(url)) {
      const request = fetch(url, { cache: "force-cache" }).then(async (response) => {
        if (!response.ok) throw new Error("Model request failed: " + response.status + " " + url);
        return response.arrayBuffer();
      }).catch((error) => {
        this.modelBytes.delete(url);
        throw error;
      });
      this.modelBytes.set(url, request);
    }
    return this.modelBytes.get(url);
  },

  releaseModel(url) {
    if (url) this.modelBytes.delete(url);
  },

  parseAsset(bytes) {
    return new Promise((resolve, reject) => {
      if (!THREE.GLTFLoader) return reject(new Error("GLTFLoader is not available."));
      new THREE.GLTFLoader().parse(bytes, "", resolve, reject);
    });
  },

  async parse(bytes) {
    const gltf = await this.parseAsset(bytes);
    return gltf.scene;
  },

  fitModel(root, targetLength) {
    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(root);
    const size = bounds.getSize(new THREE.Vector3());
    const length = Math.max(size.z, size.x, 0.001);
    const scale = targetLength / length;
    root.scale.multiplyScalar(scale);
    // The uploaded truck faces +Z; rotate its visual model so forward travel is -Z.\n    root.rotation.y += Math.PI;
    root.updateMatrixWorld(true);
    const fitted = new THREE.Box3().setFromObject(root);
    const center = fitted.getCenter(new THREE.Vector3());
    root.position.x -= center.x;
    root.position.y -= fitted.min.y;
    root.position.z -= center.z;
    root.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = false;
        node.receiveShadow = false;
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => { material.side = THREE.FrontSide; material.needsUpdate = true; });
        }
      }
    });
    return root;
  },

  async loadBus(busObj) {
    if (!busObj || !window.BRO.CONFIG.hanifBusModelUrl) return;
    try {
      const bytes = await this.readModel(window.BRO.CONFIG.hanifBusModelUrl);
      const parsed = await this.parse(bytes);
      this.releaseModel(window.BRO.CONFIG.hanifBusModelUrl);
      const model = this.fitModel(parsed, 11.5);
      busObj.mesh.children.forEach((child) => {
        child.visible = child === busObj.headLightL || child === busObj.headLightL.target;
      });
      busObj.importedWheels = [];
      busObj.importedDoors = [];
      busObj.importedWipers = [];
      model.traverse((node) => {
        const name = node.name || "";
        if (/wheel|tyre|tire/i.test(name)) busObj.importedWheels.push(node);
        if (/(door|door_pivot|hinge)/i.test(name)) {
          let parentHasDoor = false;
          for (let parent = node.parent; parent && parent !== model; parent = parent.parent) {
            if (/(door|door_pivot|hinge)/i.test(parent.name || "")) {
              parentHasDoor = true;
              break;
            }
          }
          if (!parentHasDoor) {
            node.userData.busDoorClosedY = node.rotation.y;
            busObj.importedDoors.push(node);
          }
        }
        if (/wiper/i.test(name)) busObj.importedWipers.push(node);
      });
      busObj.mesh.visible = true;
      busObj.mesh.add(model);
      busObj.importedModel = model;
      this.loaded.bus = true;
      console.info("Hanif bus 3D model loaded.");
    } catch (error) {
      // Keep the existing in-world bus as a backup if the uploaded GLB cannot load.
      console.error("Hanif bus GLB failed; keeping the existing bus model.", error);
    }
  },

  async loadTruck(scene, x = 18, z = -26) {
    if (!window.BRO.CONFIG.truckModelUrl) return null;
    try {
      const bytes = await this.readModel(window.BRO.CONFIG.truckModelUrl);
      const parsed = await this.parse(bytes);
      this.releaseModel(window.BRO.CONFIG.truckModelUrl);
      const model = this.fitModel(parsed, 10.5);
      const vehicle = new THREE.Group();
      vehicle.add(model);
      vehicle.position.set(x, 0, z);
      scene.add(vehicle);
      this.loaded.truck = true;
      console.info("Decorated truck 3D model loaded.");
      return vehicle;
    } catch (error) {
      console.warn("Truck model not loaded.", error);
      return null;
    }
  }
};
