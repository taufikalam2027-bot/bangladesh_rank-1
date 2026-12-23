window.BRO = window.BRO || {};

window.BRO.TrainModelUtils = (() => {
  const prototypes = new Map();

  function fitForTrack(model, targetLength) {
    model.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(model);
    let size = bounds.getSize(new THREE.Vector3());

    // Train length must follow the track's X axis. Most exported train GLBs
    // use local Z for their length, so rotate only when Z is the long axis.
    if (size.z > size.x) model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);

    bounds = new THREE.Box3().setFromObject(model);
    size = bounds.getSize(new THREE.Vector3());
    const scale = targetLength / Math.max(size.x, 0.001);
    model.scale.multiplyScalar(scale);
    model.updateMatrixWorld(true);

    bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= bounds.min.y;

    model.traverse((node) => {
      if (!node.isMesh) return;
      node.castShadow = false;
      node.receiveShadow = false;
      node.frustumCulled = true;
      if (node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => { material.needsUpdate = true; });
      }
    });
    model.updateMatrixWorld(true);
    return model;
  }

  async function prototype(url, name, targetLength) {
    if (!url) throw new Error(name + " URL is missing.");
    const key = url + "|" + targetLength;
    if (!prototypes.has(key)) {
      const pending = (async () => {
        const bytes = await window.BRO.VehicleModels.readModel(url);
        const source = await window.BRO.VehicleModels.parse(bytes);
        window.BRO.VehicleModels.releaseModel(url);
        source.name = name + "Prototype";
        return fitForTrack(source, targetLength);
      })().catch((error) => {
        prototypes.delete(key);
        throw error;
      });
      prototypes.set(key, pending);
    }
    return prototypes.get(key);
  }

  function clonePart(source, name) {
    const root = new THREE.Group();
    root.name = name;
    root.add(source.clone(true));
    return root;
  }

  return { prototype, clonePart };
})();