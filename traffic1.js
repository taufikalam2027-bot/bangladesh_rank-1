window.BRO = window.BRO || {};

window.BRO.Traffic1 = {
  vehicles: [],
  trucks: [],

  init(scene) {
    const paint = (color, roughness = 0.62, metalness = 0.04) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const rubber = paint(0x17191a, 0.95);
    const chrome = paint(0x737b7c, 0.38, 0.35);
    const glass = new THREE.MeshStandardMaterial({ color: 0x8db9c5, roughness: 0.2, metalness: 0.05 });
    const headlamp = paint(0xffe8ad, 0.3, 0.1);
    const tailLamp = paint(0xb51e24, 0.35);
    const add = (group, geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      group.add(mesh);
      return mesh;
    };
    const makeWheels = (group, positions, radius = 0.36) => {
      const wheels = [];
      const geo = new THREE.CylinderGeometry(radius, radius, 0.18, 14);
      geo.rotateZ(Math.PI / 2);
      positions.forEach(([x, z]) => {
        const wheel = add(group, geo, rubber, x, radius + 0.12, z);
        wheels.push(wheel);
        add(group, new THREE.CylinderGeometry(radius * 0.43, radius * 0.43, 0.2, 12), chrome, x, radius + 0.12, z);
      });
      return wheels;
    };

    function makeCng(x, z, dir, index) {
      const g = new THREE.Group();
      const green = paint(index % 2 ? 0x167447 : 0x16834b);
      const yellow = paint(0xd5b82e);
      const part = (geo, material, px, py, pz) => add(g, geo, material, px, py, pz);
      part(new THREE.BoxGeometry(1.38, 0.24, 2.65), chrome, 0, 0.58, 0);
      part(new THREE.BoxGeometry(1.42, 0.94, 1.5), green, 0, 1.08, 0.38);
      part(new THREE.BoxGeometry(1.38, 0.18, 1.4), yellow, 0, 1.58, 0.35);
      [-0.63, 0.63].forEach(px => {
        part(new THREE.BoxGeometry(0.1, 1.08, 0.1), green, px, 1.88, -0.48);
        part(new THREE.BoxGeometry(0.1, 1.08, 0.1), green, px, 1.88, 0.98);
        part(new THREE.BoxGeometry(0.1, 0.96, 0.1), green, px, 1.84, 0.08);
      });
      part(new THREE.BoxGeometry(1.3, 0.12, 1.55), yellow, 0, 2.42, 0.22);
      part(new THREE.BoxGeometry(1.12, 0.76, 0.08), glass, 0, 1.96, -0.55);
      part(new THREE.BoxGeometry(1.25, 0.22, 0.12), green, 0, 0.96, -1.34);
      [-0.43, 0.43].forEach(px => {
        part(new THREE.BoxGeometry(0.22, 0.16, 0.08), headlamp, px, 1.08, -1.39);
        part(new THREE.BoxGeometry(0.18, 0.16, 0.08), tailLamp, px, 0.98, 1.34);
      });
      const wheels = makeWheels(g, [[-0.76, -0.98], [0.76, -0.98], [-0.76, 0.92], [0.76, 0.92]], 0.32);
      g.position.set(x, 0, z);
      if (dir > 0) g.rotation.y = Math.PI;
      scene.add(g);
      return { mesh: g, wheels, dir, speed: 0.12 + index * 0.012, kind: "cng" };
    }

    function makeCargoTruck(x, z, dir, index) {
      const g = new THREE.Group();
      const colors = [0x176b4b, 0x1d4f91, 0xa34b2a];
      const body = paint(colors[index % colors.length], 0.5, 0.12);
      const dark = paint(0x252b2d, 0.86);
      add(g, new THREE.BoxGeometry(2.35, 0.38, 7.1), dark, 0, 0.82, 0);
      add(g, new THREE.BoxGeometry(2.45, 2.45, 4.35), body, 0, 2.15, 0.95);
      add(g, new THREE.BoxGeometry(2.55, 0.16, 4.45), chrome, 0, 3.42, 0.95);
      add(g, new THREE.BoxGeometry(2.35, 1.65, 1.9), body, 0, 1.95, -2.45);
      add(g, new THREE.BoxGeometry(2.05, 0.82, 0.06), glass, 0, 2.3, -3.42);
      [-1.19, 1.19].forEach(sx => add(g, new THREE.BoxGeometry(0.06, 0.72, 1.12), glass, sx, 2.3, -2.45));
      [-0.72, 0.72].forEach(px => add(g, new THREE.BoxGeometry(0.62, 0.2, 0.08), headlamp, px, 1.45, -3.42));
      add(g, new THREE.BoxGeometry(2.45, 0.24, 0.12), tailLamp, 0, 1.35, 3.18);
      const wheels = makeWheels(g, [[-1.22,-2.25],[1.22,-2.25],[-1.22,2.25],[1.22,2.25]], 0.5);
      g.position.set(x, 0, z);
      if (dir > 0) g.rotation.y = Math.PI;
      scene.add(g);
      return { mesh: g, wheels, dir, speed: 0.17 + index * 0.02, kind: "truck" };
    }

    function makePolicePickup(x, z, dir) {
      const g = new THREE.Group();
      const white = paint(0xe4eaf0, 0.48, 0.08);
      const blue = paint(0x123f78, 0.42, 0.12);
      const dark = paint(0x202629, 0.9);
      add(g, new THREE.BoxGeometry(2.12, 0.38, 4.9), dark, 0, 0.76, 0);
      add(g, new THREE.BoxGeometry(2.14, 0.7, 2.15), white, 0, 1.28, 0.92);
      add(g, new THREE.BoxGeometry(2.14, 0.92, 1.82), white, 0, 1.78, -1.12);
      add(g, new THREE.BoxGeometry(1.82, 0.62, 0.06), glass, 0, 1.9, -2.05);
      add(g, new THREE.BoxGeometry(1.78, 0.54, 0.06), glass, 0, 1.86, -0.19);
      [-1.08, 1.08].forEach(sx => {
        add(g, new THREE.BoxGeometry(0.06, 0.5, 0.9), glass, sx, 1.84, -1.12);
        add(g, new THREE.BoxGeometry(0.13, 0.18, 2.0), blue, sx * 0.94, 1.27, 0.92);
      });
      // Police-blue stripe, grille, bumper, and open cargo bed.
      add(g, new THREE.BoxGeometry(2.18, 0.2, 0.08), blue, 0, 1.46, -2.06);
      add(g, new THREE.BoxGeometry(1.62, 0.52, 0.12), dark, 0, 1.08, -2.11);
      add(g, new THREE.BoxGeometry(2.18, 0.18, 0.16), chrome, 0, 0.88, -2.16);
      add(g, new THREE.BoxGeometry(1.9, 0.12, 1.75), dark, 0, 1.22, 1.05);
      [-0.95, 0.95].forEach(sx => add(g, new THREE.BoxGeometry(0.12, 0.45, 1.8), blue, sx, 1.42, 1.05));
      const bar = new THREE.Group();
      add(bar, new THREE.BoxGeometry(0.72, 0.13, 0.22), paint(0x2563eb,0.25), -0.42, 0, 0);
      add(bar, new THREE.BoxGeometry(0.72, 0.13, 0.22), paint(0xdc2626,0.25), 0.42, 0, 0);
      bar.position.set(0, 2.34, -1.08);
      g.add(bar);
      const wheels = makeWheels(g, [[-1.02,-1.35],[1.02,-1.35],[-1.02,1.48],[1.02,1.48]], 0.39);
      [-0.72,0.72].forEach(px => add(g,new THREE.BoxGeometry(0.34,0.18,0.08),headlamp,px,1.34,-2.12));
      add(g, new THREE.BoxGeometry(2.1,0.18,0.1), tailLamp,0,1.12,2.48);
      g.position.set(x, 0, z);
      if (dir > 0) g.rotation.y = Math.PI;
      scene.add(g);
      return { mesh:g, wheels, dir, speed:0.2, kind:"police-pickup", lightBar:bar };
    }

    this.vehicles = [];
    this.trucks = [];
    // Vehicles begin inside the playable highway area and are spread in both lanes.
    const cngZ = [-230, -145, -60, 45, 145, 235];
    for (let i = 0; i < cngZ.length; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.vehicles.push(makeCng(dir > 0 ? -4.8 : 4.8, cngZ[i], dir, i));
    }
    this.trucks.push(makeCargoTruck(6.1, -185, 1, 0));
    this.trucks.push(makeCargoTruck(-6.1, 185, -1, 1));
    this.trucks.push(makePolicePickup(6.1, 15, 1));
    this._clock = 0;
  },

  findNearby(position, radius = 8) {
    let nearest = null, best = radius;
    this.trucks.forEach(vehicle => {
      const distance = position.distanceTo(vehicle.mesh.position);
      if (distance < best) { best = distance; nearest = vehicle; }
    });
    return nearest;
  },

  update(state, deltaSeconds = 1 / 60) {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    this._clock += dt;
    const move = (vehicle, driven) => {
      if (!driven) {
        vehicle.mesh.position.z += vehicle.dir * vehicle.speed * 60 * dt;
        if (vehicle.mesh.position.z > 540) vehicle.mesh.position.z = -540;
        if (vehicle.mesh.position.z < -540) vehicle.mesh.position.z = 540;
      }
      vehicle.wheels.forEach(wheel => {
        wheel.rotation.x += driven ? (state.truckSpeed || 0) * 60 * dt * 0.018 : vehicle.dir * vehicle.speed * 60 * dt * 1.7;
      });
      if (vehicle.lightBar) {
        const pulse = Math.sin(this._clock * 12) > 0;
        vehicle.lightBar.children.forEach((lamp, index) => {
          lamp.material.emissive = new THREE.Color(pulse === (index === 0) ? 0x1020ff : 0x000000);
          lamp.material.needsUpdate = true;
        });
      }
    };
    this.vehicles.forEach(vehicle => move(vehicle, false));
    this.trucks.forEach(vehicle => move(vehicle, state && state.inTrafficTruck && state.currentTrafficTruck === vehicle));
  }
};
