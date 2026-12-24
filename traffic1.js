window.BRO = window.BRO || {};

window.BRO.Traffic1 = {
  vehicles: [],
  trucks: [],
  scene: null,

  init(scene) {
    this.scene = scene;
    this.vehicles = [];
    this.trucks = [];
    const makeTrafficRoot = (name, x, z, dir, speed, kind) => {
      const mesh = new THREE.Group();
      mesh.name = name;
      mesh.position.set(x, 0, z);
      if (dir > 0) mesh.rotation.y = Math.PI;
      scene.add(mesh);
      const cruiseSpeed = speed * 60;
      return { mesh, wheels: [], dir, speed, cruiseSpeed, currentSpeed: cruiseSpeed, kind, lightBar: null };
    };

    this.trucks.push(makeTrafficRoot("DecoratedTruckTraffic_01", 6.1, -185, 1, 0.17, "truck"));
    this.trucks.push(makeTrafficRoot("DecoratedTruckTraffic_02", -6.1, 185, -1, 0.19, "truck"));
    this.trucks.push(makeTrafficRoot("PolicePickupTraffic", 6.1, 15, 1, 0.2, "police-pickup"));
  },

  addHanifBus(scene, sourceBus) {
    if (!scene || !sourceBus || !sourceBus.importedModel) return null;
    const existing = this.vehicles.find((vehicle) => vehicle.kind === "bus");
    if (existing) return existing;

    const mesh = new THREE.Group();
    mesh.name = "HanifBusTraffic_01";
    mesh.position.set(6.1, 0, -360);
    mesh.rotation.y = Math.PI;
    const model = sourceBus.importedModel.clone(true);
    model.name = "HanifBusTrafficGLB";
    mesh.add(model);
    scene.add(mesh);

    const bus = {
      mesh, importedModel: model, wheels: [], dir: 1,
      speed: 0.13, cruiseSpeed: 7.8, currentSpeed: 7.8, kind: "bus"
    };
    this.vehicles.push(bus);
    console.info("[Traffic] Hanif bus traffic model added.");
    return bus;
  },

  findNearby(position, radius = 8) {
    let nearest = null;
    let best = radius;
    [...this.vehicles, ...this.trucks].forEach((vehicle) => {
      if (!vehicle || !vehicle.importedModel) return;
      const distance = position.distanceTo(vehicle.mesh.position);
      if (distance < best) { best = distance; nearest = vehicle; }
    });
    return nearest;
  },

  update(state, deltaSeconds = 1 / 60) {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    const allVehicles = [...this.vehicles, ...this.trucks];
    const playerPosition = state && state.player && state.player.mesh && state.player.mesh.position;
    const playerDriving = Boolean(state && (
      state.inBus || state.inTruck || state.inTrafficTruck || state.inTrafficBus
    ));

    const move = (vehicle) => {
      const driven = Boolean(state && (
        (state.inTrafficTruck && state.currentTrafficTruck === vehicle) ||
        (state.inTrafficBus && state.currentTrafficBus === vehicle)
      ));
      if (driven) return;

      const laneGap = playerPosition ? Math.abs(playerPosition.x - vehicle.mesh.position.x) : Infinity;
      const aheadDistance = playerPosition ?
        (playerPosition.z - vehicle.mesh.position.z) * vehicle.dir : Infinity;
      const playerBlocksLane = !playerDriving && laneGap < 3.8 &&
        aheadDistance > 0.5 && aheadDistance < 19;

      const targetSpeed = playerBlocksLane ? 0 : (vehicle.cruiseSpeed || vehicle.speed * 60);
      const currentSpeed = vehicle.currentSpeed === undefined ? targetSpeed : vehicle.currentSpeed;
      vehicle.currentSpeed = targetSpeed < currentSpeed
        ? Math.max(targetSpeed, currentSpeed - 5.2 * dt)
        : Math.min(targetSpeed, currentSpeed + 1.8 * dt);

      vehicle.mesh.position.z += vehicle.dir * vehicle.currentSpeed * dt;
      if (vehicle.mesh.position.z > 540) vehicle.mesh.position.z = -540;
      if (vehicle.mesh.position.z < -540) vehicle.mesh.position.z = 540;
    };

    allVehicles.forEach(move);
  }
};
