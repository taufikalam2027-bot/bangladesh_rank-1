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
    const truckColors = [0x176b4b, 0x1d4f91, 0xa34b2a];

    function add(group, geometry, material, x, y, z) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      group.add(mesh);
      return mesh;
    }

    function makeCng(x, z, dir, index) {
      const g = new THREE.Group(), green = paint(index % 2 ? 0x167447 : 0x16834b), yellow = paint(0xd5b82e);
      const part = (geo, mat, px, py, pz) => add(g, geo, mat, px, py, pz);
      part(new THREE.BoxGeometry(1.35, 0.22, 2.55), chrome, 0, 0.52, 0);
      part(new THREE.BoxGeometry(1.42, 0.92, 1.45), green, 0, 1.03, 0.38);
      part(new THREE.BoxGeometry(1.38, 0.18, 1.35), yellow, 0, 1.55, 0.35);
      [-0.62, 0.62].forEach(px => {
        part(new THREE.BoxGeometry(0.10, 1.05, 0.10), green, px, 1.85, -0.48);
        part(new THREE.BoxGeometry(0.10, 1.05, 0.10), green, px, 1.85, 0.95);
        part(new THREE.BoxGeometry(0.10, 0.95, 0.10), green, px, 1.82, 0.05);
      });
      part(new THREE.BoxGeometry(1.32, 0.12, 1.55), yellow, 0, 2.38, 0.23);
      part(new THREE.BoxGeometry(1.12, 0.76, 0.08), glass, 0, 1.94, -0.54);
      part(new THREE.BoxGeometry(1.25, 0.24, 0.12), green, 0, 0.95, -1.29);
      [-0.43, 0.43].forEach(px => {
        part(new THREE.BoxGeometry(0.22, 0.16, 0.08), paint(0xffe8a3), px, 1.05, -1.36);
        part(new THREE.BoxGeometry(0.18, 0.16, 0.08), paint(0xb51e24), px, 0.96, 1.30);
      });
      const wheels = [], wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12);
      wheelGeo.rotateZ(Math.PI / 2);
      [[0, -0.98], [-0.76, 0.82], [0.76, 0.82]].forEach(([wx, wz]) => {
        const w = part(wheelGeo, rubber, wx, 0.43, wz); wheels.push(w);
      });
      g.position.set(x, 0, z);
      if (dir > 0) g.rotation.y = Math.PI;
      scene.add(g);
      return { mesh: g, wheels, dir, speed: 0.11 + index * 0.018, kind: "cng" };
    }

    function makeTruck(x, z, dir, index) {
      const g = new THREE.Group();
      const body = paint(truckColors[index % truckColors.length], 0.5, 0.12);
      const dark = paint(0x252b2d, 0.86);
      const wheels = [];
      // Chassis and cargo bed.
      add(g, new THREE.BoxGeometry(2.35, 0.38, 7.1), dark, 0, 0.82, 0);
      add(g, new THREE.BoxGeometry(2.45, 2.45, 4.35), body, 0, 2.15, 0.95);
      add(g, new THREE.BoxGeometry(2.55, 0.16, 4.45), chrome, 0, 3.42, 0.95);
      // Cab at the front (-Z), with windshield and side windows.
      add(g, new THREE.BoxGeometry(2.35, 1.65, 1.9), body, 0, 1.95, -2.45);
      add(g, new THREE.BoxGeometry(2.05, 0.82, 0.06), glass, 0, 2.3, -3.42);
      [-1.19, 1.19].forEach(sx => {
        add(g, new THREE.BoxGeometry(0.06, 0.72, 1.12), glass, sx, 2.3, -2.45);
        add(g, new THREE.BoxGeometry(0.12, 0.16, 0.24), chrome, sx * 1.04, 1.95, -3.15);
      });
      add(g, new THREE.BoxGeometry(0.72, 0.22, 0.08), paint(0xfff0bf), -0.72, 1.45, -3.42);
      add(g, new THREE.BoxGeometry(0.72, 0.22, 0.08), paint(0xfff0bf), 0.72, 1.45, -3.42);
      add(g, new THREE.BoxGeometry(2.35, 0.28, 0.16), dark, 0, 1.12, -3.45);
      add(g, new THREE.BoxGeometry(2.45, 0.24, 0.12), paint(0xb51e24), 0, 1.35, 3.18);
      const wheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.28, 14);
      wheelGeo.rotateZ(Math.PI / 2);
      [[-1.22, -2.25], [1.22, -2.25], [-1.22, 2.25], [1.22, 2.25]].forEach(([wx, wz]) => {
        const w = add(g, wheelGeo, rubber, wx, 0.55, wz);
        wheels.push(w);
        add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12), chrome, wx, 0.55, wz);
      });
      g.position.set(x, 0, z);
      if (dir > 0) g.rotation.y = Math.PI;
      scene.add(g);
      return { mesh: g, wheels, dir, speed: 0.16 + index * 0.025, kind: "truck", defaultSpeed: 0.16 + index * 0.025 };
    }

    function makePolicePickup(x, z, dir) {
      const g = new THREE.Group();
      const white = paint(0xe8edf0, 0.48, 0.08);
      const blue = paint(0x123f78, 0.42, 0.12);
      const dark = paint(0x202629, 0.9);
      const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.22, 14);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheels = [];
      add(g, new THREE.BoxGeometry(2.05, 0.34, 4.8), dark, 0, 0.72, 0);
      add(g, new THREE.BoxGeometry(2.08, 0.72, 2.45), white, 0, 1.18, 0.82);
      add(g, new THREE.BoxGeometry(2.08, 0.86, 1.72), white, 0, 1.72, -1.05);
      add(g, new THREE.BoxGeometry(1.78, 0.58, 0.06), glass, 0, 1.86, -1.93);
      [-1.05, 1.05].forEach(sx => {
        add(g, new THREE.BoxGeometry(0.06, 0.5, 0.95), glass, sx, 1.83, -1.05);
        add(g, new THREE.BoxGeometry(0.16, 0.2, 2.2), blue, sx * 0.92, 1.22, 0.82);
      });
      add(g, new THREE.BoxGeometry(2.12, 0.22, 0.08), blue, 0, 1.47, -1.94);
      add(g, new THREE.BoxGeometry(1.0, 0.12, 0.22), dark, 0, 2.2, -1.02);
      add(g, new THREE.BoxGeometry(0.42, 0.16, 0.2), paint(0x2563eb), -0.25, 2.32, -1.02);
      add(g, new THREE.BoxGeometry(0.42, 0.16, 0.2), paint(0xdc2626), 0.25, 2.32, -1.02);
      add(g, new THREE.BoxGeometry(1.82, 0.18, 1.8), blue, 0, 1.2, 1.03);
      [[-0.98,-1.35],[0.98,-1.35],[-0.98,1.45],[0.98,1.45]].forEach(([wx,wz]) => {
        const w=add(g,wheelGeo,rubber,wx,0.48,wz); wheels.push(w);
      });
      g.position.set(x,0,z);
      if(dir>0) g.rotation.y=Math.PI;
      scene.add(g);
      return {mesh:g,wheels,dir,speed:0.19,kind:"police-pickup",defaultSpeed:0.19};
    }

    this.vehicles = [];
    this.trucks = [];
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.vehicles.push(makeCng(dir > 0 ? -4.7 : 4.7, -240 + i * 82, dir, i));
    }
    // A few lighter traffic trucks share the highway. The detailed player truck remains separate.
    this.trucks.push(makeTruck(6.2, -125, 1, 0));
    this.trucks.push(makeTruck(-6.2, 165, -1, 1));
    this.trucks.push(makeTruck(6.2, 410, 1, 2));
    this.trucks.push(makePolicePickup(-6.2, -360, -1));
  },

  findNearby(position, radius = 8) {
    let nearest = null, best = radius;
    this.trucks.forEach(truck => {
      const distance = position.distanceTo(truck.mesh.position);
      if (distance < best) { best = distance; nearest = truck; }
    });
    return nearest;
  },

  update(state) {
    this.vehicles.forEach(v => {
      v.mesh.position.z += v.dir * v.speed;
      v.wheels.forEach(w => { w.rotation.x += v.dir * 0.12; });
      if (v.mesh.position.z > 270) v.mesh.position.z = -270;
      if (v.mesh.position.z < -270) v.mesh.position.z = 270;
    });
    this.trucks.forEach(t => {
      const isDriven = state && state.inTrafficTruck && state.currentTrafficTruck === t;
      if (!isDriven) {
        t.mesh.position.z += t.dir * t.speed;
        if (t.mesh.position.z > 270) t.mesh.position.z = -270;
        if (t.mesh.position.z < -270) t.mesh.position.z = 270;
      }
      t.wheels.forEach(w => { w.rotation.x += isDriven ? (state.truckSpeed || 0) * 0.018 : t.dir * 0.08; });
    });
  }
};
