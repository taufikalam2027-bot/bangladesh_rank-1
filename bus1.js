window.BRO = window.BRO || {};

window.BRO.Bus1 = {
  createDetailed(scene, x, z, model = "hino") {
    const baseBus = window.BRO.Bus.create(scene, x, z, model === "mercedes" ? "shyamoli" : "hanif");
    const group = baseBus.mesh;

    const engine = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.0, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
    );
    engine.position.set(0, 1.1, 4.4);
    group.add(engine);

    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.5, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    dash.position.set(0, 1.35, -5.0);
    const meter = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 16),
      new THREE.MeshBasicMaterial({ color: 0x4ade80 })
    );
    meter.position.set(-0.9, 1.62, -4.98);
    meter.rotation.y = Math.PI;
    group.add(dash, meter);

    const passengerMat = new THREE.MeshStandardMaterial({ color: 0x0284c7 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x8d5524 });
    [[-0.9, -1.8], [0.9, -0.4], [-0.9, 1.0], [0.9, 2.4]].forEach(([px, pz]) => {
      const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.4), passengerMat);
      pBody.position.set(px, 1.55, pz);
      const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), headMat);
      pHead.position.set(px, 2.15, pz);
      group.add(pBody, pHead);
    });

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.1, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x475569, transparent: true, opacity: 0.85 })
    );
    door.position.set(1.58, 1.8, -3.8);
    group.add(door);

    const brakeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const brakeL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), brakeMat);
    brakeL.position.set(-1.1, 1.1, 5.52);
    const brakeR = brakeL.clone();
    brakeR.position.x = 1.1;
    group.add(brakeL, brakeR);

    baseBus.doorOpen = false;
    baseBus.toggleDoor = function () {
      this.doorOpen = !this.doorOpen;
      door.position.z = this.doorOpen ? -2.6 : -3.8;
    };

    return baseBus;
  }
};
