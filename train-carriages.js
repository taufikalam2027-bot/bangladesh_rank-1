window.BRO = window.BRO || {};

window.BRO.TrainCarriages = (() => {
  let prototypePromise = null;
  let prototypeModel = null;
  const count = 11;

  async function ensurePrototype() {
    if (prototypeModel) return prototypeModel;
    if (!prototypePromise) {
      const config = window.BRO.CONFIG || {};
      prototypePromise = window.BRO.TrainModelUtils.prototype(
        config.trainCarriageModelUrl,
        "TrainCarriage",
        8.2
      ).then((model) => {
        prototypeModel = model;
        return model;
      }).catch((error) => {
        prototypePromise = null;
        throw error;
      });
    }
    return prototypePromise;
  }

  async function create(index) {
    const prototype = await ensurePrototype();
    return window.BRO.TrainModelUtils.clonePart(
      prototype,
      "TrainCarriage_" + String(index).padStart(2, "0")
    );
  }

  async function createFleet(total = count, firstOffset = -10, spacing = 9.3) {
    const prototype = await ensurePrototype();
    prototype.updateMatrixWorld(true);
    const fleet = new THREE.Group();
    fleet.name = "InstancedTrainCarriageFleet";
    const sourceMeshes = [];
    prototype.traverse((object) => {
      if (object.isMesh && !object.isSkinnedMesh && object.geometry) sourceMeshes.push(object);
    });
    if (!sourceMeshes.length) throw new Error("Train carriage model contains no static meshes.");
    sourceMeshes.forEach((source, meshIndex) => {
      const instances = new THREE.InstancedMesh(source.geometry, source.material, total);
      instances.name = "TrainCarriageFleetPart_" + meshIndex;
      instances.castShadow = false;
      instances.receiveShadow = false;
      instances.frustumCulled = true;
      for (let index = 0; index < total; index++) {
        const offset = firstOffset - index * spacing;
        const transform = new THREE.Matrix4().makeTranslation(offset, 0, 0);
        instances.setMatrixAt(index, transform.multiply(source.matrixWorld));
      }
      instances.instanceMatrix.needsUpdate = true;
      instances.computeBoundingSphere();
      fleet.add(instances);
    });
    return fleet;
  }

  async function load() {
    const carriages = [];
    for (let index = 1; index <= count; index++) carriages.push(await create(index));
    return carriages;
  }

  return { count, create, createFleet, load };
})();