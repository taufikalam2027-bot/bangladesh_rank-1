window.BRO = window.BRO || {};
window.BRO.HouseModelUtils = {

  // Duplicate a loaded building without downloading or reparsing its GLB.
  cloneAt(scene, sourceRoot, x, z, yaw = sourceRoot && sourceRoot.rotation.y) {
    if (!scene || !sourceRoot) return null;
    this._cloneSequence = (this._cloneSequence || 0) + 1;
    // Root metadata contains references to its child nodes; strip those arrays
    // during Object3D.clone because Three.js serializes userData as JSON.
    const sourceDoors = sourceRoot.userData.broDoors;
    const sourceRoofs = sourceRoot.userData.broRoofMeshes;
    sourceRoot.userData.broDoors = [];
    sourceRoot.userData.broRoofMeshes = [];
    let clone;
    try { clone = sourceRoot.clone(true); }
    finally {
      sourceRoot.userData.broDoors = sourceDoors;
      sourceRoot.userData.broRoofMeshes = sourceRoofs;
    }
    clone.name = sourceRoot.name + "_copy_" + this._cloneSequence;
    clone.position.set(x, 0, z);
    clone.rotation.y = Number.isFinite(yaw) ? yaw : 0;
    clone.userData = { ...sourceRoot.userData, broDoors: [], broRoofMeshes: [], broBounds: null };
    clone.traverse((node) => {
      if (node.userData && node.userData.broDoor) {
        node.userData.broDoorOpen = false;
        node.userData.broDoorClosedY = node.rotation.y;
        clone.userData.broDoors.push(node);
      }
      if (node.isMesh) {
        if (node.userData && Object.prototype.hasOwnProperty.call(node.userData, "broRoofWasVisible")) clone.userData.broRoofMeshes.push(node);
        node.castShadow = false;
        node.receiveShadow = false;
      }
    });
    scene.add(clone);
    clone.updateMatrixWorld(true);
    clone.userData.broBounds = new THREE.Box3().setFromObject(clone);
    window.BRO.Buildings = window.BRO.Buildings || [];
    window.BRO.Buildings.push(clone);
    return clone;
  },
  cloneMany(scene, sourceRoot, placements) {
    return (placements || []).map(([x, z, yaw]) => this.cloneAt(scene, sourceRoot, x, z, yaw)).filter(Boolean);
  },
  async load(scene, url, x, z, targetSize, objectName, logLabel, yaw = 0) {
    if (!url) {
      console.error("[" + logLabel + "] Model URL is missing.");
      return null;
    }
    try {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const model = await window.BRO.VehicleModels.parse(bytes);
      window.BRO.VehicleModels.releaseModel(url);
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const horizontalSize = Math.max(size.x, size.z, 0.001);
      model.scale.multiplyScalar(targetSize / horizontalSize);
      model.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -bounds.min.y, -center.z);
      const doorNodes = [];
      const roofNodes = [];
      model.traverse((node) => {
        const nodeName = node.name || "";
        const namedDoor = /(door|door_pivot|hinge)/i.test(nodeName);
        let hasNamedDoorParent = false;
        for (let parent = node.parent; parent && parent !== model; parent = parent.parent) {
          if (/(door|door_pivot|hinge)/i.test(parent.name || "")) {
            hasNamedDoorParent = true;
            break;
          }
        }
        if (namedDoor && !hasNamedDoorParent) {
          node.userData.broDoor = true;
          node.userData.broDoorClosedY = node.rotation.y;
          node.userData.broDoorOpen = false;
          doorNodes.push(node);
        }
        if (node.isMesh && /(roof|ceiling)/i.test(nodeName)) {
          node.userData.broRoofWasVisible = node.visible;
          roofNodes.push(node);
        }
        if (!node.isMesh) return;
        node.castShadow = false;
        node.receiveShadow = false;
        if (/(floor|stair|steps|platform|walkway|deck)/i.test(node.name || "")) {
          node.userData.walkable = true;
          node.userData.broSolid = false;
        } else {
          node.userData.broSolid = true;
        }
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => {
            material.side = THREE.DoubleSide;
            material.needsUpdate = true;
          });
        }
      });

      const root = new THREE.Group();
      root.name = objectName;
      root.position.set(x, 0, z);
      root.rotation.y = yaw;
      root.add(model);
      root.userData.broBuilding = true;
      root.userData.broDoors = doorNodes;
      root.userData.broRoofMeshes = roofNodes;
      window.BRO.Buildings = window.BRO.Buildings || [];
      window.BRO.Buildings.push(root);

      scene.add(root);
      root.updateMatrixWorld(true);
      root.userData.broBounds = new THREE.Box3().setFromObject(root);
      console.info("[" + logLabel + "] Original GLB loaded.", {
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
      console.error("[" + logLabel + "] Original GLB failed.", error);
      return null;
    }
  }
};
