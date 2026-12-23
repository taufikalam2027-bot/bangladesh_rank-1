window.BRO = window.BRO || {};

// No procedural vehicle artwork remains. Visible traffic uses the supplied GLB models.
window.BRO.Traffic1 = {
  vehicles: [],
  trucks: [],

  init(scene) {
    this.vehicles = [];
    this.trucks = [];
    const makeTrafficRoot = (name, x, z, dir, speed, kind) => {
      const mesh = new THREE.Group();
      mesh.name = name;
      mesh.position.set(x, 0, z);
      if (dir > 0) mesh.rotation.y = Math.PI;
      scene.add(mesh);
      return { mesh, wheels: [], dir, speed, kind, lightBar: null };
    };

    this.trucks.push(makeTrafficRoot("DecoratedTruckTraffic_01", 6.1, -185, 1, 0.17, "truck"));
    this.trucks.push(makeTrafficRoot("DecoratedTruckTraffic_02", -6.1, 185, -1, 0.19, "truck"));
    this.trucks.push(makeTrafficRoot("PolicePickupTraffic", 6.1, 15, 1, 0.2, "police-pickup"));
    this._clock = 0;
  },

  findNearby(position, radius = 8) {
    let nearest = null;
    let best = radius;
    this.trucks.forEach((vehicle) => {
      if (!vehicle.importedModel) return;
      const distance = position.distanceTo(vehicle.mesh.position);
      if (distance < best) {
        best = distance;
        nearest = vehicle;
      }
    });
    return nearest;
  },

  update(state, deltaSeconds = 1 / 60) {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    const move = (vehicle, driven) => {
      if (driven) return;
      vehicle.mesh.position.z += vehicle.dir * vehicle.speed * 60 * dt;
      if (vehicle.mesh.position.z > 540) vehicle.mesh.position.z = -540;
      if (vehicle.mesh.position.z < -540) vehicle.mesh.position.z = 540;
    };
    this.vehicles.forEach((vehicle) => move(vehicle, false));
    this.trucks.forEach((vehicle) => move(
      vehicle, state && state.inTrafficTruck && state.currentTrafficTruck === vehicle
    ));
  }
};