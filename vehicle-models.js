window.BRO = window.BRO || {};

window.BRO.VehicleModels = {
  loaded: { bus: false, truck: false },

  async readModel(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Model request failed: " + response.status + " " + url);
    let bytes = await response.arrayBuffer();
    if (url.endsWith(".gz")) {
      if (!("DecompressionStream" in window)) throw new Error("This browser cannot decompress .gz model files.");
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      bytes = await new Response(stream).arrayBuffer();
    }
    return bytes;
  },

  parse(bytes) {
    return new Promise((resolve, reject) => {
      if (!THREE.GLTFLoader) return reject(new Error("GLTFLoader is not available."));
      new THREE.GLTFLoader().parse(bytes, "", (gltf) => resolve(gltf.scene), reject);
    });
  },

  fitModel(root, targetLength) {
    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(root);
    const size = bounds.getSize(new THREE.Vector3());
    const length = Math.max(size.z, size.x, 0.001);
    const scale = targetLength / length;
    root.scale.multiplyScalar(scale);
    root.updateMatrixWorld(true);
    const fitted = new THREE.Box3().setFromObject(root);
    const center = fitted.getCenter(new THREE.Vector3());
    root.position.x -= center.x;
    root.position.y -= fitted.min.y;
    root.position.z -= center.z;
    root.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => { material.side = THREE.DoubleSide; });
        }
      }
    });
    return root;
  },

  async loadBus(busObj) {
    if (!busObj || !window.BRO.CONFIG.hanifBusModelUrl) return;
    try {
      const bytes = await this.readModel(window.BRO.CONFIG.hanifBusModelUrl);
      const model = this.fitModel(await this.parse(bytes), 11.5);
      busObj.mesh.children.forEach((child) => {
        child.visible = child === busObj.headLightL || child === busObj.headLightL.target;
      });
      busObj.mesh.add(model);
      busObj.importedModel = model;
      this.loaded.bus = true;
      console.info("Hanif bus 3D model loaded.");
    } catch (error) {
      console.warn("Hanif bus model not loaded; keeping fallback bus.", error);
    }
  },

  async loadTruck(scene, x = 18, z = -26) {
    if (!window.BRO.CONFIG.truckModelUrl) return null;
    try {
      const bytes = await this.readModel(window.BRO.CONFIG.truckModelUrl);
      const model = this.fitModel(await this.parse(bytes), 10.5);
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
