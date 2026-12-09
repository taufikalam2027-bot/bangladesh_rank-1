window.BRO = window.BRO || {};

window.BRO.Map = {
  buildCore(scene) {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(800, 800),
      new THREE.MeshStandardMaterial({ color: 0x2f6e3d, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 700),
      new THREE.MeshStandardMaterial({ map: window.BRO.Textures.roadTexture() })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.03;
    road.receiveShadow = true;
    scene.add(road);

    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(800, 52),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.15 })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.02, -90);
    scene.add(river);

    const bridgeDeck = new THREE.Mesh(
      new THREE.BoxGeometry(18, 1.5, 56),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    bridgeDeck.position.set(0, 0.9, -90);
    scene.add(bridgeDeck);

    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(15, 32),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.1 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-32, 0.04, -20);
    scene.add(pond);

    const minarBase = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.8, 6),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
    );
    minarBase.position.set(-22, 0.4, 22);
    scene.add(minarBase);

    [-2.5, 0, 2.5].forEach((px, idx) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, idx === 1 ? 7 : 5, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc })
      );
      pillar.position.set(-22 + px, idx === 1 ? 4 : 3, 22);
      scene.add(pillar);
    });

    const shops = [
      { x: 16, z: -12, name: "মায়ের দোয়া চা-দোকান", col: "#b45309" },
      { x: 16, z: -38, name: "নিউ বাংলা ফার্মেসি", col: "#0f766e" },
      { x: -16, z: 4, name: "হাইওয়ে হোটেল এন্ড রেস্টুরেন্ট", col: "#991b1b" }
    ];

    shops.forEach((s) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(9, 5.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xd6d3d1 })
      );
      box.position.set(s.x, 2.75, s.z);
      box.castShadow = true;
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(7.5, 2),
        new THREE.MeshBasicMaterial({ map: window.BRO.Textures.shopSign(s.name, s.col) })
      );
      sign.position.set(s.x > 0 ? s.x - 4.55 : s.x + 4.55, 4.2, s.z);
      sign.rotation.y = s.x > 0 ? -Math.PI / 2 : Math.PI / 2;
      scene.add(box, sign);
    });

    for (let z = -200; z <= 200; z += 24) {
      if (Math.abs(z + 90) < 32) continue;
      [-13, 13].forEach((tx) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.5, 3.2),
          new THREE.MeshStandardMaterial({ color: 0x5c4033 })
        );
        trunk.position.set(tx, 1.6, z);
        const top = new THREE.Mesh(
          new THREE.ConeGeometry(2.6, 5.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x15803d })
        );
        top.position.set(tx, 5.2, z);
        scene.add(trunk, top);
      });
    }
  }
};
