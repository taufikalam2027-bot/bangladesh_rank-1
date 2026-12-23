window.BRO = window.BRO || {};

window.BRO.BuildingInteraction = (() => {
  function nearestDoor(position, maxDistance = 4.2) {
    const buildings = window.BRO.Buildings || [];
    let best = null;
    let bestDistance = maxDistance;
    buildings.forEach((building) => {
      const bounds = building.userData.broBounds || new THREE.Box3().setFromObject(building);
      const closestX = Math.max(bounds.min.x, Math.min(position.x, bounds.max.x));
      const closestZ = Math.max(bounds.min.z, Math.min(position.z, bounds.max.z));
      if (Math.hypot(position.x - closestX, position.z - closestZ) > maxDistance + 1.5) return;
      (building.userData.broDoors || []).forEach((door) => {
        const worldPosition = new THREE.Vector3();
        door.getWorldPosition(worldPosition);
        const distance = position.distanceTo(worldPosition);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = door;
        }
      });
    });
    return best;
  }

  function toggleNearestDoor(position) {
    const door = nearestDoor(position);
    if (!door) return false;
    const opening = !door.userData.broDoorOpen;
    door.rotation.y = door.userData.broDoorClosedY + (opening ? Math.PI / 2 : 0);
    door.userData.broDoorOpen = opening;
    return true;
  }

  function update(playerPosition) {
    const buildings = window.BRO.Buildings || [];
    buildings.forEach((building) => {
      const bounds = building.userData.broBounds || new THREE.Box3().setFromObject(building);
      const inside = playerPosition.x > bounds.min.x + 0.35 &&
        playerPosition.x < bounds.max.x - 0.35 &&
        playerPosition.z > bounds.min.z + 0.35 &&
        playerPosition.z < bounds.max.z - 0.35 &&
        playerPosition.y >= bounds.min.y - 0.2 &&
        playerPosition.y < bounds.max.y - 0.25;
      (building.userData.broRoofMeshes || []).forEach((roof) => {
        roof.visible = inside ? false : roof.userData.broRoofWasVisible !== false;
      });
    });
  }

  return { nearestDoor, toggleNearestDoor, update };
})();