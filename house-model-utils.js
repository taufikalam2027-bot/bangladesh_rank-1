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
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const horizontalSize = Math.max(size.x, size.z, 0.001);
      model.scale.multiplyScalar(targetSize / horizontalSize);
      model.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -bounds.min.y, -center.z);
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.castShadow = true;
        node.receiveShadow = true;
        // Use authored interior floors/stairs as actual player support surfaces.
        if (/(floor|stair|steps|platform|walkway|deck)/i.test(node.name || "")) {
          node.userData.walkable = true;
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

      // Remove only the procedural fallback house nearest to this GLB.
      scene.children.slice().forEach((child) => {
        if (!child.name || !child.name.startsWith("FallbackHouse_")) return;
        const fallbackX = Number.isFinite(child.userData && child.userData.spawnX)
          ? child.userData.spawnX : child.position.x;
        const fallbackZ = Number.isFinite(child.userData && child.userData.spawnZ)
          ? child.userData.spawnZ : child.position.z;
        if (Math.hypot(fallbackX - x, fallbackZ - z) < 16) scene.remove(child);
      });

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
