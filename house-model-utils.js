window.BRO = window.BRO || {};
window.BRO.HouseModelUtils = {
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
        node.castShadow = true;
        node.receiveShadow = true;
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
