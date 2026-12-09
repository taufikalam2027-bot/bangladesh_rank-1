window.BRO = window.BRO || {};

window.BRO.Traffic1 = {
  vehicles: [],
  init(scene) {
    for (let i = 0; i < 4; i++) {
      const cng = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 2.5), new THREE.MeshStandardMaterial({ color: 0x15803d }));
      body.position.y = 0.85;
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x111827 }));
      hood.position.y = 1.75;
      cng.add(body, hood);
      cng.position.set(i % 2 === 0 ? 3.5 : -3.5, 0, -40 - i * 45);
      scene.add(cng);
      this.vehicles.push({ mesh: cng, dir: i % 2 === 0 ? 1 : -1, speed: 0.22 + Math.random() * 0.1 });
    }
  },
  update() {
    this.vehicles.forEach((v) => {
      v.mesh.position.z += v.dir * v.speed;
      if (v.mesh.position.z > 220) v.mesh.position.z = -220;
      if (v.mesh.position.z < -220) v.mesh.position.z = 220;
    });
  }
};
